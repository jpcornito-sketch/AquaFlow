# AquaFlow – Water Supply and Delivery Management System

A Next.js + Supabase application for water delivery reservations, customer accounts, delivery status monitoring, payments data, inventory, and water service announcements.

## Included
- Customer registration and login
- Separate administrator login route
- Customer dashboard and reservation submission
- Admin dashboard and reservation status management
- Admin water interruption/service announcements
- Supabase database schema with Row Level Security (RLS)
- Responsive layout for desktop and mobile

## 1. Create Supabase project
1. Create a project at https://supabase.com.
2. Open **SQL Editor**.
3. Paste and run `supabase/schema.sql`.
4. In **Authentication → URL Configuration**, set your Site URL to your Vercel URL after deployment. Add `http://localhost:3000/**` and your Vercel domain to Redirect URLs if needed.
5. Copy the Project URL and anon/public key from **Project Settings → API**.

## 2. Configure locally
1. Copy `.env.example` to `.env.local`.
2. Set:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Install and run:

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## 3. Create the first administrator
1. Register a normal account through `/signup`.
2. In Supabase → SQL Editor, run the following, replacing the email with the email you registered:

```sql
update public.profiles
set role = 'admin'
where id = (
  select id from auth.users where email = 'you@example.com'
);
```

3. Sign in through `/admin-login`.

**Security note:** Public sign-up always creates a `customer` role. Never add an admin role to the public registration form. Only promote trusted accounts directly from the Supabase SQL Editor.

## 4. Deploy to Vercel and GitHub
1. Create a GitHub repository, for example `aquaflow-water-management`.
2. Upload all files and folders in this project to the repository root.
3. In Vercel, choose **Add New → Project**, import the GitHub repository.
4. Add the two environment variables from `.env.local` in Vercel → Project Settings → Environment Variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Deploy. Every new push to the connected GitHub branch will trigger a new deployment.

## Current implementation notes
- The payments table and inventory/deliveries tables are created with secure policies, but dedicated payment submission/verification, live map tracking, inventory screens, email/SMS notifications, and reporting screens are not yet implemented in this starter version.
- GCash is represented as a payment method in the database; no payment gateway is connected. Do not mark a payment verified without checking the actual transfer.
- Delivery tracking currently uses admin-updated reservation statuses, not GPS/live driver location.
- For production, configure email confirmation, password reset email templates, backups, rate limits, and a trusted admin provisioning process.
