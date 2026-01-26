# SafeLink Data Storage System

## Overview

SafeLink uses **Supabase** (PostgreSQL) for cloud-based data storage and **OpenAI GPT** for AI-powered analysis. All user data, reports, locations, and AI categorization data are stored in Supabase and persist across devices.

## Architecture

### Storage Layers

1. **Supabase (PostgreSQL)** (`@supabase/supabase-js`)
   - Cloud-hosted PostgreSQL database
   - Structured data: Users, Reports, Locations, AI Summaries, Neighborhood Issues
   - Real-time capabilities
   - Automatic backups and scaling
   - Accessible from any device

2. **AsyncStorage** (`@react-native-async-storage/async-storage`)
   - Local key-value storage
   - User preferences, session data, app settings
   - Fast access for frequently used data
   - Offline-first support

## Database Schema

### Tables

1. **users** - User accounts (consumers and municipal workers)
2. **reports** - Safety reports and community updates
3. **locations** - Geographic locations with coordinates
4. **categories** - Report categories (suspicious, vandalism, etc.)
5. **ai_summaries** - AI-generated summaries and categorizations
6. **neighborhood_issues** - Aggregated neighborhood problem tracking

### Key Features

- Foreign key relationships between tables
- Indexes for performance
- Timestamps (created_at, updated_at) on all records
- Support for anonymous reports
- Location-based queries

## Data Flow

### Reports
1. User submits report → `ReportStore.addReport()`
2. Location created/updated → `LocationRepository`
3. Report saved → `ReportRepository`
4. Neighborhood issue tracked → `NeighborhoodIssueRepository`
5. AI summary generated (optional) → `AICategorizationService`

### Users
1. Login → `UserStore.login()`
2. User loaded from database → `UserRepository`
3. Session stored in AsyncStorage
4. User stats updated on report submission

### Locations
1. Location extracted from report
2. Coordinates stored with location
3. Risk level calculated based on report count
4. Neighborhood associations tracked

## AI Categorization

The `AICategorizationService` uses **OpenAI GPT** to provide:

- **Keyword Extraction** - GPT identifies important terms from reports
- **Sentiment Analysis** - GPT determines positive/negative/neutral sentiment
- **Issue Categorization** - GPT classifies issues by type with confidence scores
- **Summary Generation** - GPT creates concise, intelligent summaries
- **Trend Analysis** - Analyzes neighborhood-level patterns

**Configuration:** Uses `gpt-4o-mini` by default (cost-efficient). Can be changed to `gpt-4` for higher quality in `src/config/openai.js`.

## Usage Examples

### Adding a Report
```javascript
import { useReports } from '../store/ReportStore';

const { addReport } = useReports();

await addReport({
  id: `r_${Date.now()}`,
  type: 'concern',
  title: 'Suspicious Activity',
  description: 'A van has been parked here for 2 days.',
  category: 'suspicious',
  severity: 'medium',
  locationName: '123 Oak Street, Birmingham, AL',
  latitude: 33.5207,
  longitude: -86.8025,
  isAnonymous: true,
});
```

### Generating AI Summary
```javascript
import { AICategorizationService } from '../services/AICategorizationService';

const summary = await AICategorizationService.generateSummary(reportId);
```

### Analyzing Neighborhood Trends
```javascript
const trends = await AICategorizationService.analyzeNeighborhoodTrends('Oak Street Neighborhood');
```

## Installation

The storage dependencies are already added to `package.json`. Run:

```bash
npm install
```

## Database Initialization

The database is automatically initialized when the app starts (see `App.js`). Tables and indexes are created on first run.

## Migration from Mock Data

On first launch, the system:
1. Creates database tables
2. Loads existing reports from database
3. If database is empty, initializes with mock data
4. All new reports are persisted automatically

## Future Enhancements

- [ ] Cloud sync/backup
- [ ] Real AI/ML integration
- [ ] Advanced analytics queries
- [ ] Data export functionality
- [ ] Offline-first architecture
- [ ] Conflict resolution for sync
