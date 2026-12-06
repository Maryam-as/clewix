# Clewix

Clewix is a web application built with Next.js, TypeScript, Prisma, and Better Auth.

## Tech Stack

- **Framework:** Next.js
- **Language:** TypeScript
- **Authentication:** Better Auth
- **Database ORM:** Prisma
- **Database:** PostgreSQL
- **Email delivery:** Resend
- **Package manager:** pnpm

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js
- pnpm
- PostgreSQL

You will also need the environment variables described below.

### Installation

Install the project dependencies:

```bash
pnpm install
```

Create a local `.env` file based on `.env.example` and configure the required values.

Ensure your PostgreSQL database is running and that `DATABASE_URL` points to the intended database.

Run database migrations:

```bash
pnpm prisma migrate dev
```

Start the development server:

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Environment Variables

Configure the environment variables required by the application in `.env`.

The `.env.example` file lists the available configuration variables.

| Variable                  | Description                                                     |
| ------------------------- | --------------------------------------------------------------- |
| `DATABASE_URL`            | PostgreSQL connection string.                                   |
| `BETTER_AUTH_SECRET`      | Secret used by Better Auth to protect authentication data.      |
| `BETTER_AUTH_URL`         | Base URL of the application.                                    |
| `GOOGLE_CLIENT_ID`        | Google OAuth client ID.                                         |
| `GOOGLE_CLIENT_SECRET`    | Google OAuth client secret.                                     |
| `GITHUB_CLIENT_ID`        | GitHub OAuth client ID.                                         |
| `GITHUB_CLIENT_SECRET`    | GitHub OAuth client secret.                                     |
| `MICROSOFT_CLIENT_ID`     | Microsoft OAuth client ID.                                      |
| `MICROSOFT_CLIENT_SECRET` | Microsoft OAuth client secret.                                  |
| `RESEND_API_KEY`          | API key used to send emails through Resend.                     |
| `RESEND_FROM_EMAIL`       | Sender address used for verification and password-reset emails. |

Keep API keys, authentication secrets, and database credentials private. Do not expose them through client-side environment variables or commit real credentials to source control.

## OAuth Providers

Clewix supports social authentication through Google, GitHub, and Microsoft using Better Auth 1.7.7.

Configure the following environment variables in `.env`:

- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `GITHUB_CLIENT_ID`
- `GITHUB_CLIENT_SECRET`
- `MICROSOFT_CLIENT_ID`
- `MICROSOFT_CLIENT_SECRET`

### OAuth Callback URLs

Register the following callback URLs in each provider's developer console.

| Provider  | Local development                                   | Production                                            |
| --------- | --------------------------------------------------- | ----------------------------------------------------- |
| Google    | `http://localhost:3000/api/auth/callback/google`    | `https://your-domain.com/api/auth/callback/google`    |
| GitHub    | `http://localhost:3000/api/auth/callback/github`    | `https://your-domain.com/api/auth/callback/github`    |
| Microsoft | `http://localhost:3000/api/auth/callback/microsoft` | `https://your-domain.com/api/auth/callback/microsoft` |

Replace `your-domain.com` with the actual application domain. The production callback URLs must use the same origin as the deployed BETTER_AUTH_URL and must match the redirect URIs registered with each OAuth provider.

### Provider Configuration

- **Google:** Create OAuth credentials for a Web application in Google Cloud Console and register the authorized redirect URIs.
- **GitHub:** Create a GitHub OAuth App and configure its authorization callback URL. Better Auth requests the `user:email` scope by default.
- **Microsoft:** Register an application in Microsoft Entra ID. Configure the Web redirect URI and select the supported account types to include both organizational directories and personal Microsoft accounts.

Microsoft is configured with `tenantId: "common"` to support personal and organizational Microsoft accounts.

Keep all OAuth client secrets private. Never commit real credentials to source control.

## Authentication

Clewix uses Better Auth for authentication.

### Email and Password

Email/password authentication supports:

- Email and password validation.
- Remember-me behavior.
- Email verification.
- User-friendly authentication error messages.
- Loading states that prevent duplicate form submissions.

Users must verify their email address before they can sign in using email and password.

Verification emails are requested during registration and when an unverified user attempts to sign in. The sign-in form provides feedback and allows an unverified user to request another verification email.

After successful verification, users can sign in with their email and password. Successful sign-in redirects users to `/home`.

### Email Verification Delivery

Email verification uses Resend to deliver verification emails.

Configure the following environment variables:

- `RESEND_API_KEY`
- `RESEND_FROM_EMAIL`

For local development, configure a valid Resend API key and sender address. Resend's default testing sender may be used where supported by your Resend account configuration.

A successful email-send request does not guarantee that the message reaches the recipient's inbox. Check Resend's delivery logs if an email is not received.

In production, configure `RESEND_FROM_EMAIL` with a sender address verified with Resend in the deployed environment. The application requires an explicit sender address in production.

Verification email delivery is scheduled asynchronously using Vercel's `waitUntil` utility. Delivery failures are handled server-side and logged without exposing raw provider errors or sensitive information to users.

Better Auth manages the verification flow and token validation.

Google, GitHub, and Microsoft authentication are configured separately from the email/password verification flow.

### Password Recovery

Users can request a password-reset link from `/forgot-password` and complete the process through `/reset-password`.

The password-recovery flow uses Better Auth and Resend to deliver password-reset emails.

The process includes:

- Email validation and normalization.
- Generic success responses that do not reveal whether an account exists.
- Password-reset links containing single-use tokens.
- Token expiration after one hour.
- New-password validation and confirmation.
- User-friendly handling of invalid, expired, and previously used tokens.
- Loading, success, and error states.

Password-reset emails use the same Resend configuration as email-verification emails:

- `RESEND_API_KEY`
- `RESEND_FROM_EMAIL`

Email delivery is scheduled asynchronously using Vercel's `waitUntil` utility. Delivery failures are handled server-side without exposing provider errors or sensitive information to users.

After a successful password reset, existing user sessions are revoked. Users must sign in again with their new password.

Better Auth manages password-reset token generation, validation, expiration, and single-use behavior.

## Rate Limiting

Clewix explicitly enables Better Auth rate limiting in all environments, including development, and stores rate-limit records in PostgreSQL using Prisma.

The configuration uses:

- `enabled: true` to enable rate limiting.
- `storage: "database"` to store rate-limit data in the database.
- `modelName: "rateLimit"` to use the Prisma rate-limit model.

Better Auth 1.7.7 applies endpoint-specific default rate limits:

- The email sign-in endpoint (`/sign-in/email`) allows **three requests within a ten-second window** by default.
- The verification-email endpoint (`/send-verification-email`) allows **three requests within a sixty-second window** by default.
- The password-reset request endpoint (`/request-password-reset`) allows **three requests within a sixty-second window** by default.

Requests exceeding the applicable limit receive HTTP `429 Too Many Requests`.

These are defaults for Better Auth 1.7.7. Review the installed Better Auth version and configuration when upgrading dependencies or changing rate-limit settings.

## Testing

Run the test suite:

```bash
pnpm test
```

Run lint:

```bash
pnpm lint
```

Run TypeScript type checking:

```bash
pnpm exec tsc --noEmit
```

Build the production application:

```bash
pnpm build
```

Check the diff for whitespace errors:

```bash
git diff --check
```

## Integration Tests

The PostgreSQL-backed integration tests are opt-in and are skipped by default when running `pnpm test`.

For local integration testing, use a dedicated PostgreSQL database named `clewix_test`. Never point integration tests at a production database.

### Local test database configuration

Create the `clewix_test` database in your local PostgreSQL instance. Then create a `.env.test` file in the project root. This file should remain local and must not be committed to source control.

Configure the following variables in `.env.test`, using your own local PostgreSQL credentials and a test-only Better Auth secret:

```dotenv
# PostgreSQL test database
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/clewix_test"

# Better Auth test configuration
BETTER_AUTH_SECRET="your-test-secret"
BETTER_AUTH_URL="http://localhost:3000"

# Prevent real authentication emails during tests
SKIP_AUTH_EMAILS=1

# Enable integration test suites
EMAIL_VERIFICATION_TEST=1
PASSWORD_RESET_TEST=1
AUTH_RATE_LIMIT_TEST=1
CHANGE_PASSWORD_TEST=1
```

Do not copy production credentials into `.env.test`. Keep database credentials and authentication secrets private.

Apply the existing Prisma migrations to the test database:

```bash
pnpm exec dotenv run -f .env.test -- prisma migrate deploy
```

Check the migration status:

```bash
pnpm exec dotenv run -f .env.test -- prisma migrate status
```

Run all PostgreSQL-backed integration tests:

```bash
pnpm test:integration
```

The `test:integration` script loads `.env.test` and runs every test file in `tests/integration`. The `SKIP_AUTH_EMAILS=1` setting prevents the tests from sending real authentication emails.

### Email Verification

The email-verification integration tests cover the verification lifecycle, including verification requirements, invalid or reused verification tokens, and sign-in after verification.

### Password Recovery

The password-recovery integration tests cover:

- Password-reset token generation.
- Successful password reset using a valid token.
- Authentication with the new password and rejection of the old password.
- Revocation of existing sessions after a successful reset.
- Rejection of invalid, expired, and previously used tokens.

### Rate Limiting

The PostgreSQL-backed rate-limit integration tests verify that:

- The email sign-in endpoint returns `401` for the first three rapid requests and `429` for the fourth.
- The verification-email endpoint does not return `429` for the first three rapid requests and returns `429` for the fourth.
- The password-reset request endpoint does not return `429` for the first three rapid requests and returns `429` for the fourth.

The verification-email test checks that the first three responses are not rate-limited; it does not require a particular success status. This accommodates responses that avoid revealing whether an email address belongs to an existing account.

The tests clear relevant rate-limit entries before running and clean them up afterward.

### Change Password

The change-password integration tests cover:

- Successful password changes, including authentication with the new password and rejection of the old password.
- Rejection of an incorrect current password while preserving the existing session and password.
- Revocation of other sessions after a successful password change, with a replacement session issued to the current client.

### Running an individual suite

To run a single integration-test file against the configured test database, use the dotenv wrapper. For example:

```bash
pnpm exec dotenv run -f .env.test -- vitest run tests/integration/change-password.test.ts
```

### Continuous Integration

GitHub Actions runs the integration tests against its own PostgreSQL 16 service database. The workflow applies Prisma migrations before running the tests and enables all integration-test suites through their environment flags.

CI uses its workflow-provided database configuration; it does not depend on the local `.env.test` file.

The workflow also requires the BETTER_AUTH_SECRET GitHub Actions repository secret to be configured.

## Manual Rate-Limit Checks

The `requests/auth-rate-limit.http` file contains requests for manually checking authentication rate limits.

Use the same client identity for consecutive requests when checking whether a limit is reached. The sign-in integration test uses an `x-forwarded-for` header to keep the request identity consistent across attempts.

The manual HTTP request file is not executed automatically by CI. The automated integration tests provide repeatable checks for the rate-limit behavior.

## Database

Prisma manages the database schema and migrations.

Create a migration during development when changing the schema:

```bash
pnpm prisma migrate dev
```

Generate the Prisma client when needed:

```bash
pnpm prisma generate
```

Review migration changes before applying them to a shared or production database.

For production deployment, apply existing migrations using the appropriate deployment workflow rather than running `prisma migrate dev`.

## Deployment

Before deploying:

1. Configure the required environment variables in the deployment environment.

2. Set the production PostgreSQL connection.

3. Configure a valid Resend API key and a sender address verified with Resend.

4. Ensure the deployed environment has the required database migrations.

5. Verify the production Better Auth URL and secret.

6. Run the relevant tests, lint, type checks, and production build.

Do not commit or expose real API keys, authentication secrets, or database credentials.

## Development Workflow

Before committing changes, run the relevant checks:

```bash
pnpm test
pnpm lint
pnpm exec tsc --noEmit
pnpm build
git diff --check
```

Review staged changes before committing:

```bash
git diff --cached
```

Feature branches are merged into `develop` through pull requests. Releases are merged from `develop` into `main`.

Use focused commits that clearly describe the changes being introduced.
