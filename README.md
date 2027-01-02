# Dickson Emmanuel: portfolio and services platform

A portfolio site with project case studies, a service catalogue, a WhatsApp booking flow and a private dashboard for managing all of it.

Built with React, Vite, TypeScript, Tailwind CSS, Framer Motion and Supabase.

## Run it locally

You need Node.js 22.12 or newer.

```bash
npm install
cp .env.example .env.local   # optional, see below
npm run dev
```

With no environment variables the site runs on the starter content in `src/content/starter.ts`. The dashboard and saved inquiries need a database.

| Command | What it does |
| --- | --- |
| `npm run dev` | Local development server |
| `npm run build` | Type check and production build into `dist/` |
| `npm run preview` | Serve the production build |
| `npm test` | Unit tests |
| `npm run test:db` | Applies the migrations to a throwaway local PostgreSQL and checks every access rule. Needs PostgreSQL installed, not Supabase |
| `npm run seed:generate` | Rebuilds `supabase/seed.sql` from the starter content |

## Environment variables

| Variable | Purpose |
| --- | --- |
| `VITE_SUPABASE_URL` | Project URL, from Supabase under Project Settings, API |
| `VITE_SUPABASE_ANON_KEY` | The **publishable** (or legacy anon) key from the same area |
| `VITE_SITE_URL` | Public address without a trailing slash. Needed for the sitemap and canonical addresses |
| `VITE_WHATSAPP_NUMBER` | Number that receives inquiries, country code first, digits only. A number saved in the dashboard wins |

Everything starting with `VITE_` ends up in the public bundle. Never put a service-role or secret key in one. These values are read at build time, so rebuild after changing them.

## Set up Supabase

1. **Create the tables and rules.** In the SQL editor, run these files in order:
   1. `supabase/migrations/20261230140509_schema.sql`
   2. `supabase/migrations/20261230141828_access.sql`
   3. `supabase/migrations/20270102105923_concept_status.sql`
   4. `supabase/seed.sql` for the starter content. It never overwrites existing rows.
   5. Optional: `supabase/sample-projects.sql` for ten sample web projects, labelled as concepts. The file says how to remove them.

   With the Supabase CLI: `supabase link --project-ref <ref>`, then `supabase db push --include-seed`.
2. **Turn off public sign-ups.** Under Authentication, Sign In / Providers, switch off "Allow new users to sign up". The site has no registration page, and an account without the admin role can do nothing, but there is no reason to allow accounts at all.
3. **Create your account.** Under Authentication, Users, choose Add user and set a strong password.
4. **Make it an administrator.** Put your address in `supabase/create-admin.sql` and run it in the SQL editor. No API role can grant this, so it cannot be done from the website.
5. **Allow password resets.** Under Authentication, URL Configuration, set the Site URL to your address and add `https://your-domain/admin/new-password` to the redirect URLs.

Sign in at `/admin`.

### How access is enforced

| Data | Visitors | Signed in, not admin | Admin |
| --- | --- | --- | --- |
| Published projects, active services | Read | Read | Full control |
| Drafts, disabled services | None | None | Full control |
| Profile, public settings | Read | Read | Edit |
| Inquiries | None. Submit through `submit_inquiry()` only | None | Read, change status, delete |
| Images | View | View | Upload, replace, delete |

Row Level Security enforces this in the database. Hiding dashboard screens is only a convenience.

`submit_inquiry()` validates every field again, rejects filled honeypots, and limits submissions to 5 an hour per address, 3 an hour per email and 300 a day overall. Only a salted hash of the network address is kept, for two days.

The contact email and WhatsApp number in the profile are public by design, because visitors need them.

## Deploy to Vercel

1. In Vercel choose Add New, Project, and import this repository. `vercel.json` already sets the framework, page routing and security headers.
2. Add the four environment variables for Production and Preview.
3. Deploy.

**Custom domain:** in the Vercel project open Settings, Domains, add the domain and create the DNS records it shows. Then set `VITE_SITE_URL` to `https://your-domain`, update the Supabase URL configuration from step 5 above, and redeploy.

**Link previews and the sitemap** are written at build time from the published projects. A project published later works at once; redeploy to add it to the sitemap and give it its own preview card on social networks. A Vercel deploy hook makes that one click.

**Custom Supabase domain:** if you use one, add it to `connect-src` in `vercel.json`.

## Managing content

Everything public is editable at `/admin`:

- **Projects:** text, status, images, links, updates, order, featured and published.
- **Services:** text, price, order and visibility. A service without a price shows none.
- **Inquiries:** details, status and deletion.
- **Profile:** biography, portrait, contact details, social links and availability.
- **Site settings:** homepage intro, About page, search metadata and footer.

Empty fields are hidden on the site. A project without an image gets a drawn cover. Uploaded images are resized to three widths in the browser before they are stored.

## What a booking reports

The confirmation screen treats three things separately, because only the first two can be known:

1. **Inquiry record:** saved in the database, or the reason it was not.
2. **WhatsApp:** opened, or blocked by the browser with a button to open it.
3. **Message sent:** never claimed. The visitor has to press Send in WhatsApp.

## Structure

```
src/
  admin/        Dashboard, loaded only at /admin
  components/   Shared interface, project artwork, backgrounds, layout
  content/      Starter content
  context/      Profile and settings, notifications
  lib/          Data access, validation, WhatsApp messages, formatting
  pages/        Public pages
scripts/        Seed generator, static pages and sitemap
supabase/       Migrations, seed, admin script, permission tests
```
