import { motion } from 'framer-motion';
import { useState, useEffect, useRef } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, Music } from 'lucide-react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';
import { useAuth } from '../context/AuthContext';
import { useSleepTracking } from '../context/SleepTrackingContext';

const RelaxMode = ({ isPopup = false }) => {
  const { currentUser } = useAuth();
  const { autoPlayMusic } = useSleepTracking();
  const audioRef = useRef(null);
  const [selectedCategory, setSelectedCategory] = useState('Nature Sounds');
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState(0);
  const [volume, setVolume] = useState(70);
  const [isLoading, setIsLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const hasAutoPlayed = useRef(false);

  const categories = ['Nature Sounds', 'Ambient Music', 'Classical', 'Lo-fi Beats', 'White Noise'];

  const formatTime = (timeInSeconds) => {
    if (!timeInSeconds || isNaN(timeInSeconds)) return '0:00';
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = Math.floor(timeInSeconds % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const tracksByCategory = {
    'Nature Sounds': [
      { name: 'Beauty of Nature', duration: '2:28', url: '/public/songs/Nature/beauty of nature.mp3' },
      { name: 'Nature Investigation', duration: '2:32', url: '/public/songs/Nature/nature investigation.mp3' },
      { name: 'Peaceful Ambient with Nature Sounds', duration: '10:16', url: '/public/songs/Nature/peaceful ambient with nature sounds.mp3' },
      { name: 'Water Fountain Healing Music', duration: '1:07', url: '/public/songs/Nature/water fountain healing music.mp3' },
    ],
    'Ambient Music': [
      { name: 'Peaceful Dreams', duration: '8:45', url: 'https://cdn.pixabay.com/audio/2022/08/23/audio_d1718ab41b.mp3' },
      { name: 'Starlight Meditation', duration: '9:30', url: 'https://cdn.pixabay.com/audio/2022/03/15/audio_4dedf2bf94.mp3' },
      { name: 'Gentle Breeze', duration: '11:00', url: 'https://cdn.pixabay.com/audio/2023/02/28/audio_1808fbf07a.mp3' },
      { name: 'Moonlight Serenade', duration: '13:20', url: 'https://cdn.pixabay.com/audio/2022/10/05/audio_1e5d3b19f4.mp3' },
    ],
    'Classical': [
      { name: 'Moonlight Sonata', duration: '14:20', url: 'https://cdn.pixabay.com/audio/2022/11/22/audio_a372d6cd4e.mp3' },
      { name: 'Clair de Lune', duration: '5:30', url: 'https://cdn.pixabay.com/audio/2023/10/03/audio_13ab917ced.mp3' },
      { name: 'Gymnopédie No.1', duration: '3:45', url: 'https://cdn.pixabay.com/audio/2023/06/21/audio_93b326c8e7.mp3' },
      { name: 'Nocturne in E-flat', duration: '5:00', url: 'https://cdn.pixabay.com/audio/2022/09/14/audio_c9c43b0e9d.mp3' },
    ],
    'Lo-fi Beats': [
      { name: 'Midnight Study', duration: '12:00', url: 'https://cdn.pixabay.com/audio/2023/10/30/audio_05f704c534.mp3' },
      { name: 'Rainy Evening', duration: '10:30', url: 'https://cdn.pixabay.com/audio/2022/05/03/audio_c6e5f8f19d.mp3' },
      { name: 'Cozy Nights', duration: '11:15', url: 'https://cdn.pixabay.com/audio/2022/11/28/audio_2f7c1a0f56.mp3' },
      { name: 'Dreamy Vibes', duration: '9:45', url: 'https://cdn.pixabay.com/audio/2023/02/13/audio_c64de27eb0.mp3' },
    ],
    'White Noise': [
      { name: 'Pure White Noise', duration: '60:00', url: 'https://cdn.pixabay.com/audio/2022/03/12/audio_8803fa7e40.mp3' },
      { name: 'Pink Noise', duration: '60:00', url: 'https://cdn.pixabay.com/audio/2023/04/14/audio_9acec4b5cc.mp3' },
      { name: 'Brown Noise', duration: '60:00', url: 'https://cdn.pixabay.com/audio/2022/03/12/audio_c2e5973e64.mp3' },
      { name: 'Fan Sounds', duration: '60:00', url: 'https://cdn.pixabay.com/audio/2021/11/23/audio_af31fef4fa.mp3' },
    ],
  };

  const tracks = tracksByCategory[selectedCategory] || [];

  // Load user's music preference from settings
  useEffect(() => {
    const loadUserPreference = async () => {
      if (currentUser) {
        try {
          const settingsRef = collection(db, 'userSettings');
          const q = query(settingsRef, where('userId', '==', currentUser.uid));
          const snapshot = await getDocs(q);
          
          if (!snapshot.empty) {
            const userData = snapshot.docs[0].data();
            if (userData.musicPreference && categories.includes(userData.musicPreference)) {
              setSelectedCategory(userData.musicPreference);
            }
          }
        } catch (error) {
          console.error('Error loading user preferences:', error);
        }
      }
      setIsLoading(false);
    };

    loadUserPreference();
  }, [currentUser]);

  // Load new track when track changes
  useEffect(() => {
    if (audioRef.current && tracks[currentTrack]) {
      const wasPlaying = isPlaying;
      audioRef.current.src = tracks[currentTrack].url;
      audioRef.current.load();
      setCurrentTime(0);
      setDuration(0);
      
      if (wasPlaying) {
        audioRef.current.play().catch(err => {
          console.error('Error playing audio:', err);
          setIsPlaying(false);
        });
      }
    }
  }, [currentTrack, selectedCategory]);

  // Auto-play when triggered by sudden movement
  useEffect(() => {
    if (autoPlayMusic && !hasAutoPlayed.current && audioRef.current && tracks[currentTrack]) {
      console.log('Auto-playing music due to sudden movement');
      hasAutoPlayed.current = true;
      
      // Small delay to ensure audio is loaded
      setTimeout(() => {
        setIsPlaying(true);
      }, 500);
    }
  }, [autoPlayMusic, tracks, currentTrack]);

  // Update volume
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume / 100;
    }
  }, [volume]);

  // Handle play/pause toggle
  useEffect(() => {
    if (audioRef.current && audioRef.current.src) {
      if (isPlaying) {
        const playPromise = audioRef.current.play();
        if (playPromise !== undefined) {
          playPromise.catch(err => {
            console.error('Error playing audio:', err);
            setIsPlaying(false);
          });
        }
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying]);

  // Handle track end and time updates
  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      const handleEnded = () => {
        setCurrentTrack((prev) => (prev < tracks.length - 1 ? prev + 1 : 0));
      };
      
      const handleTimeUpdate = () => {
        setCurrentTime(audio.currentTime);
      };
      
      const handleLoadedMetadata = () => {
        setDuration(audio.duration);
      };
      
      audio.addEventListener('ended', handleEnded);
      audio.addEventListener('timeupdate', handleTimeUpdate);
      audio.addEventListener('loadedmetadata', handleLoadedMetadata);
      
      return () => {
        audio.removeEventListener('ended', handleEnded);
        audio.removeEventListener('timeupdate', handleTimeUpdate);
        audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      };
    }
  }, [tracks.length]);

  // Handle category change - reset to first track and stop playing
  const handleCategoryChange = (category) => {
    setIsPlaying(false);
    setSelectedCategory(category);
    setCurrentTrack(0);
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {!isPopup && (
        <>
          {/* Dark starry background */}
          <div className="fixed inset-0 bg-gradient-to-b from-gray-900 via-slate-900 to-black -z-10" />
          {/* Subtle animated gradient orbs */}
          <div className="fixed top-20 left-20 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl animate-pulse -z-10" />
          <div className="fixed bottom-20 right-20 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl animate-pulse -z-10" style={{ animationDelay: '2s' }} />
          {/* Grid pattern */}
          <div className="fixed inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSA2MCAwIEwgMCAwIDAgNjAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgyNTUsMjU1LDI1NSwwLjAzKSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-30 -z-10" />
        </>
      )}
      
      <div className={`container mx-auto px-4 ${isPopup ? 'pt-20 pb-8' : 'pt-40 pb-16'} relative z-10`}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-5xl font-bold text-white mb-4">Good Sleep Mode</h1>
          <p className="text-xl text-white/70">Relax and drift into peaceful sleep</p>
        </motion.div>

        {/* Category Selector */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="max-w-4xl mx-auto mb-8"
        >
          <div className="flex flex-wrap items-center justify-center gap-3">
            {categories.map((category) => (
              <motion.button
                key={category}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleCategoryChange(category)}
                className={`px-6 py-3 rounded-2xl font-medium transition-all ${
                  selectedCategory === category
                    ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg'
                    : 'bg-slate-800/60 text-white/70 hover:bg-slate-800/80 border border-slate-700/50'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Music className="w-4 h-4" />
                  {category}
                </div>
              </motion.button>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="max-w-2xl mx-auto bg-slate-800/90 backdrop-blur-sm rounded-3xl border border-slate-700/50 p-12 shadow-2xl mb-8"
        >
          <div className="text-center mb-8">
            <motion.div
              animate={{
                rotate: isPlaying ? 360 : 0,
                scale: isPlaying ? [1, 1.05, 1] : 1,
              }}
              transition={{
                rotate: { duration: 20, repeat: Infinity, ease: 'linear' },
                scale: { duration: 2, repeat: Infinity },
              }}
              className="w-48 h-48 mx-auto mb-6 rounded-full bg-gradient-to-br from-purple-500 via-pink-500 to-blue-500 p-2 shadow-2xl"
            >
              <div className="w-full h-full rounded-full bg-slate-900/80 backdrop-blur-sm flex items-center justify-center">
                <div className="text-6xl">🌙</div>
              </div>
            </motion.div>

            <h2 className="text-3xl font-bold text-white mb-2">{tracks[currentTrack].name}</h2>
            <p className="text-white/60">{tracks[currentTrack].duration}</p>
          </div>

          <div className="mb-8">
            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-100"
                style={{ width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%` }}
              />
            </div>
            <div className="flex justify-between text-white/50 text-sm mt-2">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          <div className="flex items-center justify-center gap-6 mb-8">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setCurrentTrack((prev) => (prev > 0 ? prev - 1 : tracks.length - 1))}
              className="w-12 h-12 rounded-full bg-slate-700/60 hover:bg-slate-700/80 flex items-center justify-center text-white transition-all"
            >
              <SkipBack className="w-6 h-6" />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setIsPlaying(!isPlaying)}
              className="w-20 h-20 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-white shadow-2xl"
            >
              {isPlaying ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8 ml-1" />}
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setCurrentTrack((prev) => (prev < tracks.length - 1 ? prev + 1 : 0))}
              className="w-12 h-12 rounded-full bg-slate-700/60 hover:bg-slate-700/80 flex items-center justify-center text-white transition-all"
            >
              <SkipForward className="w-6 h-6" />
            </motion.button>
          </div>

          <div className="flex items-center gap-4">
            <Volume2 className="w-5 h-5 text-white/70" />
            <input
              type="range"
              min="0"
              max="100"
              value={volume}
              onChange={(e) => setVolume(e.target.value)}
              className="flex-1 h-2 bg-white/10 rounded-full appearance-none cursor-pointer"
              style={{
                background: `linear-gradient(to right, #8b5cf6 0%, #ec4899 ${volume}%, rgba(255,255,255,0.1) ${volume}%)`,
              }}
            />
            <span className="text-white/70 text-sm w-12">{volume}%</span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="max-w-2xl mx-auto bg-slate-800/90 backdrop-blur-sm rounded-3xl border border-slate-700/50 p-8 shadow-2xl"
        >
          <h3 className="text-2xl font-bold text-white mb-4">Playlist</h3>
          <div className="space-y-3">
            {tracks.map((track, index) => (
              <motion.div
                key={index}
                whileHover={{ x: 5 }}
                onClick={() => setCurrentTrack(index)}
                className={`p-4 rounded-xl cursor-pointer transition-all ${
                  currentTrack === index
                    ? 'bg-gradient-to-r from-purple-500/30 to-pink-500/30'
                    : 'bg-white/5 hover:bg-white/10'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      currentTrack === index ? 'bg-gradient-to-r from-purple-500 to-pink-500' : 'bg-white/10'
                    }`}>
                      {currentTrack === index && isPlaying ? (
                        <motion.div
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ duration: 1, repeat: Infinity }}
                        >
                          ♪
                        </motion.div>
                      ) : (
                        <span className="text-white/70">{index + 1}</span>
                      )}
                    </div>
                    <div>
                      <div className="text-white font-medium">{track.name}</div>
                      <div className="text-white/50 text-sm">{track.duration}</div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
      
      {/* Hidden audio element for playback */}
      <audio ref={audioRef} preload="metadata" />
    </div>
  );
};

export default RelaxMode;
