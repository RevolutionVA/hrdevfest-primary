# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Hampton Roads DevFest is an Astro-based static website for a local developer conference. It showcases local speakers and highlights the tech community in the Hampton Roads area of Virginia.

## Key Technologies

- **Astro 7** - Static site generator (requires Node >= 22.12)
- **TypeScript** - Type checking enabled
- **Tailwind CSS** - Utility-first CSS framework
- **Package Manager**: Yarn (v1.22.22)

## Common Development Commands

```bash
# Install dependencies
yarn install

# Run development server (http://localhost:4321)
yarn dev

# Build for production - includes type checking
yarn build

# Preview production build
yarn preview

# Run Astro type checking
yarn astro check
```

## Project Structure

- `/src/pages/` - Astro page components (routes)
  - `index.astro` - Main landing page with conference info, speakers, sponsors
  - `[year]/index.astro` - One page for every past DevFest, drawn from `src/content/events/<year>/event.json`
  - `events/index.astro` - Past events index
- `/src/layouts/SiteLayout.astro` - Every page's shell: head and share tags, the site nav (`SiteNav`), footer (`SiteFooter`) and the sale-phase sync (`OfferSync`)
- `/src/lib/events.ts` - Counts, dates, schedule times and speaker lists worked out from event data (never typed by hand)
- `/src/assets/` - Images including logo and sponsor logos
- `/public/` - Static assets served directly
- `astro.config.mjs` - Astro configuration with Tailwind integration and redirects
- `tailwind.config.mjs` - Tailwind CSS configuration

## Important Implementation Details

- The site uses Astro's Image component for optimized image loading
- External integrations include:
  - Humanitix for ticket sales (popup checkout widget on ticket links; without JavaScript, the same link is the Humanitix tickets page)
  - Sessionize for speaker/session management
  - Google Maps embed for venue location
  - ActiveHosted form for newsletter signup
- Redirects are configured in `astro.config.mjs` (e.g., `/prospectus` redirects to the sponsorship PDF in `public/2026/`)
- Share images for past years without photos are generated with `yarn generate:year-og` (writes `public/og/<year>.png`)
- All speakers are local to Hampton Roads (key differentiator)

## Before Making Changes

- Always run `yarn build` after making changes to ensure TypeScript checks pass
- The main branch is typically used for pull requests
- Images should be imported and used with Astro's Image component for optimization