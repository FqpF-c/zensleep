let currentMonth = new Date();
let sleepDataCache = [];
let currentSelectedEntry = null;
let completedSuggestions = new Set();
let durationChart, qualityChart;
let lastAudioTrack = null;
let cachedAudioLibrary = [];

document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    loadUserProfile();
    loadDashboard();
    
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('sleepDate').value = today;
});

function initializeApp() {
    document.getElementById('sleepLogForm').addEventListener('submit', handleSleepLog);
    document.getElementById('profileForm').addEventListener('submit', handleProfileSave);
    
    // Close modal when clicking outside
    document.getElementById('sleepDetailModal').addEventListener('click', function(e) {
        if (e.target === this) {
            closeModal();
        }
    });

    const sleepHelper = document.getElementById('sleepHelper');
    if (sleepHelper) {
        document.getElementById('startSleepModeBtn').addEventListener('click', startSleepMode);
        document.getElementById('viewMoreAudioBtn').addEventListener('click', toggleAudioGallery);
        document.getElementById('exitSleepModeBtn').addEventListener('click', exitSleepMode);
    }
}

function showSection(sectionId) {
    document.querySelectorAll('.section').forEach(section => {
        section.classList.add('hidden');
    });
    document.getElementById(sectionId).classList.remove('hidden');
    
    if (sectionId === 'dashboard') {
        loadDashboard();
    }
}

async function loadUserProfile() {
    try {
        const response = await fetch('/api/user/profile');
        const profile = await response.json();
        
        if (profile.name) {
            document.getElementById('userName').value = profile.name;
            document.getElementById('userAge').value = profile.age;
            document.getElementById('userGender').value = profile.gender;
            document.getElementById('userOccupation').value = profile.occupation;
        }
    } catch (error) {
        console.error('Failed to load profile:', error);
    }
}

async function handleProfileSave(e) {
    e.preventDefault();
    
    const profile = {
        name: document.getElementById('userName').value,
        age: parseInt(document.getElementById('userAge').value),
        gender: document.getElementById('userGender').value,
        occupation: document.getElementById('userOccupation').value
    };
    
    try {
        const response = await fetch('/api/user/profile', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(profile)
        });
        
        const result = await response.json();
        showNotification('Profile saved successfully!', 'success');
    } catch (error) {
        showNotification('Failed to save profile', 'error');
    }
}

async function handleSleepLog(e) {
    e.preventDefault();
    
    const sleepData = {
        date: document.getElementById('sleepDate').value,
        sleep_time: document.getElementById('sleepTime').value,
        wake_time: document.getElementById('wakeTime').value,
        quality: parseInt(document.getElementById('quality').value),
        wakeups: parseInt(document.getElementById('wakeups').value),
        had_dreams: document.getElementById('hadDreams').value === 'true',
        caffeine_mg: parseInt(document.getElementById('caffeine').value),
        exercise_min: parseInt(document.getElementById('exercise').value),
        mood: document.getElementById('mood').value,
        perceived_stress: document.getElementById('perceivedStress').value
    };
    
    try {
        const response = await fetch('/api/sleep/log', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(sleepData)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            showNotification(`Sleep logged! Duration: ${result.duration.toFixed(1)}h`, 'success');
            document.getElementById('sleepLogForm').reset();
            const today = new Date().toISOString().split('T')[0];
            document.getElementById('sleepDate').value = today;
            loadDashboard();
        } else {
            showNotification(result.message || 'Failed to log sleep', 'error');
        }
    } catch (error) {
        showNotification('Error logging sleep data', 'error');
    }
}

async function loadDashboard() {
    try {
        console.log('Loading dashboard...');
        console.log('Chart.js available:', typeof Chart !== 'undefined');
        
        const statsResponse = await fetch('/api/sleep/stats');
        const historyResponse = await fetch('/api/sleep/history?days=365');
        const vizResponse = await fetch('/api/sleep/visualizations?days=90');
        
        console.log('API responses:', {
            stats: statsResponse.status,
            history: historyResponse.status,
            viz: vizResponse.status
        });
        
        const stats = await statsResponse.json();
        const history = await historyResponse.json();
        
        let vizData = null;
        if (vizResponse.ok) {
            vizData = await vizResponse.json();
            console.log('Visualization data loaded:', vizData);
        } else {
            console.log('No visualization data available (status:', vizResponse.status, ')');
        }
        
        sleepDataCache = history;
        
        updateStatCards(stats, history);
        renderCalendar();
        updateCircularProgress(stats.avg_duration || 0);
        
        // Ensure DOM is ready and Chart.js is loaded
        if (typeof Chart !== 'undefined' && vizData) {
            setTimeout(() => {
                console.log('Attempting to render charts...');
                updateCharts(vizData);
            }, 200);
        } else {
            console.warn('Cannot render charts:', {
                chartJsLoaded: typeof Chart !== 'undefined',
                hasData: !!vizData
            });
        }
        
    } catch (error) {
        console.error('Failed to load dashboard:', error);
    }
}

function updateStatCards(stats, history) {
    // Update duration
    const avgDuration = stats.avg_duration || 0;
    document.getElementById('avgDuration').textContent = `${avgDuration.toFixed(1)}h`;
    
    // Update quality
    document.getElementById('avgQuality').textContent = 
        stats.avg_quality ? `${stats.avg_quality.toFixed(1)}/10` : '0/10';
    
    // Update total entries
    document.getElementById('totalEntries').textContent = history.length;
    
    // Calculate average wakeups
    const avgWakeups = history.length > 0 
        ? (history.reduce((sum, e) => sum + e.wakeups, 0) / history.length).toFixed(1)
        : '0';
    document.getElementById('avgWakeups').textContent = avgWakeups;
}

function updateCircularProgress(hours) {
    const maxHours = 10;
    const percentage = Math.min((hours / maxHours) * 100, 100);
    const circumference = 2 * Math.PI * 160; // radius is 160
    const offset = circumference - (percentage / 100) * circumference;
    
    const progressCircle = document.getElementById('progressCircle');
    progressCircle.style.strokeDasharray = circumference;
    setTimeout(() => {
        progressCircle.style.strokeDashoffset = offset;
    }, 200);
}

function updateCharts(vizData) {
    console.log('updateCharts called with:', vizData);
    
    if (typeof Chart === 'undefined') {
        console.error('Chart.js is not loaded!');
        return;
    }
    
    if (!vizData || !vizData.dates || vizData.dates.length === 0) {
        console.log('No visualization data available for charts');
        return;
    }
    
    const canvas1 = document.getElementById('durationChart');
    const canvas2 = document.getElementById('qualityChart');
    
    if (!canvas1 || !canvas2) {
        console.error('Chart canvas elements not found');
        return;
    }
    
    console.log('Canvas elements found:', {
        canvas1: !!canvas1,
        canvas2: !!canvas2,
        dataPoints: vizData.dates.length
    });
    
    // Destroy existing charts
    if (durationChart) {
        console.log('Destroying existing duration chart');
        durationChart.destroy();
    }
    if (qualityChart) {
        console.log('Destroying existing quality chart');
        qualityChart.destroy();
    }
    
    // Create copies to avoid mutating original data
    const datesForDuration = [...vizData.dates].reverse();
    const durationsData = [...vizData.durations].reverse();
    const datesForQuality = [...vizData.dates].reverse();
    const qualitiesData = [...vizData.qualities].reverse();
    
    console.log('Creating duration chart with', durationsData.length, 'data points');
    
    try {
        durationChart = new Chart(canvas1.getContext('2d'), {
        type: 'line',
        data: {
            labels: datesForDuration,
            datasets: [{
                label: 'Sleep Duration (hours)',
                data: durationsData,
                borderColor: 'rgb(102, 126, 234)',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                tension: 0.4,
                fill: true,
                borderWidth: 3,
                pointRadius: 4,
                pointHoverRadius: 6,
                pointBackgroundColor: 'rgb(102, 126, 234)',
                pointBorderColor: '#fff',
                pointBorderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: {
                duration: 1500,
                easing: 'easeInOutQuart'
            },
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(102, 126, 234, 0.9)',
                    padding: 12,
                    borderRadius: 8,
                    titleColor: '#fff',
                    bodyColor: '#fff',
                    displayColors: false,
                    callbacks: {
                        title: function(context) {
                            return 'Sleep Duration';
                        },
                        label: function(context) {
                            return context.parsed.y + ' hours';
                        }
                    }
                }
            },
            scales: {
                x: {
                    display: false
                },
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(102, 126, 234, 0.1)',
                        drawBorder: false
                    },
                    ticks: {
                        color: '#667eea',
                        font: {
                            size: 12,
                            weight: 600
                        }
                    }
                }
            },
            interaction: {
                intersect: false,
                mode: 'index'
            }
        }
        });
        
        console.log('Duration chart created successfully');
        console.log('Creating quality chart with', qualitiesData.length, 'data points');
        
        qualityChart = new Chart(canvas2.getContext('2d'), {
            type: 'line',
            data: {
                labels: datesForQuality,
                datasets: [{
                    label: 'Sleep Quality',
                    data: qualitiesData,
                    borderColor: 'rgb(139, 92, 246)',
                    backgroundColor: 'rgba(139, 92, 246, 0.1)',
                    tension: 0.4,
                    fill: true,
                    borderWidth: 3,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                    pointBackgroundColor: 'rgb(139, 92, 246)',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                animation: {
                    duration: 1500,
                    easing: 'easeInOutQuart'
                },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: 'rgba(139, 92, 246, 0.9)',
                        padding: 12,
                        borderRadius: 8,
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        displayColors: false,
                        callbacks: {
                            title: function(context) {
                                return 'Sleep Quality';
                            },
                            label: function(context) {
                                return context.parsed.y + '/10';
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        display: false
                    },
                    y: {
                        beginAtZero: true,
                        max: 10,
                        grid: {
                            color: 'rgba(139, 92, 246, 0.1)',
                            drawBorder: false
                        },
                        ticks: {
                            color: '#8b5cf6',
                            font: {
                                size: 12,
                                weight: 600
                            }
                        }
                    }
                },
                interaction: {
                    intersect: false,
                    mode: 'index'
                }
            }
        });
        
        console.log('Both charts rendered successfully!');
        
    } catch (error) {
        console.error('Error creating charts:', error);
    }
}

function renderCalendar() {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    
    // Update month header
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                        'July', 'August', 'September', 'October', 'November', 'December'];
    document.getElementById('calendarMonth').textContent = `${monthNames[month]} ${year}`;
    
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    const grid = document.getElementById('calendarGrid');
    grid.innerHTML = '';
    
    // Add day headers
    const dayHeaders = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    dayHeaders.forEach(day => {
        const header = document.createElement('div');
        header.className = 'calendar-day-header';
        header.textContent = day;
        grid.appendChild(header);
    });
    
    // Add empty cells for days before month starts
    for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement('div');
        empty.className = 'calendar-day empty';
        grid.appendChild(empty);
    }
    
    // Add days of the month
    const today = new Date();
    for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const entry = sleepDataCache.find(e => e.date === dateStr);
        
        const dayCell = document.createElement('div');
        dayCell.className = 'calendar-day';
        
        if (entry) {
            dayCell.classList.add('has-data');
            dayCell.classList.add(getMoodClass(entry.mood));
            dayCell.onclick = () => showSleepDetail(entry);
        } else {
            dayCell.classList.add('empty');
        }
        
        // Check if today
        if (year === today.getFullYear() && month === today.getMonth() && day === today.getDate()) {
            dayCell.classList.add('today');
        }
        
        dayCell.innerHTML = `<span class="calendar-day-number">${day}</span>`;
        grid.appendChild(dayCell);
    }
}

function getMoodClass(mood) {
    const moodMap = {
        'Very Good': 'mood-very-good',
        'Good': 'mood-good',
        'Neutral': 'mood-neutral',
        'Bad': 'mood-bad',
        'Very Bad': 'mood-very-bad'
    };
    return moodMap[mood] || 'mood-neutral';
}

function changeMonth(delta) {
    currentMonth.setMonth(currentMonth.getMonth() + delta);
    renderCalendar();
}

function showSleepDetail(entry) {
    currentSelectedEntry = entry;
    const modal = document.getElementById('sleepDetailModal');
    const modalDate = document.getElementById('modalDate');
    const modalBody = document.getElementById('modalBody');
    
    modalDate.textContent = new Date(entry.date).toLocaleDateString('en-US', { 
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
    });
    
    modalBody.innerHTML = `
        <div class="modal-detail-item">
            <span class="font-semibold">Sleep Time:</span>
            <span>${entry.sleep_time}</span>
        </div>
        <div class="modal-detail-item">
            <span class="font-semibold">Wake Time:</span>
            <span>${entry.wake_time}</span>
        </div>
        <div class="modal-detail-item">
            <span class="font-semibold">Duration:</span>
            <span>${entry.duration}h</span>
        </div>
        <div class="modal-detail-item">
            <span class="font-semibold">Quality:</span>
            <span>${entry.quality}/10</span>
        </div>
        <div class="modal-detail-item">
            <span class="font-semibold">Mood:</span>
            <span>${entry.mood}</span>
        </div>
        <div class="modal-detail-item">
            <span class="font-semibold">Wake-ups:</span>
            <span>${entry.wakeups}</span>
        </div>
        <div class="modal-detail-item">
            <span class="font-semibold">Caffeine:</span>
            <span>${entry.caffeine_mg}mg</span>
        </div>
        <div class="modal-detail-item">
            <span class="font-semibold">Exercise:</span>
            <span>${entry.exercise_min} min</span>
        </div>
        <div class="modal-detail-item">
            <span class="font-semibold">Stress Level:</span>
            <span>${entry.perceived_stress}</span>
        </div>
    `;
    
    modal.style.display = 'flex';
}

function closeModal() {
    document.getElementById('sleepDetailModal').style.display = 'none';
    currentSelectedEntry = null;
}

async function deleteEntryFromModal() {
    if (!currentSelectedEntry) return;
    if (!confirm('Are you sure you want to delete this entry?')) return;
    
    try {
        const response = await fetch(`/api/sleep/delete/${currentSelectedEntry.id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            showNotification('Entry deleted', 'success');
            closeModal();
            loadDashboard();
        } else {
            showNotification('Failed to delete entry', 'error');
        }
    } catch (error) {
        showNotification('Error deleting entry', 'error');
    }
}

async function analyzeStress() {
    const loadingBar = document.getElementById('loadingBar');
    const loadingProgress = document.getElementById('loadingProgress');
    const aiBtn = document.getElementById('aiInsightsBtn');
    
    console.log('=== AI ANALYSIS STARTED ===');
    console.log('Sleep data cache has', sleepDataCache.length, 'entries');
    
    if (sleepDataCache.length < 3) {
        showNotification('Need at least 3 days of sleep data to analyze', 'error');
        console.error('Insufficient data for analysis');
        return;
    }
    
    // Show loading bar
    loadingBar.classList.add('active');
    loadingProgress.style.width = '0%';
    aiBtn.disabled = true;
    
    // Simulate progress
    let progress = 0;
    const progressInterval = setInterval(() => {
        progress += Math.random() * 30;
        if (progress > 90) progress = 90;
        loadingProgress.style.width = progress + '%';
    }, 300);
    
    showNotification('Analyzing your sleep patterns...', 'info');
    
    try {
        console.log('Sending request to /api/sleep/analyze');
        const response = await fetch('/api/sleep/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });
        
        console.log('Response status:', response.status);
        const result = await response.json();
        console.log('Response data:', result);
        
        // Complete the progress
        clearInterval(progressInterval);
        loadingProgress.style.width = '100%';
        
        setTimeout(() => {
            loadingBar.classList.remove('active');
            aiBtn.disabled = false;
            
            if (response.ok) {
                const analysisPayload = result.analysis || null;
                console.log('Displaying analysis payload:', analysisPayload);
                displayAnalysis(analysisPayload, result.heuristic_insights || [], result.focus_tags || [], result.recommended_audio || null, result.status);
                const note = result.status === 'partial' ? result.message || 'Showing heuristic findings.' : 'Analysis complete!';
                showNotification(note, 'success');
            } else {
                console.error('Analysis failed:', result.message);
                showNotification(result.message || 'Analysis failed', 'error');
            }
        }, 500);
        
    } catch (error) {
        console.error('Error in analyzeStress:', error);
        clearInterval(progressInterval);
        loadingBar.classList.remove('active');
        aiBtn.disabled = false;
        showNotification('Error: ' + error.message, 'error');
    }
}

function displayAnalysis(analysis, heuristicInsights, focusTags, recommendedAudio, status) {
    document.getElementById('analysisResult').classList.remove('hidden');
    const hasAnalysis = !!analysis;

    // Update stress badge and level
    const stressLevelBadge = document.getElementById('stressLevelBadge');
    const stressLevelEl = document.getElementById('stressLevel');
    const aiSummary = document.getElementById('aiSummary');

    if (hasAnalysis) {
        stressLevelBadge.textContent = analysis.stress_level;
        stressLevelBadge.className = `px-6 py-3 rounded-full text-white text-lg font-bold stress-${analysis.stress_level.toLowerCase()}`;
        stressLevelEl.textContent = analysis.stress_level;
        aiSummary.textContent = analysis.summary;
    } else {
        stressLevelBadge.textContent = 'Pending';
        stressLevelBadge.className = 'px-6 py-3 rounded-full text-white text-lg font-bold stress-low';
        stressLevelEl.textContent = '-';
        aiSummary.textContent = status === 'partial' ? 'Provide more data to unlock deeper AI insights.' : 'Unable to compute analysis at this time.';
    }

    // Display AI key insights and suggestions
    const insightsContainer = document.getElementById('keyInsights');
    const suggestionsContainer = document.getElementById('suggestionCards');
    insightsContainer.innerHTML = '';
    suggestionsContainer.innerHTML = '';

    if (hasAnalysis) {
        analysis.insights.forEach(insight => {
            const badge = document.createElement('div');
            badge.className = 'insight-badge';
            badge.textContent = insight;
            insightsContainer.appendChild(badge);
        });

        analysis.suggestions.forEach((suggestion, index) => {
            const card = document.createElement('div');
            card.className = 'suggestion-card';
            card.id = `suggestion-${index}`;

            if (completedSuggestions.has(index)) {
                card.classList.add('completed');
            }

            const iconMap = {
                'sleep_hygiene': 'fa-bed',
                'nutrition': 'fa-utensils',
                'exercise': 'fa-dumbbell',
                'stress_management': 'fa-spa',
                'environment': 'fa-home'
            };

            card.innerHTML = `
                <div class="category-icon category-${suggestion.category}">
                    <i class="fas ${iconMap[suggestion.category] || 'fa-check'}"></i>
                </div>
                <h5 class="font-bold text-gray-900 mb-2">${suggestion.title}</h5>
                <p class="text-sm text-gray-600 mb-3">${suggestion.description}</p>
                <span class="suggestion-priority priority-${suggestion.priority}">${suggestion.priority}</span>
            `;

            card.onclick = () => toggleSuggestion(index);
            suggestionsContainer.appendChild(card);
        });
    }

    renderHeuristicInsights(heuristicInsights, focusTags);
    updateSleepHelper(recommendedAudio, focusTags, hasAnalysis);

    document.getElementById('analysisResult').scrollIntoView({ behavior: 'smooth' });
}

function renderHeuristicInsights(heuristicInsights, focusTags) {
    const rootCauseContainer = document.getElementById('rootCauseInsights');
    const focusBadgeContainer = document.getElementById('focusTagBadges');
    const insightsList = document.getElementById('heuristicInsights');

    if (!rootCauseContainer) return;

    if (!heuristicInsights || heuristicInsights.length === 0) {
        rootCauseContainer.classList.add('hidden');
        insightsList.innerHTML = '';
        focusBadgeContainer.innerHTML = '';
        return;
    }

    rootCauseContainer.classList.remove('hidden');
    focusBadgeContainer.innerHTML = '';

    focusTags.forEach(tag => {
        const badge = document.createElement('span');
        badge.className = 'focus-tag-badge';
        badge.innerHTML = `<i class="fas fa-hashtag"></i>${tag}`;
        focusBadgeContainer.appendChild(badge);
    });

    insightsList.innerHTML = '';
    heuristicInsights.forEach((insight, idx) => {
        const row = document.createElement('div');
        row.className = 'root-insight';
        row.innerHTML = `
            <div class="root-insight-icon">${idx + 1}</div>
            <div>
                <div class="root-insight-title">${insight.title}</div>
                <div class="root-insight-impact impact-${insight.impact}">
                    <i class="fas fa-chart-line"></i>
                    ${insight.impact.toUpperCase()} IMPACT
                </div>
                <div class="root-insight-evidence">
                    <i class="fas fa-info-circle mr-2"></i>${insight.evidence}
                </div>
                <div class="root-insight-recommendation">
                    <i class="fas fa-compass"></i>
                    ${insight.recommendation}
                </div>
            </div>
        `;
        insightsList.appendChild(row);
    });
}

async function updateSleepHelper(recommendedAudio, focusTags, hasAnalysis) {
    const sleepHelper = document.getElementById('sleepHelper');
    if (!sleepHelper) return;

    if (!recommendedAudio && (!focusTags || focusTags.length === 0)) {
        sleepHelper.classList.add('hidden');
        return;
    }

    sleepHelper.classList.remove('hidden');
    const audioCard = document.getElementById('sleepAudioCard');
    const gallery = document.getElementById('audioTrackGallery');

    if (recommendedAudio) {
        lastAudioTrack = recommendedAudio;
        audioCard.classList.remove('hidden');
        document.getElementById('audioThumbnail').src = recommendedAudio.thumbnail_url;
        document.getElementById('audioTitle').textContent = recommendedAudio.title;
        document.getElementById('audioDescription').textContent = recommendedAudio.description;
        document.getElementById('audioDuration').textContent = recommendedAudio.duration_label || '';
        const tagsEl = document.getElementById('audioTags');
        tagsEl.innerHTML = '';
        (recommendedAudio.tags || []).forEach(tag => {
            const span = document.createElement('span');
            span.className = 'audio-tag';
            span.textContent = tag;
            tagsEl.appendChild(span);
        });
    } else {
        audioCard.classList.add('hidden');
    }

    await maybePreloadAudioLibrary(focusTags);
    gallery.classList.add('hidden');
}

async function toggleAudioGallery() {
    const gallery = document.getElementById('audioTrackGallery');
    if (!gallery) return;

    if (gallery.classList.contains('hidden')) {
        await maybePreloadAudioLibrary();
        renderAudioGallery();
        gallery.classList.remove('hidden');
    } else {
        gallery.classList.add('hidden');
    }
}

async function maybePreloadAudioLibrary(focusTags) {
    if (cachedAudioLibrary.length) return;

    try {
        const url = focusTags && focusTags.length > 0 ? `/api/audio/tracks?tag=${encodeURIComponent(focusTags[0])}` : '/api/audio/tracks';
        const response = await fetch(url);
        const data = await response.json();
        cachedAudioLibrary = data.tracks || [];
    } catch (error) {
        console.error('Failed to load audio tracks:', error);
    }
}

function renderAudioGallery() {
    const gallery = document.getElementById('audioTrackGallery');
    if (!gallery) return;

    gallery.innerHTML = '';

    cachedAudioLibrary.forEach(track => {
        const card = document.createElement('div');
        card.className = 'audio-gallery-card';
        card.innerHTML = `
            <img src="${track.thumbnail_url}" alt="${track.title}">
            <h6>${track.title}</h6>
            <p class="text-sm text-gray-600 mb-2">${track.description}</p>
            <div class="text-xs text-gray-500">${track.duration_label || ''}</div>
        `;
        card.onclick = () => {
            lastAudioTrack = track;
            updateSleepHelper(track, track.tags || [], true);
            if (!document.getElementById('sleepHelper').classList.contains('hidden')) {
                const galleryEl = document.getElementById('audioTrackGallery');
                if (galleryEl && !galleryEl.classList.contains('hidden')) {
                    renderAudioGallery();
                }
            }
            showNotification('Updated sleep audio selection', 'success');
        };
        gallery.appendChild(card);
    });
}

function startSleepMode() {
    if (!lastAudioTrack) {
        showNotification('Play insights first to select a track.', 'info');
        return;
    }

    const overlay = document.getElementById('sleepModeOverlay');
    overlay.classList.remove('hidden');

    const player = document.getElementById('sleepModePlayer');
    const embedUrl = lastAudioTrack.video_id
        ? `https://www.youtube.com/embed/${lastAudioTrack.video_id}?autoplay=1&mute=0&rel=0`
        : '';
    player.src = embedUrl;

    renderSleepTips();
}

function exitSleepMode() {
    const overlay = document.getElementById('sleepModeOverlay');
    overlay.classList.add('hidden');
    const player = document.getElementById('sleepModePlayer');
    player.src = '';
}

function renderSleepTips() {
    const tips = [
        'Dim the lights and silence notifications before hitting play.',
        'Focus on slow breathing: inhale for 4 seconds, exhale for 6 seconds.',
        'Keep the room cool and comfortable for deeper rest.',
        'Avoid checking your phone; let the audio guide your wind-down.'
    ];

    const tipsContainer = document.getElementById('sleepModeTips');
    tipsContainer.innerHTML = '';

    tips.forEach(tip => {
        const node = document.createElement('div');
        node.className = 'sleep-mode-tip';
        node.innerHTML = `<i class="fas fa-moon"></i><span>${tip}</span>`;
        tipsContainer.appendChild(node);
    });
}

function toggleSuggestion(index) {
    const card = document.getElementById(`suggestion-${index}`);
    
    if (completedSuggestions.has(index)) {
        completedSuggestions.delete(index);
        card.classList.remove('completed');
    } else {
        completedSuggestions.add(index);
        card.classList.add('completed');
        showNotification('Great! Keep up the good work!', 'success');
    }
}

function importData() {
    document.getElementById('fileInput').click();
}

async function handleFileUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const formData = new FormData();
    formData.append('file', file);
    
    showNotification('Importing data...', 'info');
    
    try {
        const response = await fetch('/api/sleep/import', {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        
        if (response.ok) {
            showNotification(result.message, 'success');
            loadDashboard();
        } else {
            showNotification(result.message || 'Import failed', 'error');
        }
    } catch (error) {
        showNotification('Error importing data', 'error');
    }
    
    event.target.value = '';
}

async function exportData(format) {
    try {
        window.location.href = `/api/sleep/export?format=${format}`;
        showNotification('Exporting data...', 'info');
    } catch (error) {
        showNotification('Error exporting data', 'error');
    }
}

function showNotification(message, type) {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = `fixed top-4 right-4 notification-${type}`;
    
    setTimeout(() => {
        notification.classList.add('hidden');
    }, 3000);
}
