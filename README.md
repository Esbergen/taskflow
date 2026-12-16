# TaskFlow: modular frontend architecture

**Advanced Frontend, Assignment 1:** Design and Implementation of a Modular Frontend Application Architecture

**Author:** Yesbergen Bekzat, group CSE-2601M, Astana IT University, 2026

TaskFlow is a single-page application for **project management and analytics**. It is built with **React 19 + TypeScript**, uses a **feature-based architecture**, the **Container/Presenter** pattern, **Redux Toolkit** for global and asynchronous state, the **Context API** for UI preferences, and **dependency injection** of services into business logic. Data comes from a **mock REST API** (Mock Service Worker), so no backend is required to run it.

![Architecture diagram](docs/architecture.png)

## Tech stack

| Concern | Technology |
| --- | --- |
| UI | React 19, TypeScript (strict), Vite 8 |
| Routing | React Router 8 (data router, protected routes) |
| Global and async state | Redux Toolkit 2: `createSlice`, `createAsyncThunk`, `createEntityAdapter`, listener middleware |
| UI preferences | Context API (`SettingsProvider`) + `useLocalStorage` |
| Data visualization | Recharts |
| Mock REST API | Mock Service Worker 3 (intercepts real `fetch` calls in the browser) |
| Quality | `tsc` strict type checking, oxlint (architecture boundary rules, no import cycles), Vitest |

## Installation and running

Requirements: **Node.js 22.22 or newer** (LTS recommended) and npm.

```bash
npm install        # install dependencies
npm run dev        # start the dev server -> http://localhost:5173
```

Log in with the demo account (it is pre-filled): **demo@taskflow.dev / demo123**.

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Type check + production build into `dist/` |
| `npm run preview` | Serves the production build (mock API included) |
| `npm run typecheck` | TypeScript strict type check |
| `npm run lint` | oxlint: hooks rules, import cycles, layer boundaries |
| `npm run test` | Unit tests (Vitest) for reducers |
| `npm run check` | typecheck + lint + test |

### Connecting a real backend

The data-access layer only knows the REST contract (see [API contract](#api-contract)). To use a real server (for example Spring Boot), copy `.env.example` to `.env` and set:

```
VITE_USE_MOCKS=false
VITE_API_URL=http://localhost:8080/api
```

The UI and business logic stay the same. The backend has to allow CORS for the dev server origin.

## Functional modules (features)

| Feature | What the user can do | State tool |
| --- | --- | --- |
| `auth` | Log in and log out; the session is restored after a page reload; profile management (name, position); routes are protected by `RequireAuth` | Redux Toolkit |
| `dashboard` | Analytics: KPI cards, a tasks-by-status donut chart and a project-progress bar chart (data visualization) | Redux Toolkit |
| `projects` | Project list with debounced search, Kanban task board, create tasks, change task status (optimistic update with rollback) | Redux Toolkit |
| `notifications` | Notification center, unread badge in the header, mark one or all as read (optimistic) | Redux Toolkit |
| `settings` | Light/dark theme, a developer switch that simulates API errors to demonstrate error states | Context API |

## Architecture

### Layers and dependency rules

```
app/       composition root: providers, router, layout, store, DI container, cross-feature listeners
features/  independent vertical slices (auth, dashboard, projects, notifications, settings)
shared/    business-agnostic code: ui kit, custom hooks, http client, types, config
mocks/     mock REST API (Mock Service Worker); it plays the role of the backend
```

* Dependencies point one way only: **app → features → shared**.
* **Features never import each other.** Each feature exposes a public API (`index.ts`). Cross-feature reactions are wired in `src/app/store/listeners.ts` (mediator pattern).
* `oxlint` enforces these rules (`no-restricted-imports` per layer and `import/no-cycle`), so a violation fails `npm run lint`.

### Anatomy of a feature (separation of concerns)

```
features/projects/
├── api/          data access: REST calls only (ProjectsApi interface + factory)
├── model/        business logic and state: slices, async thunks, selectors, types
├── hooks/        facade hooks (useProjects, useProjectTasks): the only way UI reaches the store
├── components/   presentational components: props in, callbacks out, no Redux, no HTTP
├── pages/        containers (smart components) that are mounted by the router
└── index.ts      public API of the feature
```

### Project structure

```
src/
├── main.tsx                    bootstrap: starts the mock API, renders <App/>
├── app/
│   ├── App.tsx                 provider boundaries (Redux store, SettingsProvider, router)
│   ├── router.tsx              routes and the protected layout
│   ├── services.ts             DI container: HttpClient + feature API instances
│   ├── layout/AppLayout.tsx    sidebar, top bar, notification bell, theme toggle
│   ├── store/store.ts          configureStore, root reducer (reset on logout), extraArgument
│   ├── store/listeners.ts      cross-feature communication (listener middleware)
│   └── styles/global.css       design tokens (CSS variables) for light and dark themes
├── features/
│   ├── auth/                   api, model/authSlice, hooks/useAuth, guards/RequireAuth, components, pages
│   ├── dashboard/              api, model/dashboardSlice, hooks, components/StatCards + Charts, pages
│   ├── projects/               api, model/projectsSlice + tasksSlice (+ test), hooks, components, pages
│   ├── notifications/          api, model, hooks, components, containers/NotificationBellContainer, pages
│   └── settings/               model/SettingsContext + SettingsProvider + useSettings, components, pages
├── shared/
│   ├── api/                    HttpClient (fetch wrapper), ApiError, TokenStorage
│   ├── hooks/                  useDebounce, useLocalStorage
│   ├── model/                  RequestStatus, FetchOptions, typed useAppDispatch
│   ├── ui/                     AsyncView, Spinner, ErrorState, EmptyState, PageHeader, ProgressBar
│   ├── lib/                    formatDate, timeAgo, initials
│   └── config/                 env variables, localStorage keys
└── mocks/                      MSW worker, request handlers, in-memory database
```

### State management and asynchronous operations

* **Redux Toolkit** holds domain and server data: auth, projects, tasks, dashboard, notifications. Each request goes through `idle → loading → succeeded | failed`. Every `createAsyncThunk` dispatches `pending`, `fulfilled` and `rejected` actions, and **pure reducers** turn them into state (Immer keeps updates immutable).
* **Predictable updates and race conditions:**
  * every slice stores the `requestId` of the latest request and ignores stale responses;
  * requests are cancelled with `AbortController` when a page unmounts or the project changes;
  * `condition` prevents duplicate or parallel requests (a cache with forced reload).
* **Optimistic updates:** changing a task status or marking a notification as read updates the UI at once and **rolls back** if the server fails. Try it: Settings → *Simulate API errors*.
* **Communication between independent components:** when a task is created or moved in `projects`, the app-level listener invalidates the `dashboard` analytics and refetches `notifications`. The bell in the header updates even though neither feature knows about the other.
* **Dependency injection:** API clients are created once in `app/services.ts` and passed to every thunk through `thunk.extraArgument`. Features depend on interfaces (`ProjectsApi`, `TokenStorage`), not on `fetch`, so tests can inject fakes.
* **Context API** holds UI preferences (theme, developer flags). The provider value is memoized, so consumers re-render only when a setting really changes.

### API contract

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/auth/login` | `{email, password}` → `{token, user}` |
| GET | `/api/auth/me` | current user (Bearer token) |
| PATCH | `/api/users/me` | update `{name, position}` |
| GET | `/api/projects` | projects with computed `progress` |
| GET | `/api/projects/:id/tasks` | tasks of a project |
| POST | `/api/projects/:id/tasks` | create a task `{title, priority, assignee}` |
| PATCH | `/api/tasks/:id` | change `{status}` |
| GET | `/api/dashboard/stats` | aggregated analytics |
| GET | `/api/notifications` | notifications, newest first |
| PATCH | `/api/notifications/:id/read` | mark one as read |
| POST | `/api/notifications/read-all` | mark all as read |

## Demo scenario (for the defense)

1. Log in. The dashboard shows a loading state, then KPIs and two charts.
2. Open **Projects**, search (debounced), open a project. The task board shows loading and then success.
3. Move a task to **Done**. The board updates instantly (optimistic), the **bell counter grows** (notifications re-sync), and the dashboard numbers change on the next visit (stale analytics are refetched).
4. Settings → turn on **Simulate API errors** → open a project: an error state with **Retry** appears. Change a task status: the change is **rolled back** and a message is shown.
5. Reload the page: the session is restored. Log out: all feature state is reset.

## Screenshots

| Dashboard | Task board |
| --- | --- |
| ![Dashboard](docs/screenshots/dashboard.png) | ![Task board](docs/screenshots/task-board.png) |

## AI usage disclosure

Following the course policy on generative AI (Syllabus, section 9), I disclose that this work was made with assistance from the generative AI assistant Claude (Anthropic). The AI was used solely as a helper for brainstorming ideas, debugging, and code suggestions. I take full responsibility for the submitted work and for explaining it during the defense.
