import { GoogleGenerativeAI } from '@google/generative-ai';

// Utility function to clean markdown and formatting from text
const cleanText = (text) => {
  if (!text) return '';
  
  return String(text)
    // Remove markdown bold/italic markers
    .replace(/\*\*([^*]+)\*\*/g, '$1') // **bold**
    .replace(/\*([^*]+)\*/g, '$1') // *italic* or *bullet
    .replace(/_([^_]+)_/g, '$1') // _italic_
    .replace(/__([^_]+)__/g, '$1') // __bold__
    // Remove markdown headers
    .replace(/^#{1,6}\s+/gm, '')
    // Remove markdown links but keep text
    .replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1')
    // Remove markdown code blocks
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`([^`]+)`/g, '$1')
    // Remove extra asterisks at start/end of lines
    .replace(/^\*\s*/gm, '')
    .replace(/\s*\*$/gm, '')
    // Remove numbered list markers
    .replace(/^\d+\.\s+/gm, '')
    // Clean up multiple spaces
    .replace(/\s{2,}/g, ' ')
    // Trim whitespace
    .trim();
};

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

if (apiKey) {
  console.log('✅ Gemini API Key loaded:', apiKey.substring(0, 10) + '...');
} else {
  console.warn('⚠️ No Gemini API Key found. Please add VITE_GEMINI_API_KEY to .env.local');
}

const genAI = new GoogleGenerativeAI(apiKey || 'demo-key');

export const analyzeSleepData = async (sleepLogs) => {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const logsData = sleepLogs.map(log => ({
      date: log.date,
      hours: log.hours,
      quality: log.quality,
      notes: log.notes || 'No notes',
    }));

    const prompt = `
Analyze this sleep data (${logsData.length} days) and provide a comprehensive, detailed assessment.

Recent Sleep Data:
${JSON.stringify(logsData.slice(0, 14), null, 2)}

Provide a detailed JSON response with the following structure:
{
  "summary": "3-4 sentence comprehensive overall assessment of sleep patterns, trends, and health",
  "score": 1-100 (overall sleep health score with explanation),
  "insights": [
    "Detailed insight 1 about sleep duration patterns (2-3 sentences)",
    "Detailed insight 2 about sleep quality trends (2-3 sentences)",
    "Detailed insight 3 about consistency and schedule (2-3 sentences)",
    "Detailed insight 4 about specific improvements or concerns (2-3 sentences)"
  ],
  "recommendations": [
    "Specific, actionable recommendation 1 with explanation (2-3 sentences)",
    "Specific, actionable recommendation 2 with explanation (2-3 sentences)",
    "Specific, actionable recommendation 3 with explanation (2-3 sentences)",
    "Specific, actionable recommendation 4 with explanation (2-3 sentences)"
  ],
  "tips": [
    "Quick tip 1 (max 20 words)",
    "Quick tip 2 (max 20 words)",
    "Quick tip 3 (max 20 words)",
    "Quick tip 4 (max 20 words)",
    "Quick tip 5 (max 20 words)"
  ],
  "pattern": "improving", "stable", or "declining" with brief explanation,
  "concern": "detailed concern if any with specific data points, otherwise null",
  "strengths": [
    "Strength 1 with specific data",
    "Strength 2 with specific data",
    "Strength 3 with specific data"
  ],
  "areasForImprovement": [
    "Area 1 with specific suggestions",
    "Area 2 with specific suggestions",
    "Area 3 with specific suggestions"
  ]
}

Be comprehensive, detailed, positive yet honest, and highly actionable. Include specific numbers and data points from the sleep logs.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Clean the response text before parsing
    const cleanResponse = text
      .replace(/```json/g, '')
      .replace(/```/g, '')
      .trim();
    
    const jsonMatch = cleanResponse.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      
      // Clean all text fields in the response
      const cleanParsed = {
        ...parsed,
        summary: cleanText(parsed.summary || ''),
        insights: parsed.insights?.map(cleanText) || [],
        recommendations: parsed.recommendations?.map(cleanText) || [],
        tips: parsed.tips?.map(cleanText) || [],
        strengths: parsed.strengths?.map(cleanText) || [],
        areasForImprovement: parsed.areasForImprovement?.map(cleanText) || [],
        pattern: cleanText(parsed.pattern || ''),
        concern: parsed.concern ? cleanText(parsed.concern) : null,
      };
      
      return cleanParsed;
    }
    
    return {
      summary: "Unable to analyze sleep data. Please ensure you have sufficient sleep logs.",
      score: 50,
      tips: [
        "Track your sleep consistently",
        "Maintain a regular sleep schedule",
        "Create a calming bedtime routine"
      ],
      pattern: "stable",
      concern: null
    };
  } catch (error) {
    console.error('AI Analysis Error:', error);
    console.error('Error details:', error.message);
    
    // More specific error messages
    if (error.message?.includes('API_KEY_INVALID') || error.message?.includes('API key')) {
      throw new Error('Invalid API key. Please check your Gemini API key in .env.local');
    } else if (error.message?.includes('quota') || error.message?.includes('limit')) {
      throw new Error('API quota exceeded. Please check your Gemini API usage limits.');
    } else {
      throw new Error(`Failed to analyze sleep data: ${error.message || 'Unknown error'}`);
    }
  }
};

export const generateQuickInsights = async (recentLogs) => {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const logsData = recentLogs.slice(0, 7).map(log => ({
      date: log.date,
      hours: log.hours,
      quality: log.quality,
    }));

    const prompt = `
Based on these 7 days of sleep data, give 3 short, encouraging tips (max 12 words each):

${JSON.stringify(logsData, null, 2)}

Return only a JSON array: ["tip1", "tip2", "tip3"]
Make them positive, specific, and actionable.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    
    return [
      "Track consistently to reveal patterns",
      "Aim for 7-9 hours nightly",
      "Keep a regular sleep schedule"
    ];
  } catch (error) {
    console.error('Quick Insights Error:', error);
    return [
      "Track your sleep daily for personalized insights",
      "Aim for 7-9 hours of quality sleep each night",
      "Create a consistent bedtime routine"
    ];
  }
};
