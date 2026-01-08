# **App Name**: Cleanova Circle

## Core Features:

- Login Authentication: Authenticate users via Supabase Auth with email and password, with manual admin account creation.
- Subscription Validation: Verify user subscription status against the Supabase database on login and route navigation.
- WhatsApp CTA: Implement a prominent WhatsApp link for new users to request a subscription.
- Video Content Display: Show videos grouped by categories fetched from Supabase, within a protected dashboard route.
- Smart Progress Bar: Calculate and display video progress as a percentage using data from `user_video_progress` and `videos` tables.
- Video Playback Tracking: Use `useEffect` with throttling to periodically update video progress in the `user_video_progress` table. Tool will determine when the video completes based on playback.

## Style Guidelines:

- Primary color: Soft blue (#A0D2EB), evoking clarity and cleanliness.
- Background color: Off-white (#F9FBFD), providing a clean and minimalist backdrop.
- Accent color: Mint green (#BCECBC), accentuating hygiene and freshness.
- Body and headline font: 'Inter' (sans-serif), offering a modern and neutral aesthetic.
- Lucide React icons for a consistent and modern UI.
- Mobile-first, responsive design for optimal viewing on all devices.
- Subtle transitions and animations to enhance user experience.