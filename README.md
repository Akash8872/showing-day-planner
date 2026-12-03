# Showing Day Planner

A weather-aware real estate showing planner for agents operating
in the Greater Toronto Area (GTA).

Developed by Akash Yadav for the White & Gold AI Solutions
Software Developer Assessment — Task 2.

## Live Application

- Live: https://showing-day-planner-sandy.vercel.app
- GitHub: https://github.com/Akash8872/showing-day-planner

## Problem and Solution

Real estate agents need to schedule property showings around
changing weather conditions. Poor weather can affect travel,
property accessibility and the overall client experience.

Showing Day Planner analyzes seven-day weather forecasts,
ranks upcoming showing slots, explains its recommendations,
and alerts agents when weather suitability deteriorates after
a booking has been saved.

## Features

- Seven-day weather forecasts for six GTA cities.
- Ranked days and two-hour showing slots.
- Explainable weather suitability scores from 0 to 100.
- Property showing creation and persistent storage.
- Comparison of booked and current weather conditions.
- Weather deterioration warnings.
- Persistent weather caching with stale-data fallback.
- Loading, empty, error and retry states.
- Toronto timezone handling.
- Responsive dashboard designed for desktop and mobile.

## Supported Cities

Brampton, Mississauga, Toronto, Vaughan, Oakville and Milton.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Next.js App Router |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Backend | Next.js Route Handlers |
| Database | Supabase PostgreSQL |
| Weather Provider | Open-Meteo |
| Validation | Zod |
| Testing | Vitest |
| Icons | Lucide React |
| Deployment | Vercel |
| Version Control | Git and GitHub |

## Architecture

```mermaid
flowchart TD
    A[Agent Browser] --> B[Next.js Dashboard]
    B --> C[Weather API]
    B --> D[Showings API]
    C --> E[Weather Cache Service]
    D --> E
    E --> F[Open-Meteo]
    E --> G[(Supabase Weather Cache)]
    C --> H[Recommendation Engine]
    D --> H
    D --> I[(Supabase Showings)]
```

Weather retrieval, scoring and database operations are
performed on the server. Supabase credentials are not
exposed to the browser.

## Local Setup

Prerequisites:

- Node.js 22 or a compatible supported newer version
- npm
- Git
- Supabase project

Clone and install:

```bash
git clone https://github.com/Akash8872/showing-day-planner.git
cd showing-day-planner
npm ci
```

Create `.env.local` from `.env.example`:

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_ROLE_KEY=your_server_side_secret
```

Run `supabase/schema.sql` in the Supabase SQL Editor to create
the required tables, constraints, indexes and permissions.

Start the development server:

```bash
npm run dev
```

Open http://localhost:3000.

To use another port:

```bash
npm run dev -- --port 3001
```

## Recommendation Algorithm

Each future showing slot starts with a score of 100.
Weather penalties are applied according to the conditions
during that slot.

| Weather condition | Score penalty |
|---|---:|
| Precipitation probability 30-59% | 15 |
| Precipitation probability 60% or higher | 35 |
| Measurable precipitation | 15 |
| Snowfall | 30 |
| Wind speed 25-39 km/h | 15 |
| Wind speed 40 km/h or higher | 30 |
| Minimum temperature below 0 C | 20 |
| Minimum temperature from 0 to below 10 C | 10 |
| Maximum temperature above 30 C | 15 |
| Limited daylight | 15 |

Hazardous weather codes or wind gusts of at least 60 km/h
cap the score at 39.

Final scores are bounded between 0 and 100.

| Score | Suitability |
|---|---|
| 80-100 | Excellent |
| 60-79 | Acceptable |
| 40-59 | Poor |
| 0-39 | Avoid |

These thresholds are application-specific heuristics,
not official weather safety guidance.

Showing slots:

- 10 AM - 12 PM
- 12 PM - 2 PM
- 2 PM - 4 PM
- 4 PM - 6 PM

All showing times use America/Toronto.

Past slots are excluded. Recommendations are sorted by
descending score, then date and start time.

Each day is ranked using its best available slot.

The engine uses conservative precipitation probabilities,
minimum and maximum temperatures, wind conditions,
daylight and weather codes.

## Weather Caching Strategy

Forecasts are cached in Supabase for 60 minutes per city.

1. Check for a fresh cached forecast.
2. Return it if it covers the current Toronto date.
3. Otherwise request a new Open-Meteo forecast.
4. Validate the response and update the database cache.
5. If the provider fails, use eligible cached data up to
   24 hours old and display a stale-data warning.
6. If no eligible cache exists, return HTTP 503.

The cache is refreshed on demand rather than by a scheduled
background job.

New bookings require fresh weather data.

This reduces external API calls while maintaining reasonable
forecast freshness for a property showing planner.

## Saved Showings and Alerts

Each showing stores:

- City
- Property address
- Agent name
- Showing date and time slot
- Original weather score
- Original weather recommendation
- Creation timestamp

The server calculates the booking score rather than trusting
a score supplied by the client.

When upcoming showings are retrieved, their original scores
are compared against current weather recommendations.

| Status | Meaning |
|---|---|
| suitable | Current score is at least 60 |
| worsened | Booked score was at least 60, current score is below 60 |
| poor | Current weather is poor and the original score was also poor |
| unavailable | Current weather is unavailable or stale |

Alerts are evaluated when the saved showings are loaded or
refreshed. They are not background push notifications.

## API Endpoints

### GET /api/weather?city=toronto

Returns weather data, ranked days, ranked slots, the best
available recommendation and cache metadata.

Example:

```bash
curl "https://showing-day-planner-sandy.vercel.app/api/weather?city=toronto"
```

### GET /api/showings

Returns upcoming showings with their original and current
weather scores and weather status.

```bash
curl "https://showing-day-planner-sandy.vercel.app/api/showings"
```

### POST /api/showings

Creates a showing using a valid future recommendation.

Example request body:

```json
{
  "city": "toronto",
  "propertyAddress": "101 Demo Avenue, Toronto",
  "agentName": "Demo Agent",
  "date": "YYYY-MM-DD",
  "startTime": "10:00",
  "endTime": "12:00"
}
```

Replace the example date and time with an available future
slot returned by the weather API.

Successful creation returns HTTP 201.

Invalid input returns HTTP 400. Database failures return
HTTP 500. Unavailable or stale booking weather returns
HTTP 503.

## Database Design and Security

The SQL schema is included in `supabase/schema.sql`.

### weather_cache

Stores one forecast per supported city, with fetch and
expiration timestamps.

### showings

Stores showing details, original weather scores and
forecast snapshots.

Database constraints validate supported cities, field lengths,
weather scores and allowed time slots.

Indexes support upcoming showing retrieval.

Row Level Security is enabled on both tables. Direct access
for anonymous and authenticated database roles is revoked.
The backend uses server-side credentials.

The application intentionally does not require login for
this assessment. Public API access is therefore a limitation.
Only fictional property and agent information should be used.

## Testing

Run the automated tests:

```bash
npm test
```

Additional checks:

```bash
npm run typecheck
npm run lint
npm run build
npm audit
```

### Verified Results

Testing performed on December 3, 2026:

| Test suite | Passed |
|---|---:|
| Recommendation engine | 13 |
| Showing validation and weather alerts | 17 |
| Precipitation interval regression | 5 |
| Stale-cache eligibility | 5 |
| Total automated tests | 40 |

Additional verification:

- All nine local API validation tests passed.
- All six cities returned seven-day forecasts locally.
- Persistent cache hits verified for all six cities.
- One-hour cache duration verified in Supabase.
- Local and production showing creation and retrieval passed.
- Synthetic weather deterioration test returned worsened
  when the booked score was 90 and the current score was 55.
- All six cities returned fresh forecasts in production.
- Four production negative API tests passed.
- TypeScript and ESLint checks passed.
- Production build succeeded.
- npm audit reported zero known vulnerabilities at test time.

The deterioration test used a synthetic booking baseline,
not an actual weather change.

Stale-cache eligibility is unit-tested. A controlled
end-to-end upstream provider outage remains future work.

## AI-Assisted Development

AI assistance was used for implementation scaffolding,
debugging, test generation and documentation.

One important correction involved hourly precipitation data.

The initial recommendation logic used the same hourly
indices for temperature and precipitation. However,
Open-Meteo precipitation values describe the preceding hour.

For a 10 AM to 12 PM showing, precipitation must use the
11 AM and 12 PM values rather than 10 AM and 11 AM.

The implementation was corrected by separating precipitation
interval selection from instantaneous weather measurements.

Five regression tests were added to verify the corrected
interval boundaries.

AI-generated code was reviewed and tested locally and in
the deployed environment.

## Assumptions and Trade-offs

- Fixed city-center coordinates are used instead of
  property-level geocoding.
- Showing durations are fixed at two hours.
- Forecasts are estimates and may change.
- Scores use explainable rules instead of a trained ML model.
- Cache refresh is demand-driven to limit API usage.
- Weather warnings are checked when showings are retrieved.
- No authentication was implemented for the assessment.
- Duplicate bookings and scheduling conflicts are not prevented.
- Cached forecast data is not independently revalidated
  against the full provider schema on every read.

## Future Improvements

- Agent authentication and private showing management.
- Rate limiting and abuse prevention.
- Property-level geocoding.
- Showing cancellation and rescheduling.
- Duplicate booking and conflict prevention.
- Email or push notifications for weather deterioration.
- Configurable scoring preferences and showing durations.
- Concurrent cache request deduplication.
- End-to-end browser and provider-outage tests.
- Improved monitoring and accessibility testing.

## Author

Akash Yadav

B.Tech Computer Science and Engineering (AI and ML)
Lovely Professional University

White & Gold AI Solutions — Software Developer Assessment
Task 2: Showing Day Planner
