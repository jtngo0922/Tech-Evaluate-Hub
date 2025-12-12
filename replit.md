# SPS Commerce Weekly Check-In & Tech Evaluation Tool

## Overview

An internal enterprise tool for SPS Commerce teams to submit weekly status updates and evaluate emerging technologies. The application enables employees to track accomplishments, goals, and blockers while also providing a structured way to evaluate AI, automation, and workflow tools. Built as a full-stack TypeScript application with React frontend and Express backend.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state and caching
- **Styling**: Tailwind CSS with CSS variables for theming (light/dark mode support)
- **Component Library**: shadcn/ui (Radix UI primitives with custom styling)
- **Form Handling**: React Hook Form with Zod validation
- **Build Tool**: Vite with custom plugins for Replit integration

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Pattern**: RESTful endpoints under `/api/*` prefix
- **Database ORM**: Drizzle ORM with PostgreSQL
- **Validation**: Zod schemas shared between frontend and backend via `drizzle-zod`

### Data Storage
- **Database**: PostgreSQL (connection via `DATABASE_URL` environment variable)
- **Schema Location**: `shared/schema.ts` contains all table definitions
- **Main Tables**:
  - `weekly_check_ins`: Employee weekly status reports (accomplishments, goals, blockers)
  - `tech_evaluations`: Technology evaluation submissions with ratings
  - `users`: User accounts (prepared for future auth implementation)

### Project Structure
```
├── client/src/          # React frontend application
│   ├── components/      # UI components (shadcn/ui + custom)
│   ├── pages/           # Route page components
│   ├── hooks/           # Custom React hooks
│   └── lib/             # Utilities and query client
├── server/              # Express backend
│   ├── routes.ts        # API endpoint definitions
│   ├── storage.ts       # Database access layer
│   └── db.ts            # Database connection
├── shared/              # Shared code between frontend/backend
│   └── schema.ts        # Drizzle schema + Zod validators
└── migrations/          # Database migrations (Drizzle Kit)
```

### Key Design Decisions
- **Monorepo Structure**: Client and server share types via `shared/` directory
- **Type Safety**: End-to-end TypeScript with Zod validation at API boundaries
- **Component Architecture**: shadcn/ui provides accessible, customizable primitives
- **Query Pattern**: React Query handles caching, refetching, and optimistic updates
- **CSS Strategy**: Tailwind with CSS variables enables consistent theming

## External Dependencies

### Database
- **PostgreSQL**: Primary data store, configured via `DATABASE_URL` environment variable
- **Drizzle Kit**: Database migrations with `npm run db:push`

### UI Framework
- **Radix UI**: Headless component primitives (dialogs, dropdowns, forms, etc.)
- **Tailwind CSS**: Utility-first styling with custom design tokens
- **Lucide React**: Icon library

### Data & Forms
- **TanStack React Query**: Server state management and caching
- **React Hook Form**: Form state management
- **Zod**: Schema validation (shared between client/server)
- **date-fns**: Date formatting and manipulation

### Build & Development
- **Vite**: Frontend bundler with HMR
- **esbuild**: Server bundling for production
- **tsx**: TypeScript execution for development