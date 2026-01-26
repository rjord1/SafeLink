/**
 * OpenAI GPT Configuration
 * 
 * To set up:
 * 1. Get your API key from https://platform.openai.com/api-keys
 * 2. Add it to your .env file or replace the value below
 * 3. Make sure you have credits in your OpenAI account
 */

// TODO: Replace with your OpenAI API key
// For production, use environment variables or Expo Constants
const OPENAI_API_KEY = process.env.EXPO_PUBLIC_OPENAI_API_KEY?.trim() || 'YOUR_OPENAI_API_KEY';

// Debug logging on module load
console.log('🔍 OpenAI Config Debug:');
console.log('API Key from env:', !!process.env.EXPO_PUBLIC_OPENAI_API_KEY);
console.log('API Key value exists:', !!OPENAI_API_KEY);
console.log('API Key length:', OPENAI_API_KEY?.length || 0);
console.log('API Key preview:', OPENAI_API_KEY && OPENAI_API_KEY !== 'YOUR_OPENAI_API_KEY' 
  ? OPENAI_API_KEY.substring(0, 10) + '...' 
  : '❌ NOT CONFIGURED');

if (OPENAI_API_KEY === 'YOUR_OPENAI_API_KEY') {
  console.warn('⚠️ OpenAI API key not configured. Please set EXPO_PUBLIC_OPENAI_API_KEY');
}

export const OPENAI_CONFIG = {
  apiKey: OPENAI_API_KEY,
  baseURL: 'https://api.openai.com/v1',
  defaultModel: 'gpt-4o-mini', // Use gpt-4o-mini for cost efficiency, or gpt-4 for better quality
};

/**
 * Make a request to OpenAI API
 */
export async function callOpenAI(messages, options = {}) {
  // Debug logging
  console.log('🔍 OpenAI API Call Debug:');
  console.log('API Key exists:', !!OPENAI_API_KEY);
  console.log('API Key length:', OPENAI_API_KEY?.length || 0);
  console.log('API Key preview:', OPENAI_API_KEY ? OPENAI_API_KEY.substring(0, 10) + '...' : '❌ MISSING');
  console.log('Base URL:', OPENAI_CONFIG.baseURL);
  console.log('Model:', options.model || OPENAI_CONFIG.defaultModel);
  
  if (OPENAI_API_KEY === 'YOUR_OPENAI_API_KEY') {
    throw new Error('OpenAI API key not configured');
  }

  if (!OPENAI_API_KEY || OPENAI_API_KEY.length < 20) {
    throw new Error('OpenAI API key appears to be invalid or missing');
  }

  const requestBody = {
    model: options.model || OPENAI_CONFIG.defaultModel,
    messages,
    temperature: options.temperature || 0.7,
    max_tokens: options.max_tokens || 500,
    ...options,
  };

  console.log('📤 Sending request to OpenAI...');
  console.log('Request URL:', `${OPENAI_CONFIG.baseURL}/chat/completions`);
  console.log('Request model:', requestBody.model);
  console.log('Message count:', messages.length);

  try {
    const response = await fetch(`${OPENAI_CONFIG.baseURL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_CONFIG.apiKey}`,
      },
      body: JSON.stringify(requestBody),
    });

    console.log('📥 Response status:', response.status);
    console.log('📥 Response ok:', response.ok);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
      console.error('❌ OpenAI API Error Response:', JSON.stringify(errorData, null, 2));
      throw new Error(`OpenAI API error: ${errorData.error?.message || JSON.stringify(errorData)}`);
    }

    const data = await response.json();
    console.log('✅ OpenAI API Success!');
    console.log('Response choices:', data.choices?.length || 0);
    console.log('Usage:', data.usage ? JSON.stringify(data.usage) : 'Not provided');
    return data.choices[0]?.message?.content || '';
  } catch (error) {
    console.error('❌ OpenAI API Request Failed:', error.message);
    console.error('Error type:', error.constructor.name);
    if (error.message.includes('fetch')) {
      console.error('Network error - check internet connection');
    }
    throw error;
  }
}
