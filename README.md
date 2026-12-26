# vagamon

The VagamonHub booking website: real stays in Vagamon, Kerala, with online payment. It
shares one account system and one API with the VagamonHub Android app, so a booking made
on either shows up on both.

## Features

- Landing page with search (dates and guests carried through to the booking panel), a map
  of every stay, and the Geo watch safety notes
- Stays: filters (type, pool, price), photos, rooms, and the exact price for the dates and
  guests, GST included, worked out by the server
- Request to book: request → the property approves → the guest pays through Razorpay
- Experiences, places, trekking and taxis: built, but hidden until the admin console has
  something in them
- Trips (pay, cancel, check-in details), chat with the property, saved stays,
  notifications, profile, password reset
- Contact, pricing, refund, shipping, terms and privacy pages (`src/pages/Policies.tsx`)
- Set from the admin console through `GET /api/v1/settings`: announcement banner, support
  contact, pausing bookings

## Stack

Vite · React 19 · TypeScript · Tailwind CSS 3 · Framer Motion · TanStack Query ·
React Router · Supabase Auth · Razorpay Checkout (loaded on demand)

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run lint
npm run build    # production build in dist/
```

Port 5173 is pinned because the API's CORS allow-list names it.

## Configuration

Defaults point at the live API and the shared Supabase project, so it runs with no setup.
**A booking made from a local copy is therefore a real one.** Override in `.env.local`:

```bash
VITE_API_BASE_URL=http://localhost:4000/api/v1
VITE_SUPABASE_URL=https://<project>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon key>
```

The Supabase anon key is public by design: it is for sign-in only, and every read and
write goes through the API with the user's token. The Razorpay key comes from the API, so
going from test to live payments needs no change here.

## Deploying

Netlify builds `main`. `public/_redirects` sends every path to the app, and
`public/_headers` sets caching and security headers. A new site address also has to be
added to `CORS_ORIGINS` in the API's `.env`, and to the redirect URLs in Supabase.

## Photos

Photos of the stays come from the properties and live in Supabase Storage. Each one
(`NN.jpg`) has a half-size copy (`NN-sm.jpg`) that the cards use. `public/photos` holds
only scenery, from Unsplash (see `public/photos/CREDITS.txt`, fetched by
`scripts/fetch-photos.mjs`).
