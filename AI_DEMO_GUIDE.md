# AI Demo Guide

## Quick Setup for Demo

Since database connection isn't working, here's how to demo the AI functionality:

### 1. Verify OpenAI API Key

Check your `.env` file has:
```env
EXPO_PUBLIC_OPENAI_API_KEY=sk-proj-...
```

The AI service works **without database** - it just needs:
- ✅ OpenAI API key
- ✅ A report object (can be mock data)

### 2. Test AI from Municipal Dashboard

1. **Login as Municipal user**
2. **Go to Dashboard tab**
3. **Click "Test AI Analysis" button**
4. **AI will analyze the most recent report**
5. **Results shown in alert popup**

### 3. Test AI from Report Submission

1. **Create a new report** (Report Incident screen)
2. **Fill in description** (at least 10 characters)
3. **Select category and severity**
4. **Click "Submit Report"**
5. **AI analysis runs automatically**
6. **Results shown in alert popup**

## What AI Does

The AI analyzes reports and provides:

- **Summary**: 2-3 sentence summary of the incident
- **Response Type**: Recommends the right responder:
  - `police` - Only for violent crime
  - `crisis_team` - Mental health crises
  - `mediator` - Community conflicts
  - `outreach` - Social services needed
  - `city_services` - Infrastructure issues
  - `community_response` - Minor issues
- **Response Reasoning**: Explains why this response type
- **Escalation Risk**: low/medium/high
- **Keywords**: Important terms extracted
- **Sentiment**: positive/neutral/negative
- **Bias Flags**: Any potential bias concerns

## Demo Flow

### Option 1: Quick AI Test
1. Login as Municipal
2. Dashboard → "Test AI Analysis"
3. See results in alert

### Option 2: Full Report Flow
1. Login as Consumer
2. Create a report with detailed description
3. Submit → AI analyzes automatically
4. See AI results in alert
5. Check Feed to see the report

## Example Test Reports

Try these descriptions for good AI analysis:

**High Severity:**
```
"Someone has been aggressively approaching students near the university campus. Makes people feel unsafe. Multiple reports this week."
```
Expected: `crisis_team` or `outreach`, `medium` escalation risk

**Infrastructure:**
```
"The street light at the corner of Oak and Main has been out for over a week. It's very dark at night and hard to see."
```
Expected: `city_services`, `low` escalation risk

**Community Issue:**
```
"Graffiti appeared overnight on the community center wall. Looks like it might be gang-related symbols."
```
Expected: `outreach` or `community_response`, `low` escalation risk

**Traffic Safety:**
```
"Cars are speeding through the residential area constantly. Very dangerous for kids playing outside."
```
Expected: `city_services`, `medium` escalation risk

## Troubleshooting

**"OpenAI API key not configured"**
- Check `.env` file has `EXPO_PUBLIC_OPENAI_API_KEY`
- Restart Expo: `npx expo start --clear`

**"AI Test Error"**
- Check OpenAI API key is valid
- Check you have credits in OpenAI account
- Check internet connection

**AI works but no alert shows**
- Check terminal logs for AI results
- Look for `✅ AI Analysis Result:` in logs

## What Gets Logged

When AI runs, you'll see in terminal:
```
🤖 Starting AI analysis test...
📝 Report: [Report Title]
✅ AI Analysis Complete!
📊 Summary: [AI summary]
🏷️  Response Type: [response type]
⚠️  Escalation Risk: [risk level]
```

## No Database Needed!

The AI test service (`AITestService`) works completely standalone:
- ✅ No Supabase connection required
- ✅ Works with any report object
- ✅ Perfect for demos
- ✅ Shows real GPT analysis

Just need OpenAI API key configured!
