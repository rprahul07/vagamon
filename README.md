# vagamon

The VagamonHub booking website — stays, experiences, places, treks and taxis in
Vagamon, Kerala. It shares one account system and one API with the VagamonHub
Android app, so a booking made on either shows up on both.

## Features

- Landing page with search (dates + guests carried through to the booking panel)
- Stays: filters (type, pool, price), gallery, suites, live availability, request-to-book
  with the host-approval flow (request → host approves and assigns a room → guest pays)
- Experiences: sessions by date, pay-and-book through Razorpay
- Places, trekking and taxi directories with directions
- Trips (pay-now for approved requests, cancel), host chat, saved items, notifications, profile
- Admin-controlled announcement banner, support contact and bookings pause
  (`GET /api/v1/settings`)

## Stack

Vite · React 19 · TypeScript · Tailwind CSS 3 · Framer Motion · TanStack Query ·
React Router · Supabase Auth · Razorpay Checkout (loaded on demand)

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

Port 5173 is pinned because the API's CORS allow-list names it.

## Configuration

Defaults point at the deployed API and the shared Supabase project, so it runs with
no setup. Override in `.env.local`:

```bash
VITE_API_BASE_URL=http://localhost:4000/api/v1
VITE_SUPABASE_URL=https://<project>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon key>
```

The Supabase anon key is public by design — sign-in only; every read and write goes
through the API with the user's token.

## Photos

`public/photos` comes from Unsplash (see `public/photos/CREDITS.txt`, fetched by
`scripts/fetch-photos.mjs`) and stands in until real property photos are uploaded
from the admin console.
