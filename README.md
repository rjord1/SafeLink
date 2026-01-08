# SafeLink

Community Safety Mobile Application - A UI shell built with Expo React Native.

## Overview

SafeLink is a community-centered safety application that enables residents to report incidents, view safety heatmaps, share community updates, and access municipal dashboards. Built as a UI shell with mock data (no real backend/APIs).

## Features

- **Home Screen**: Welcome interface with quick access to all features and neighborhood snapshot
- **Report Incidents**: Form to report safety concerns with categories, severity levels, and anonymous reporting
- **Community Feed**: View and filter community posts by category, create new updates
- **Safety Heatmap**: Interactive map showing risk areas in Bessemer, AL (mock data)
- **Municipal Dashboard**: Analytics view with reports summary, category breakdowns, and AI-generated insights
- **Profile**: User profile with contribution stats and preferences

## Tech Stack

- Expo SDK (latest)
- React Native (JavaScript)
- React Navigation (bottom tabs + stack navigation)
- React Native Maps
- Expo Linear Gradient
- Mock data stored locally

## Setup Instructions

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the Expo development server:**
   ```bash
   npx expo start
   ```

3. **Run on your device:**
   - Scan the QR code with Expo Go app (iOS/Android)
   - Or press `i` for iOS simulator / `a` for Android emulator

## Project Structure

```
SafeLink/
├── App.js                 # Main app entry point
├── src/
│   ├── components/        # Reusable UI components
│   ├── data/             # Mock data
│   ├── navigation/       # Navigation configuration
│   ├── screens/          # Screen components
│   ├── store/            # Context/store for state management
│   └── theme/            # Colors and spacing constants
├── package.json
└── app.json
```

## Notes

- This is a UI shell only - no real backend or API integration
- All data is stored in-memory and will reset on app restart
- Location data is mocked (Bessemer, AL coordinates)
- Maps require proper API keys for production use
- Photo upload is a placeholder

## Future Enhancements

- Real backend API integration
- Authentication system
- Real location services
- Photo upload functionality
- Push notifications
- Real AI summarization
- Municipal export features
