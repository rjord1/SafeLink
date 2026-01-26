# OpenAI API Debug Guide

## Issue: API Usage Shows 0

If your OpenAI dashboard shows 0 usage, it means the API calls aren't reaching OpenAI. Here's how to debug:

## Debug Steps

### 1. Check API Key is Loaded

The app now logs when it starts:
```
🔍 OpenAI Config Debug:
API Key from env: true/false
API Key value exists: true/false
API Key length: [number]
API Key preview: sk-proj-... or ❌ NOT CONFIGURED
```

**What to look for:**
- ✅ `API Key from env: true` - Environment variable is loaded
- ✅ `API Key length: 51+` - Key looks valid (should be ~51+ characters)
- ✅ `API Key preview: sk-proj-...` - Key starts correctly

### 2. Check API Call is Made

When you create a report, you should see:
```
🔍 OpenAI API Call Debug:
API Key exists: true
API Key length: [number]
API Key preview: sk-proj-...
📤 Sending request to OpenAI...
Request URL: https://api.openai.com/v1/chat/completions
Request model: gpt-4o-mini
Message count: 2
```

**What to look for:**
- ✅ `📤 Sending request to OpenAI...` - Request is being sent
- ✅ `Request URL` is correct
- ✅ `Request model` is set

### 3. Check Response

After the request, you should see:
```
📥 Response status: 200
📥 Response ok: true
✅ OpenAI API Success!
Response choices: 1
Usage: {"prompt_tokens":X,"completion_tokens":Y,"total_tokens":Z}
```

**OR if there's an error:**
```
📥 Response status: 401/429/500
❌ OpenAI API Error Response: {...}
```

## Common Issues

### Issue 1: API Key Not Loading

**Symptoms:**
- `API Key from env: false`
- `API Key preview: ❌ NOT CONFIGURED`

**Fix:**
1. Check `.env` file exists in project root
2. Verify line: `EXPO_PUBLIC_OPENAI_API_KEY=sk-proj-...`
3. No quotes around the key
4. No spaces around `=`
5. Restart Expo: `npx expo start --clear`

### Issue 2: Invalid API Key

**Symptoms:**
- `Response status: 401`
- Error: "Invalid API key"

**Fix:**
1. Go to https://platform.openai.com/api-keys
2. Create a new API key
3. Update `.env` file
4. Restart Expo

### Issue 3: Quota Exceeded

**Symptoms:**
- `Response status: 429`
- Error: "You exceeded your current quota"

**Fix:**
1. Go to https://platform.openai.com/account/billing
2. Add payment method
3. Add credits to account
4. Wait a few minutes for quota to reset

### Issue 4: Network Error

**Symptoms:**
- `Network error - check internet connection`
- Request never completes

**Fix:**
1. Check internet connection
2. Check if OpenAI API is down: https://status.openai.com
3. Try again later

### Issue 5: Request Never Sent

**Symptoms:**
- No `📤 Sending request to OpenAI...` log
- App uses fallback categorization immediately

**Fix:**
1. Check if error is thrown before request
2. Look for error logs before the request log
3. Verify API key is valid format

## Testing the API Key

You can test your API key directly:

```bash
curl https://api.openai.com/v1/models \
  -H "Authorization: Bearer YOUR_API_KEY"
```

If this works, your key is valid. If not, create a new key.

## Expected Behavior

When working correctly:
1. ✅ API key loads from `.env`
2. ✅ Request is sent to OpenAI
3. ✅ Response received (200 status)
4. ✅ Usage shows in OpenAI dashboard
5. ✅ AI categorization works

## Next Steps

1. **Check terminal logs** when creating a report
2. **Look for the debug messages** above
3. **Share the logs** if you see errors
4. **Verify API key** at https://platform.openai.com/api-keys
