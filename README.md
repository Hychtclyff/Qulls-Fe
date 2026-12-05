# Qulls-Fe — Portfolio & Admin Command Center

![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Bun](https://img.shields.io/badge/Bun-Lockfile-000000?style=flat-square&logo=bun&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Standalone-2496ED?style=flat-square&logo=docker&logoColor=white)

Modern, multilingual web portfolio and integrated admin command center (`https://qulls.my.id`). Built with **Next.js 16 (App Router + Standalone Output)**, **React 19**, **Tailwind CSS v4**, **TanStack React Query v5**, and **Bun**, paired with an automated **CI/CD pipeline** featuring fast Bun builds, **GHCR** container publishing, SSH auto-deployment to VPS, and **Discord** deployment alerts.

---

## Key Highlights

- **Next.js 16 + React 19 Architecture** — Leverages App Router, Turbopack in development, and Docker-optimized `standalone` production output for minimal image size and fast cold starts.
- **Public Showcase + Admin Command Center** — Clean modular separation (`mods/home` and `mods/admin`) for managing portfolio content, projects, experiences, skills, finance, tasks, schedules, integrations, and visitor/error logs.
- **Internationalization & Theming** — Multi-language support via `next-intl` and seamless light/dark theme switching via `next-themes`.
- **Type-Safe Data & Forms** — Powered by `@tanstack/react-query`, `axios`, `react-hook-form`, and `zod` schema validation with accessible **Radix UI** primitives and **Motion** animations.
- **Bun-Powered CI/CD & Auto-Deploy** — Frozen-lockfile installs with Bun, automated typecheck/lint/Vitest/build gates, GHCR image publishing, zero-prompt SSH deployment, and Discord notifications.

---

## Architecture Overview

```mermaid
flowchart LR
    User["Visitor / Admin Browser"] -->|HTTPS| Nginx["Nginx Reverse Proxy<br/>(TLS Termination)"]
    Nginx -->|127.0.0.1:3000| FE["qulls-portfolio<br/>(Next.js 16 Standalone)"]
    FE -->|REST API / HTTPS| BE["Qulls-Be API<br/>(api.qulls.my.id)"]
```

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework & Runtime** | Next.js 16 (App Router, Standalone), React 19, TypeScript 5 |
| **Styling & UI** | Tailwind CSS v4, Radix UI, Lucide Icons, Motion, `tw-animate-css` |
| **State & Networking** | TanStack React Query v5, Axios |
| **Forms & Validation** | React Hook Form, `@hookform/resolvers`, Zod 4 |
| **i18n & UX** | `next-intl`, `next-themes`, `sonner`, `react-day-picker`, `date-fns` |
| **Package Manager** | Bun (`bun.lock`) |
| **Testing & Quality** | Vitest 3, Testing Library, jsdom, ESLint 9, Prettier + Tailwind plugin, Husky, Commitlint |
| **Container & CI/CD** | Docker, Docker Compose, GitHub Actions, GHCR, Discord Webhooks |

---

## Project Structure

```text
Qulls-Fe/
├── .github/workflows/
│   ├── ci-cd.yml           # Bun CI checks (typecheck, lint, Vitest, build) & GHCR push
│   └── deploy.yml          # Auto-deploy to VPS via SSH + Discord notification
├── app/                    # Next.js App Router pages, layouts, and routing
├── common/                 # Shared UI components and utilities
├── hooks/                  # Custom React hooks
├── lib/                    # API client, helpers, and configurations
├── messages/               # next-intl localization dictionaries
├── mods/
│   ├── admin/              # Admin dashboard modules
│   └── home/               # Public portfolio sections
├── tests/                  # Vitest + Testing Library unit/component tests
├── docker-compose.yml      # Production container definition (qulls-portfolio)
├── Dockerfile              # Multi-stage/standalone Next.js build using Bun
└── package.json
```

---

## Getting Started (Local Development)

### 1. Prerequisites

- **Bun** (recommended, matches CI and Docker) or **Node.js 22+**

### 2. Installation & Environment Setup

```bash
git clone https://github.com/Hychtclyff/Qulls-Fe.git
cd Qulls-Fe
bun install
cp .env.example .env
```

Configure `.env`:

| Variable | Description |
| :--- | :--- |
| `NEXT_PUBLIC_API_URL` | Base URL of the backend API (e.g. `https://api.qulls.my.id` or `http://localhost:4000`) |

### 3. Run Development Server

```bash
bun run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `bun run dev` | Start Next.js development server with Turbopack (`next dev --turbo`) |
| `bun run build` | Build production Next.js standalone bundle |
| `bun run start` | Start production Next.js server |
| `bun run lint` | Run ESLint |
| `bun run test` | Run Vitest + Testing Library test suite |
| `bun run commit` | Interactive Conventional Commits prompt (`commitizen`) |

---

## CI/CD & DevOps Pipeline

Every push and pull request is verified and deployed via **two GitHub Actions workflows**:

```mermaid
flowchart TD
    Push["git push / PR to main"] --> CI["ci-cd.yml: CI Job"]
    CI --> Bun["oven-sh/setup-bun@v2<br/>bun install --frozen-lockfile"]
    Bun --> Checks["tsc --noEmit → lint → Vitest → next build"]
    Checks -->|On push to main| GHCR["ci-cd.yml: Docker CD<br/>Buildx + GHA Cache → Push to GHCR"]

    PushMain["git push to main"] --> Deploy["deploy.yml: Auto Deploy Frontend"]
    Deploy --> SSH["SSH to VPS (appleboy/ssh-action)"]
    SSH --> VPS["git pull origin main<br/>docker compose up -d --build<br/>docker image prune -f"]
    VPS --> Discord["Notify Discord Webhook<br/>(Success / Failure Status)"]
```

### 1. Continuous Integration & Container Registry (`.github/workflows/ci-cd.yml`)

- **Concurrency Control**: Automatically cancels outdated runs on the same branch (`fe-ci-${{ github.ref }}`).
- **Bun Reproducibility**: Installs dependencies with `bun install --frozen-lockfile` to stay 100% consistent with `Dockerfile`.
- **Quality Gates**: Executes strict TypeScript checking (`bunx tsc --noEmit --incremental false`), ESLint, Vitest, and full Next.js production build.
- **GHCR Publishing**: On pushes to `main`/`master`, builds the Docker image with `NEXT_PUBLIC_API_URL` build-arg and pushes `latest` + commit SHA tags to `ghcr.io/<owner>/qulls-fe`.

### 2. Automated VPS Deployment (`.github/workflows/deploy.yml`)

- **Push-to-Deploy**: Connects via SSH to the VPS whenever code lands on `main`.
- **Zero-Clutter Rollout**: Pulls `main`, rebuilds `qulls-portfolio` via `docker compose up -d --build`, and prunes unused images (`docker image prune -f`).
- **Real-Time Observability**: Sends an instant deployment status message (`✅ Deploy Berhasil` or `❌ Deploy Gagal`) with repository name and commit SHA to Discord (`if: always()`).

### Required GitHub Secrets & Variables

Configure these in **GitHub Repository → Settings → Secrets and variables → Actions**:

| Type | Name | Description |
| :--- | :--- | :--- |
| **Secret** | `VPS_HOST` | Production VPS IP address or hostname |
| **Secret** | `VPS_USER` | SSH deployment user on the VPS |
| **Secret** | `VPS_SSH_KEY` | Private Ed25519 SSH deploy key authorized on the VPS |
| **Secret** | `DISCORD_WEBHOOK_URL` | Discord channel webhook URL for deployment notifications |
| **Variable** | `NEXT_PUBLIC_API_URL` | *(Optional)* Override API URL at build time (defaults to `https://api.qulls.my.id`) |

---

## Production Deployment (Docker Compose)

```bash
docker compose up -d --build
```

The `web` service (`qulls-portfolio`) binds to `127.0.0.1:3000:3000` behind Nginx HTTPS and includes a built-in container healthcheck.

---

## Code Quality & Git Hooks

- **Husky + `lint-staged`**: Automatically formats (`prettier --write` + `prettier-plugin-tailwindcss`) and lints (`eslint --fix`) staged files on commit.
- **Commitlint**: Enforces [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `chore:`, etc.) on every commit message.
