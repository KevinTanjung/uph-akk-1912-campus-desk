# Campus Desk Submission

The package contains the SRS in Word and PDF, source code, database initialization and sample-data scripts, and editable diagram/mockup assets.

| Item | Location |
| --- | --- |
| SRS PDF | `01085240011_LeonardusKevinTanjung_CampusDesk.pdf` |
| Editable SRS | `01085240011_LeonardusKevinTanjung_CampusDesk.docx` |
| Next.js application | `source/campus-desk` |
| MongoDB setup and demo logins | `source/campus-desk/Database-Setup.md` |
| Database initialization | `source/campus-desk/scripts/init-db.ts` |
| Sample data | `source/campus-desk/scripts/seed-demo.ts` |
| SRS source and design assets | `documentation/SRS.md` and `documentation/design` |

The API documentation is in SRS Section 3.2. Database relationships and collection fields are in Appendix B. The use-case diagrams and all 17 descriptions are in Appendix C. Section 3.1 includes 13 mockups covering authentication, student and staff screens, and mobile layouts.

## Run the App

Use Node.js 24 or 26 and a MongoDB replica set. MongoDB Atlas Free is supported. The database setup document explains the environment settings and commands.

```sh
cd source/campus-desk
npm ci
```

Create `.env.local` using the settings in `Database-Setup.md`, then run:

```sh
npm run db:init
npm run seed:demo
npm run dev
```

The sample seed requires a separate `campus_desk_demo` or `campus_desk_test` database. It creates two student accounts, one staff account, four categories and six requests. Set `DEMO_PASSWORD` yourself; no account password is included in this package. The seed preserves existing data on reruns and refuses the production database name.

## Links

- Website: https://uph-akk-1912-campus-desk.vercel.app
- Source: https://github.com/KevinTanjung/uph-akk-1912-campus-desk
- Figma: https://www.figma.com/design/xfJCCKsAvEEp4Lyk9kLaCt/Campus-Desk?node-id=0-1

Dependency directories, build output, `.git`, and all `.env*` files are excluded. Install dependencies and create a local environment file after extraction. `CHECKSUMS.sha256` lists the files in the ZIP so the extracted contents can be checked for changes.

## Verification

- Ten automated tests passed, including checks that the sample seed rejects unsafe database names.
- TypeScript checking and the Next.js production build passed.
- Two sample-seed runs against an isolated local replica set produced three users, four categories and six requests without duplication. Both roles could log in; request references and password hashes were checked.
- The SRS retains its original 44-heading outline. Its 29-page PDF, all use-case descriptions, Figma link, headers/footers and 26 contents-page references were checked.
