# Operations guide

## Runtime and environment

- Use Node.js 22.5 or newer; the application uses the built-in `node:sqlite` module.
- Set `SESSION_SECRET` (at least 32 characters), `ADMIN_EMAILS`, and either `ADMIN_PASSWORD_HASH` or `ADMIN_PASSWORD` before starting production.
- Set `CODYTEENS_DATA_DIR` to a persistent volume when the default project `data/` directory is not appropriate.
- Payment gateways are enabled only when their provider credentials are configured. Do not put test credentials in a production environment.

## Application and quality checks

```sh
npm install
npm run dev
npm run typecheck
npm run lint
npm test
npm run build
npm run start
```

`npm run test:e2e` expects a production build, configured E2E credentials, and the isolated server lifecycle in `playwright.config.ts` / `scripts/start-e2e-server.mjs`. The E2E server clears its own `.data/e2e-db` directory before launch; do not point `CODYTEENS_DATA_DIR` at production data.

## Operational scripts (`scripts/*.mjs`)

Run these from the repository root unless noted:

| Script                            | Purpose                                                                                                 | Safety notes                                                                                                                                                                     |
| --------------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `check-env.mjs`                   | Load environment using Next's loader and validate required authentication/admin settings.               | Reads `.env.local`; does not print secret values.                                                                                                                                |
| `hash-admin-password.mjs`         | Produce a scrypt hash suitable for `ADMIN_PASSWORD_HASH`.                                               | The optional command-line password argument may be visible in shell history/process listings; interactive entry is safer. Store the resulting hash as a secret.                  |
| `backup-and-disable-vouchers.mjs` | Back up `data/codyteens.db` and `.data/store.json`, then disable known demo vouchers.                   | Mutates the database and creates backups. Verify `process.cwd()` and backup paths first; use during a controlled maintenance window.                                             |
| `disable-demo-vouchers.mjs`       | Disable known demo vouchers in `data/codyteens.db`.                                                     | Directly mutates the database and does not create a backup. Back up first.                                                                                                       |
| `make-icons.mjs`                  | Generate `public/icon-192.png` and `public/icon-512.png` from `public/logo-mascot-badge.png`.           | Overwrites the generated icon files. Requires the project's `sharp` runtime dependency.                                                                                          |
| `start-e2e-server.mjs`            | Prepare and launch the built standalone app for Playwright; resets the isolated E2E database directory. | Invoked by the Playwright config. Never use production data for its `CODYTEENS_DATA_DIR`.                                                                                        |
| `seed-test-db.mjs`                | Create a disposable, migrated test SQLite database with a test student and voucher.                     | Defaults to `.data/test-seed`; accepts an optional destination path. Never use the generated database in production. The seed student's password hash is intentionally unusable. |

`seed-test-db.mjs` can be run as `npm run seed` or `npm run seed -- /absolute/path/to/test.db`. It does not modify the normal application database.

## Database backups and release operations

- Persist and back up the SQLite database and its associated WAL state using a SQLite-aware backup operation; coordinate backups with the host/storage provider.
- Before any manual voucher maintenance, verify the target database path and take a fresh backup.
- Run release checks and manual payment/webhook/authentication audits in a staging environment first. This guide does not authorize deploying or changing live data.
