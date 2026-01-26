# SafeLink

Community Safety Mobile Application built with Expo React Native, Supabase, and OpenAI.

## Overview

SafeLink is a community-centered safety application that enables residents to report incidents, view safety heatmaps, share community updates, and access municipal dashboards. The app uses Supabase for data storage and OpenAI GPT for AI-powered analysis and categorization.

## Features

- **Home Screen**: Welcome interface with quick access to all features and neighborhood snapshot
- **Report Incidents**: Form to report safety concerns with categories, severity levels, location search, and anonymous reporting
- **Community Feed**: View and filter community posts by category, create new updates with category and severity selection
- **Safety Heatmap**: Interactive Mapbox map showing risk areas with community boundaries in Birmingham, AL
- **Municipal Dashboard**: Analytics view with reports summary, category breakdowns, AI-generated weekly summaries, and PDF export
- **Profile**: User profile with contribution stats and preferences
- **AI Analysis**: AI-powered report categorization, summarization, and response recommendations

## Tech Stack

- **Expo SDK 54** - React Native framework
- **React Navigation** - Bottom tabs + stack navigation
- **Supabase** - PostgreSQL database and backend
- **OpenAI GPT-4o-mini** - AI analysis and categorization
- **Mapbox** - Interactive maps with custom styling
- **expo-location** - Location services and geocoding
- **expo-print & expo-sharing** - PDF generation and sharing

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   Create a `.env` file in the project root:
   ```env
   EXPO_PUBLIC_SUPABASE_URL=your-supabase-url
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   EXPO_PUBLIC_OPENAI_API_KEY=your-openai-api-key
   ```

3. **Set up Supabase database:**
   - See `SUPABASE_SETUP.md` for detailed instructions
   - Run SQL files from `supabase-sql/` folder in order
   - See `supabase-sql/README.md` for import guide

4. **Start the development server:**
   ```bash
   npx expo start --clear
   ```

5. **Run on your device:**
   - Scan the QR code with Expo Go app (iOS/Android)
   - Or press `a` for Android emulator / `i` for iOS simulator

## Project Structure

```
SafeLink/
├── App.js                      # Main app entry point
├── src/
│   ├── components/             # Reusable UI components
│   ├── config/                 # Configuration (Supabase, OpenAI, Mapbox)
│   ├── data/                   # Mock data and community boundaries
│   ├── database/supabase/      # Supabase repositories
│   ├── navigation/             # Navigation configuration
│   ├── screens/                # Screen components
│   ├── services/               # Business logic (AI, PDF, Location)
│   ├── store/                  # Context stores (User, Report, Location)
│   └── theme/                  # Colors and spacing constants
├── supabase-sql/               # SQL schema and seed data files
├── scripts/                    # Utility scripts (boundaries, locations)
├── package.json
└── app.json
```

## Data Storage

SafeLink uses **Supabase (PostgreSQL)** for cloud-based data storage:
- Users, Reports, Locations stored in Supabase
- AI summaries and categorizations
- Neighborhood issue tracking
- All data persists across devices

See `STORAGE_SYSTEM.md` for detailed architecture information.

## Documentation

- **`QUICK_START.md`** - Quick setup guide
- **`SUPABASE_SETUP.md`** - Detailed Supabase and OpenAI configuration
- **`supabase-sql/README.md`** - SQL file import instructions
- **`scripts/README.md`** - Utility scripts documentation
- **`CLOUD_BUILD_INSTRUCTIONS.md`** - EAS cloud build configuration

## Features in Detail

### Location Services
- Address autocomplete using Photon API (OpenStreetMap)
- Current location detection
- Location validation
- Birmingham, AL area prioritization

### AI Features
- Automatic report categorization
- AI-generated summaries
- Response type recommendations
- Escalation risk assessment
- Weekly safety summaries for municipal users

### Municipal Dashboard
- Category breakdowns (with "View All" option)
- Weekly AI safety summaries
- PDF export functionality
- Report review and analysis

## Notes

- All data is stored in Supabase and persists across app restarts
- Location data uses real coordinates and geocoding
- Maps use Mapbox with custom styling
- AI features require valid OpenAI API key
- Photo upload is currently a placeholder

## Future Enhancements

- User authentication system
- Photo upload functionality
- Push notifications
- Real-time updates
- Advanced analytics
