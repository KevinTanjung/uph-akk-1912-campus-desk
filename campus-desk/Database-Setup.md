# Database Setup and Sample Data

Campus Desk uses MongoDB. `scripts/init-db.ts` is the database initialization entry point. It checks replica-set support and creates the collection indexes in `lib/db.ts`. No SQL database is used.

Use Node.js 24 or 26 and a MongoDB replica set, either local MongoDB or MongoDB Atlas Free. Run commands inside `campus-desk` after `npm ci`.

Create a local `.env.local` file with these settings. Replace the URI with your own connection details and generate a secret with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.

```text
MONGODB_URI=mongodb://127.0.0.1:27017/?replicaSet=rs0
MONGODB_DB=campus_desk_demo
BETTER_AUTH_URL=http://127.0.0.1:3000
BETTER_AUTH_SECRET=<generated-secret>
DEMO_PASSWORD=<your-demo-password-of-12-to-128-characters>
```

```sh
npm run db:init
npm run seed:demo
npm run dev
```

Open http://127.0.0.1:3000 and sign in with the password set in `DEMO_PASSWORD`:

| Email | Role | Data |
| --- | --- | --- |
| alex.morgan@example.test | Student | Three own requests, one in each status |
| jamie.lee@example.test | Student | Three own requests, one in each status |
| staff@example.test | Staff | All six requests and category management |

The seed creates four categories: Transcripts, Student ID Cards, IT Support and Facilities. Facilities is inactive and remains attached to a resolved historical request. This shows how deactivation preserves existing relationships.

The sample seed runs only when the explicit database name starts with `campus_desk_demo` or `campus_desk_test`, followed by an underscore or the end of the name. It refuses the production database `campus_desk`. It uses Better Auth to create real password hashes. It does not ship passwords, hashes or sessions. Repeating the seed does not duplicate records or overwrite existing sample edits or passwords. A mismatched existing account role stops the seed instead of changing that account's permissions.

To provision a separate staff account, set `STAFF_NAME`, `STAFF_EMAIL` and `STAFF_PASSWORD` outside Git and run `npm run seed:staff`. For a production build outside Vercel, configure `AUTH_IP_HEADER` for the trusted reverse proxy; local development does not require it.

Keep `.env.local` on your machine. Do not include it in the submission or push it to Git. The submission ZIP deliberately excludes all `.env*` files, so create this file from the settings above when unpacking it.
