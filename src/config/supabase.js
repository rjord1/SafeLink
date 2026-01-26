/**
 * Supabase Configuration
 * 
 * To set up:
 * 1. Create a Supabase project at https://supabase.com
 * 2. Get your project URL and anon key from Settings > API
 * 3. Add them to your .env file or replace the values below
 */

import { createClient } from '@supabase/supabase-js';

// Load environment variables
// Expo SDK 49+ automatically loads EXPO_PUBLIC_ prefixed variables from .env file
// Make sure to restart with: npx expo start --clear
// TEMPORARY: Hardcoded values for testing (remove after .env is working)
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim() || 'https://weueiipjvbfusatqhdob.supabase.co';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim() || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndldWVpaXBqdmJmdXNhdHFoZG9iIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjkzNzQyNzYsImV4cCI6MjA4NDk1MDI3Nn0.7WSZeU3ri1U9E9ohb0AeKC-SZctxv_e2CNwg3qNahyE';

// Debug logging (will help identify the issue)
console.log('🔍 Supabase Config Debug:');
console.log('URL exists:', !!SUPABASE_URL);
console.log('URL length:', SUPABASE_URL?.length || 0);
console.log('URL preview:', SUPABASE_URL ? SUPABASE_URL.substring(0, 40) + '...' : '❌ MISSING');
console.log('Key exists:', !!SUPABASE_ANON_KEY);
console.log('Key length:', SUPABASE_ANON_KEY?.length || 0);
console.log('All env vars:', Object.keys(process.env).filter(k => k.startsWith('EXPO_PUBLIC_')));

// Validate URL format
if (!SUPABASE_URL) {
  console.error('❌ EXPO_PUBLIC_SUPABASE_URL is missing!');
  console.error('Troubleshooting:');
  console.error('1. Check .env file exists in project root');
  console.error('2. Verify variable name: EXPO_PUBLIC_SUPABASE_URL (case-sensitive)');
  console.error('3. Restart Expo: npx expo start --clear');
  console.error('4. Check for extra spaces or quotes in .env file');
  throw new Error('EXPO_PUBLIC_SUPABASE_URL is not set. Check .env file and restart Expo with --clear flag.');
}

if (!SUPABASE_ANON_KEY) {
  console.error('❌ EXPO_PUBLIC_SUPABASE_ANON_KEY is missing!');
  throw new Error('EXPO_PUBLIC_SUPABASE_ANON_KEY is not set. Check .env file and restart Expo with --clear flag.');
}

// Validate URL format
if (!SUPABASE_URL.startsWith('http://') && !SUPABASE_URL.startsWith('https://')) {
  console.error('❌ Invalid Supabase URL format:', SUPABASE_URL);
  throw new Error(`Invalid Supabase URL format. Must start with http:// or https://. Got: ${SUPABASE_URL}`);
}

// Create Supabase client
// Note: Removed custom fetch override - using default fetch to avoid interference
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

console.log('✅ Supabase client initialized');
console.log('🔗 Testing connection to:', SUPABASE_URL);

// Test connection
supabase
  .from('users')
  .select('count')
  .limit(1)
  .then(({ error }) => {
    if (error) {
      console.error('❌ Supabase connection test failed:', error.message);
      console.error('Error code:', error.code);
    } else {
      console.log('✅ Supabase connection test successful');
    }
  })
  .catch(err => {
    console.error('❌ Supabase connection test error:', err.message);
  });

// Database table names (should match your Supabase schema)
export const TABLES = {
  USERS: 'users',
  REPORTS: 'reports',
  LOCATIONS: 'locations',
  CATEGORIES: 'categories',
  AI_SUMMARIES: 'ai_summaries',
  NEIGHBORHOOD_ISSUES: 'neighborhood_issues',
};
