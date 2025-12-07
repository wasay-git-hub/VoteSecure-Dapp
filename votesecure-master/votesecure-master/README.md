# VoteSecure

A secure, transparent, and democratic voting platform built with Next.js.

## Getting Started

First, install the dependencies:

```bash
npm install
```

Then, run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Project Structure

- `app/` - Next.js app directory containing pages and layouts
- `components/` - React components including UI components from shadcn/ui
- `lib/` - Utility functions
- `hooks/` - Custom React hooks
- `public/` - Static assets

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **UI Library**: shadcn/ui with Radix UI primitives
- **Styling**: Tailwind CSS
- **State Management**: TanStack Query (React Query)
- **Icons**: Lucide React
- **Form Handling**: React Hook Form with Zod validation
- **Charts**: Recharts

## Features

- Secure voter registration
- Real-time election statistics
- Responsive design
- Dark mode support (via next-themes)
- Accessible UI components

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme).

Check out the [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

