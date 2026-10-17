# Clewix

> The clear path from idea to shipped work.

Clewix is a project management SaaS designed to help teams organize projects, track issues, collaborate, and move work from idea to completion.

## Tech Stack

### Current

- Next.js
- TypeScript
- React
- Tailwind CSS
- ESLint
- pnpm
- PostgreSQL
- Prisma
- Better Auth
- Vitest

### Planned

- Core project-management functionality
- Project and issue collaboration features

## Getting Started

### Prerequisites

- Node.js
- pnpm
- PostgreSQL

### Installation

Clone the repository and install dependencies:

```bash
pnpm install
```

Configure the required environment variables in your local `.env` file.

Apply the database migrations:

```bash
pnpm exec prisma migrate deploy
```

Generate the Prisma Client:

```bash
pnpm exec prisma generate
```

Start the development server:

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

```bash
pnpm dev
pnpm lint
pnpm test
pnpm build
pnpm start
```

- `pnpm dev`: Start the development server.
- `pnpm lint`: Run ESLint.
- `pnpm test`: Run the Vitest test suite.
- `pnpm build`: Build the application for production.
- `pnpm start`: Start the production server.

## Environment Variables

Configure environment variables in your local `.env` file for development. Do not commit `.env` files, credentials, or secrets to the repository.

The application uses the following environment variables:

| Variable               | Purpose                                                                       |
| ---------------------- | ----------------------------------------------------------------------------- |
| `DATABASE_URL`         | Connection string for the PostgreSQL database used by Prisma and Better Auth. |
| `GOOGLE_CLIENT_ID`     | Google OAuth client ID.                                                       |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret.                                                   |
| `GITHUB_CLIENT_ID`     | GitHub OAuth client ID.                                                       |
| `GITHUB_CLIENT_SECRET` | GitHub OAuth client secret.                                                   |

Configure the appropriate values in your deployment environment. Never expose OAuth client secrets or database credentials in client-side code.

## Authentication and Rate Limiting

Clewix uses Better Auth for authentication, with Prisma and PostgreSQL for database access.

Email/password authentication is enabled. Google and GitHub provider configurations are also present.

Better Auth's built-in rate limiting is enabled and uses PostgreSQL-backed storage through the Prisma adapter. This allows rate-limit state to be shared across application instances connected to the same database, including serverless deployments on Vercel.

### Rate-Limit Behavior

Better Auth 1.7.7 applies endpoint-specific default rate limits. For the email sign-in endpoint, the default limit is three requests within a ten-second window.

When the limit is exceeded, Better Auth responds with HTTP `429 Too Many Requests`.

### Manual Rate-Limit Test

The file `requests/auth-rate-limit.http` contains a reusable HTTP request for testing email sign-in.

To run the test:

1. Start the local development server.
2. Open `requests/auth-rate-limit.http` in an HTTP client, such as the VS Code REST Client extension.
3. Send the same request four times rapidly.

With invalid credentials and within the same rate-limit window, the first three requests should return `401 Unauthorized`. The fourth should return `429 Too Many Requests`.

Wait for the rate-limit window to reset before repeating the test.

This is a manual integration check. The `.http` file is not executed automatically by the CI pipeline.

## Database Migrations

Prisma migrations are stored in `prisma/migrations`.

When a schema change introduces or modifies database tables, commit the corresponding migration alongside the schema changes.

To apply committed migrations to a target database, run:

```bash
pnpm exec prisma migrate deploy
```

To regenerate the Prisma Client after schema changes, run:

```bash
pnpm exec prisma generate
```

Do not use development migration commands against production databases.

## Deployment on Vercel

Before deploying changes that depend on database schema updates:

1. Configure `DATABASE_URL` in the Vercel project settings for the appropriate deployment environment.
2. Ensure the PostgreSQL database is reachable from the deployed application.
3. Apply all pending Prisma migrations to the target database before the application relies on the new schema.
4. Ensure the production database includes the `RateLimit` table required by database-backed authentication rate limiting.
5. Deploy the application and verify authentication behavior.

The rate limiter depends on persistent PostgreSQL storage rather than per-instance memory. All application instances should use the intended shared database so they can observe the same rate-limit records.

Never commit production credentials or place secrets in client-accessible environment variables.

## Testing and Validation

Run the existing automated checks before submitting changes:

```bash
pnpm test
pnpm lint
pnpm exec tsc --noEmit
pnpm build
```

Database schema and migration checks can be run with:

```bash
pnpm exec prisma validate
pnpm exec prisma migrate status
```

Manual HTTP requests can supplement automated tests when verifying runtime authentication behavior.

## Project Status

Clewix is in active development.

Current work focuses on establishing the application foundation, authentication, database integration, development tooling, and workflow.

Upcoming work will expand the project-management features and collaboration capabilities.

## Git Workflow

Clewix uses the following branch structure:

```text
main
 └── develop
      └── feature/*
```

Feature branches are merged into `develop` through pull requests. Releases are merged from `develop` into `main`.
