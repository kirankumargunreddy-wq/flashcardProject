# Environment Setup Guide

To run the flashcard app, you need to set up the following environment variables.

Create a `.env.local` file in the root of the flashcard-app directory with these variables:

## Database Configuration
```bash
# Get your DATABASE_URL from Neon Console: https://console.neon.tech/
DATABASE_URL="postgresql://username:password@host/database?sslmode=require"
```

## Clerk Authentication
Get these from your Clerk Dashboard at https://clerk.com/

```bash
# Clerk Authentication Keys
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="pk_test_..."
CLERK_SECRET_KEY="sk_test_..."

# Optional: Clerk URLs (can be customized)
NEXT_PUBLIC_CLERK_SIGN_IN_URL="/sign-in"
NEXT_PUBLIC_CLERK_SIGN_UP_URL="/sign-up"
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL="/"
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL="/"
```

## Setup Steps

1. **Database Setup:**
   - Create a free account at [Neon](https://console.neon.tech/)
   - Create a new database
   - Copy the connection string and add it as `DATABASE_URL`

2. **Authentication Setup:**
   - Create a free account at [Clerk](https://clerk.com/)
   - Create a new application
   - Copy the publishable key and secret key from the dashboard

3. **Apply Database Schema:**
   ```bash
   npm run db:push
   ```

4. **Start the Development Server:**
   ```bash
   npm run dev
   ```

## Database Schema

The app uses the following tables:
- **decks**: Collections of flashcards (e.g., "Indonesian Language", "British History")
- **cards**: Individual flashcards with front/back content
- **user_progress**: Tracks user performance on each card
