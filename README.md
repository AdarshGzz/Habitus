# Habitus — Daily Habit Tracker

Habitus is a minimalist, high-performance habit tracking application designed to help you build lasting momentum through visual feedback and smart analytics.

## Features
- **Visual Heatmap**: Grid-based habit tracking with monthly, quarterly, and yearly views.
- **Smart Analytics**: Automated calculation of momentum, completion scores, and top habits.
- **Streak Tracking**: Stay motivated with habit streaks and longest record tracking.
- **Secure Auth**: Seamless sign-in via email OTP.
- **Dark/Light Mode**: Premium, aesthetic UI with full theme support.

## Tech Stack
- **Frontend**: React, Vite, TypeScript, Tailwind CSS, Lucide Icons.
- **Backend**: Node.js, Express, NeonDB (PostgreSQL).
- **State Management**: TanStack Query (React Query).

## Getting Started

### Prerequisites
- Node.js (v18+)
- PostgreSQL Database (NeonDB recommended)

### Installation
1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up your environment variables:
   ```bash
   # Create a .env file with:
   DATABASE_URL=your_postgres_url
   JWT_SECRET=your_secret
   RESEND_API_KEY=your_resend_key
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

## License
MIT
