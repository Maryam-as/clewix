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

### Planned

- PostgreSQL
- Prisma
- Better Auth

## Getting Started

### Prerequisites

- Node.js
- pnpm

### Installation

Clone the repository and install dependencies:

```bash
pnpm install
```

Start the development server:

```bash
pnpm dev
```

Open http://localhost:3000 in your browser.

### Available Scripts

```bash
pnpm dev
pnpm lint
pnpm build
pnpm start
```

## Environment Variables

Environment variables will be documented in `.env.example` as they are introduced.

Do not commit local `.env` files or secrets to the repository.

## Project Status

Clewix is currently in the foundation phase.

The current work focuses on establishing the Next.js application, development tooling, project structure, and development workflow.

Upcoming work will include authentication, the database layer, and core project-management functionality.

## Git Workflow

Clewix uses the following branch structure:

```text
main
  └── develop
        └── feature/*
```

Feature branches are merged into `develop` through pull requests. Releases are merged from `develop` into `main`.
