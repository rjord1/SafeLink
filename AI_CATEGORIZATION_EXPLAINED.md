# AI Categorization - How It Works

## Current Behavior

**Before this update:**
- User manually selects category when creating report
- AI analysis runs but results only shown in alert
- Feed shows user-selected category only

**After this update:**
- AI analyzes the report description **before** saving
- AI suggests a category based on the content
- Report is saved with **AI-determined category** (if different from user selection)
- Feed shows AI-determined category with "AI" badge

## How AI Categorizes

1. **AI analyzes the description** using GPT
2. **AI identifies issue types** from `categorizedIssues` array
3. **AI maps to app categories:**
   - `suspicious_activity` → `suspicious`
   - `vandalism` → `vandalism`
   - `noise_complaint` → `noise`
   - `traffic_safety` or `infrastructure` → `traffic`
   - `vehicle_related` → `suspicious`
   - `other` → `other`

4. **Category is updated** if AI suggests different from user selection
5. **Report saved** with AI category

## Visual Indicators

- **"AI" badge** appears on reports that were categorized by AI
- Shows the AI-determined category in the feed
- User can still see their original selection in the alert

## Example Flow

1. User creates report: "Loud music late at night"
2. User selects category: "Other"
3. AI analyzes description
4. AI suggests: "noise" (from `noise_complaint` issue type)
5. Report saved with category: **"noise"** (AI-determined)
6. Feed shows: **"NOISE • AI • LOW"**

## Why This Matters

- **More accurate categorization** - AI understands context better
- **Consistent tagging** - Similar reports get same category
- **Better filtering** - Feed filters work better with AI categories
- **Transparency** - "AI" badge shows when AI categorized

## Fallback Behavior

If AI analysis fails:
- Report uses user-selected category
- No "AI" badge shown
- App continues to work normally
