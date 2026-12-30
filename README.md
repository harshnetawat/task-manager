# Daymark

A personal task board with deadline filters, search, three statuses and private task CRUD. Each server mutation includes the authenticated owner ID.

[Local preview](http://localhost:3001) · [Live site](https://harshnetawat-daymark.vercel.app)

![Desktop view](screenshots/1440.png)

[Mobile screenshot](screenshots/390.png) · [Tablet screenshot](screenshots/768.png)

## Run locally

Use Node.js 24, npm, Git and a dedicated PostgreSQL database. Next.js App Router and TypeScript serve the UI and API together. Tailwind CSS handles utilities. Prisma manages PostgreSQL, and Zod validates submitted data. Better Auth handles email/password sign-in, signup, sessions and logout.

1. Clone this repository, enter its directory and run `npm ci`. With npm 12, review any blocked Prisma engine scripts and approve the Prisma packages if needed.
2. Copy `.env.example` to `.env`. Set DATABASE_URL to your database connection string and BETTER_AUTH_URL to http://localhost:3001 without a trailing slash (used for origin validation). Generate BETTER_AUTH_SECRET locally with node -p "require('crypto').randomBytes(32).toString('hex')" and put the output only in the env file.
3. Run `npx prisma generate`, then `npm run migrate`. Start with `npm run dev`. Choose Try demo to create sample tasks. On a local test database, `npm run seed` refreshes the latest demo visitor. Use Reset demo in the UI for an individual session.
4. Run `npm test` in a second terminal with a disposable database. Tests write sample records. Stop dev before running `npm run build` and `npm start`.

## Hosting

Create a dedicated Neon project and use its direct SSL URL for migrations. Import the repository in Vercel with the Next.js preset. Set the same environment variables for production with the actual HTTPS origin, a unique secret where applicable and a Neon pooled runtime URL. Run migrations with the direct URL from a trusted release environment before deploying. Seed as described above. Keep previews on separate databases. Check the deployed origin, public page, validation and permissions before sharing. Never commit .env.

Demo visitors receive separate accounts with data removed on the next demo request after 24 hours. Reset demo replaces only that visitor’s samples. Login and signup share a database-backed limit of 12 attempts per minute per IP on Vercel. Local requests share a single bucket. For an administrator, verify the account owner independently and set admin=true on their exact non-demo User row using Prisma Studio. Never enable admin from a client form.
