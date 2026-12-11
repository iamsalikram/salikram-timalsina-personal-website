# Salikram Timalsina — Personal Website

Personal website and portfolio of **Salikram Timalsina** (Writer, Creator & Explorer), built with React, TypeScript, Vite, and Tailwind CSS. Includes public content pages (Home, About, Articles, Videos, Gallery, Documents, Search, Contact, Legal) and an integrated browser-based CMS (`/admin`) backed by IndexedDB and `localStorage`.

## Tech Stack

- **Framework:** React 19 + TypeScript
- **Build Tool:** Vite 8
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Routing:** React Router v7
- **Animations & Icons:** Motion (`motion`) & Lucide React (`lucide-react`)

## Prerequisites

- **Node.js** 18+ (recommended LTS) and **npm** (or **Bun**, as a `bun.lock` lockfile is included)

## Getting Started

### 1. Install Dependencies

Using npm:

```bash
npm install
```

Or using Bun:

```bash
bun install
```

### 2. Environment Variables

If you need local environment variables, copy the example file and fill in your own values (never commit `.env` files or real credentials):

```bash
cp .env.example .env
```

`.env.example` contains placeholder keys only (`GEMINI_API_KEY` and `APP_URL`). The static frontend and local CMS run without requiring any external API keys.

### 3. Run in Development

Start the Vite development server on port `3000`:

```bash
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Type Check & Production Build

Run TypeScript type checking:

```bash
npm run lint
```

Create an optimized production bundle in `dist/`:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## Project Structure

```text
├── public/
│   └── images/          # Static website images & gallery assets
├── src/
│   ├── cms/             # Client-side CMS dashboard, editors, seed data & IndexedDB storage
│   ├── components/      # Reusable UI components (Header, Footer, Hero, Cards, etc.)
│   ├── data/            # Asset mappings and default site content
│   ├── hooks/           # Custom React hooks (theme management)
│   ├── layouts/         # Page layout wrappers
│   ├── pages/           # Public route pages (Home, About, Articles, Videos, Gallery, etc.)
│   ├── services/        # Client-side preview form & newsletter services
│   ├── types/           # Shared TypeScript interfaces
│   ├── App.tsx          # Route configuration
│   ├── index.css        # Global styles & Tailwind CSS entry
│   └── main.tsx         # Application entry point
├── .env.example         # Placeholder environment variable template
├── .gitignore           # Git ignore rules
├── index.html           # HTML entry point & font/SEO metadata
├── metadata.json        # App metadata
├── package.json         # Dependencies and npm scripts
├── tsconfig.json        # TypeScript configuration
└── vite.config.ts       # Vite configuration
```

## Notes

- **Local CMS Storage:** Edits made in `/admin` are persisted in the browser via IndexedDB and `localStorage`.
- **Static Hosting Ready:** Running `npm run build` outputs a standard static single-page application in `dist/`. Remember to configure your static host to rewrite unknown paths to `index.html` for client-side routing.
