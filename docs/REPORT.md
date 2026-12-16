---
title: "Design and Implementation of a Modular Frontend Application Architecture"
subtitle: "Advanced Frontend, Assignment 1: Technical Report"
author: "Yesbergen Bekzat, group CSE-2601M"
date: "Astana IT University, School of Software Engineering, 2026"
---

# 1. Introduction

The assignment asks for a frontend architecture for a web-based project management and analytics application. Its modules must be developed independently and depend on each other as little as possible. This report describes **TaskFlow**, a single-page application (SPA) built on the **React track** of the course. It covers how the requirements were analysed, the architecture and its patterns, state management and asynchronous data flow, and a critical evaluation that compares the approach with alternatives.

The source code, README, architecture diagram and project structure description are in the GitHub repository. The application runs with `npm install && npm run dev`. A mock REST API built with Mock Service Worker (MSW) is included, so no backend is required.

# 2. Requirements analysis

## 2.1 Functional requirements

| Module (feature) | Requirements implemented |
|---|---|
| Authentication and profile (`auth`) | Login with validation and error messages; session restored from a stored token after a reload; protected routes; logout clears all user data; profile editing (name, position). |
| Dashboard and analytics (`dashboard`) | KPI cards (projects, tasks, completed, in progress, overdue) aggregated by the API; refresh on demand; analytics are refetched automatically after task changes. |
| Data visualization (`dashboard/components`) | Donut chart of tasks by status and bar chart of project progress (Recharts). |
| Project and task management (`projects`) | Project list with progress and debounced search; Kanban board per project; create tasks; change task status; filter tasks. |
| Notifications and settings (`notifications`, `settings`) | Notification center with an unread badge in the header; mark one or all as read; light/dark theme; developer switch that simulates server errors. |

## 2.2 Non-functional requirements

* **Modularity and independent development.** A team can work on one feature without changing others. Features do not import each other.
* **Separation of concerns.** UI, business logic and data access live in different layers.
* **Predictable state.** Every state change is a pure function of `(state, action)`. Asynchronous flows have explicit loading, success and error states and are protected from race conditions.
* **Replaceable infrastructure.** The mock API can be replaced by a real backend (for example Spring Boot) by changing environment variables only.
* **Maintainability.** Strict TypeScript, lint rules that enforce the architecture, unit tests for reducers, and documentation.

# 3. Architecture

## 3.1 Overview

The application has three layers with a **one-way dependency rule: `app → features → shared`** (Figure 1).

![Figure 1. System architecture diagram](architecture.png)

* **`shared/`** holds business-agnostic building blocks: the UI kit (`AsyncView`, `Spinner`, `ErrorState`, `PageHeader`, `ProgressBar`), custom hooks (`useDebounce`, `useLocalStorage`), the HTTP client with a single error type (`ApiError`), token storage, common types (`RequestStatus`, `FetchOptions`) and configuration. It does not know any feature.
* **`features/`** contains five **vertical slices**: `auth`, `dashboard`, `projects`, `notifications` and `settings`. Each slice owns its UI, state and data access and exposes a **public API** through `index.ts`. Lint rules forbid one feature from importing another.
* **`app/`** is the **composition root**. It creates the store, injects the services, defines the routes and the layout, and wires **cross-feature reactions**. It is the only place that knows all features.

These rules are enforced, not just documented. `oxlint` checks `no-restricted-imports` per layer and `import/no-cycle`, so `npm run lint` fails if a layer boundary or a dependency cycle is violated. The store file also contains a compile-time contract: if a reducer expected by a feature is missing, the TypeScript build fails.

## 3.2 Feature anatomy and separation of concerns

Every feature follows the same internal structure. A developer who knows one feature can navigate all of them:

| Folder | Responsibility | May depend on |
|---|---|---|
| `api/` | **Data access**: REST calls only, described by an interface (e.g. `ProjectsApi`) and a factory that receives an `HttpClient`. | `shared/api`, feature types |
| `model/` | **Business logic and state**: slices, async thunks, selectors, domain types. | `api` interfaces, `shared` |
| `hooks/` | **Facade hooks** (`useProjects`, `useProjectTasks`, `useAuth`…): the only way the UI reaches the store. | `model` |
| `pages/`, `containers/` | **Containers (smart components)**: load data through hooks, handle commands, choose what to render. | `hooks`, `components`, `shared/ui` |
| `components/` | **Presentational components**: props in, callbacks out; no Redux, no HTTP. | `shared/ui`, types |

This is the **Container/Presenter pattern**. For example, `ProjectDetailsPage` (container) gets tasks, the async status and commands from `useProjectTasks`. It passes plain data and callbacks to `TaskBoard` and `NewTaskForm` (presenters). `TaskBoard` does not know where the data comes from, so it can be reused or tested in isolation. The header bell follows the same split: `NotificationBellContainer` reads the unread count, and `NotificationBell` only renders it.

## 3.3 Component responsibilities and relationships

| Component / module | Responsibility | Relationships |
|---|---|---|
| `App` | Provider boundaries: Redux `Provider` → `SettingsProvider` (Context) → `RouterProvider` | Root of the tree |
| `router` + `RequireAuth` | Routes; restores the session and redirects anonymous users to `/login` | Uses `auth` public API |
| `AppLayout` | Application shell: navigation, theme toggle, notification bell, user chip, logout | Composes widgets of `auth`, `settings`, `notifications` |
| `services.ts` | **DI container**: creates `HttpClient` and the feature APIs once | Injected into thunks via `extraArgument` |
| `store.ts` | Combines feature reducers; resets all slices on logout | Imports reducers through public APIs |
| `listeners.ts` | **Mediator**: reacts to `projects` events and triggers `dashboard` and `notifications` | The only cross-feature link |
| `shared/ui/AsyncView` | Renders loading, error (with Retry), empty and success states the same way everywhere | Used by every page |

# 4. State management and asynchronous operations

## 4.1 Choice of tools

Two mechanisms are used, each where it fits best:

* **Redux Toolkit** for **domain and server state** (auth session, projects, tasks, analytics, notifications). This data is shared across the app, changes often, comes from asynchronous requests, and benefits from DevTools time-travel debugging and middleware.
* **Context API** for **UI preferences** (theme, developer flags). They are client-only, change rarely and have no asynchronous lifecycle, so Redux would only add boilerplate. `SettingsProvider` memoizes its value with `useMemo`/`useCallback`, so consumers re-render only when a setting really changes. The preferences are persisted with the reusable `useLocalStorage` hook.

## 4.2 Asynchronous lifecycle

Each request is a `createAsyncThunk`. It dispatches `pending → fulfilled | rejected`, which reducers map to an explicit `RequestStatus` (`idle | loading | succeeded | failed`) and an error message. `AsyncView` turns this status into UI: a spinner on the first load, the data on success, an error with a **Retry** button on failure, and an empty state when there is nothing to show. During a background refresh the old data stays on screen (stale-while-revalidate).


## 4.3 Predictable updates and race conditions

* **Pure, immutable reducers.** All changes are made in reducers, with immutability handled by Immer. Domain collections are normalized with `createEntityAdapter`. Derived data such as unread notification ids or the tasks of one project comes from memoized selectors (`createSelector`).
* **Latest request wins.** Each slice stores the `requestId` of the latest request. A response from an older request is ignored, so a slow first response cannot overwrite newer data. A unit test covers this case.
* **Cancellation.** Hooks cancel their request (`promise.abort()`, which aborts the `fetch`) when a component unmounts or when the user switches to another project.
* **Deduplication and caching.** The `condition` option skips requests for data that is already loaded and refuses a second status change for a task that is still being updated.
* **Optimistic updates with rollback.** Changing a task status or marking notifications as read updates the UI immediately. If the server fails, the previous value is restored. A unit test covers this case too, and it can be shown live with *Settings → Simulate API errors*.

## 4.4 Communication between independent components

When a task is created or its status changes in the `projects` feature, two other features must react. The dashboard analytics become out of date, and the backend creates a notification that should appear in the header bell. Importing `dashboard` or `notifications` into `projects` would couple the features. Instead, the **listener middleware** in the app layer subscribes to `createTask.fulfilled` and `changeTaskStatus.fulfilled`. It then dispatches `dashboardInvalidated()` (the dashboard refetches on its next visit) and `fetchNotifications({ force: true })` (the bell counter updates). Inside the `projects` feature, `projectsSlice` also reacts to task actions and recalculates project progress, so the project list stays consistent without another request.

## 4.5 Dependency injection

Business logic must not depend on concrete infrastructure. `app/services.ts` creates one `HttpClient` (base URL from `VITE_API_URL`, bearer token from `TokenStorage`) and the feature API objects. The store passes them to every thunk as `thunk.extraArgument`. Each feature declares only the services it needs (for example `{ projectsApi: ProjectsApi }`), which is interface segregation. This is the React equivalent of constructor injection in Spring or hierarchical DI in Angular. It makes thunks testable with fake APIs and lets the mock API be replaced by a real backend without touching features.

# 5. Architectural evaluation

## 5.1 Patterns applied

| Pattern | Where | Benefit |
|---|---|---|
| Feature-based (vertical slice) architecture | `src/features/*` | Changes stay local; independent development; clear ownership |
| Layered architecture with dependency rule | `app → features → shared` | No cycles; low-level code stays reusable |
| Container/Presenter | pages/containers vs components | Testable, reusable UI; logic is not mixed with markup |
| Facade (custom hooks) | `useProjects`, `useAuth`… | Components do not depend on Redux details |
| Mediator / observer | listener middleware | Features communicate without knowing each other |
| Dependency injection, composition root | `services.ts`, `extraArgument` | Replaceable infrastructure, testability |
| Repository-like API modules | `features/*/api` | Data access is isolated behind interfaces |
| Optimistic UI with compensation | tasks, notifications | Fast perceived performance with correctness on failure |

## 5.2 Scalability and maintainability issues

1. **Boilerplate per request.** Each async resource repeats the `status / error / requestId` pattern. As the app grows, this logic should be generalized or moved to **RTK Query**, which provides caching, deduplication, invalidation by tags and polling.
2. **The listener file can grow into a "god" module.** If many cross-feature rules are added, `listeners.ts` should be split per business process and documented as an event catalogue.
3. **Bundle size.** All pages are currently in one bundle (Recharts is the largest dependency). Route-level code splitting with `React.lazy` and `Suspense` is the next step; it is the topic of Assignment 2.
4. **Global 401 handling.** An expired token is handled only when the session is restored. A production version should add an HTTP interceptor that dispatches `logout` on any 401 response.
5. **Shared types between client and server.** The API contract is duplicated in TypeScript types and mock handlers. With a real backend, types should be generated from an OpenAPI specification to avoid drift.
6. **Context granularity.** One settings context is fine for a few rarely changing values. Frequently changing values should get separate contexts (or a store) to avoid unnecessary re-renders.

## 5.3 Comparison with alternative architectures

**Angular (standalone components, core/shared layers, hierarchical DI, RxJS).** Angular provides DI, services and a CLI out of the box. A `TasksService` with `BehaviorSubject` or signals would replace the Redux slice, and component-level providers would give scoped instances. Its strengths are a strong convention for large teams and a DI container that resembles Spring. Its costs are more boilerplate and a steep learning curve for RxJS operators. In TaskFlow the same ideas are expressed in React: a composition root, injected services, feature boundaries and explicit async state. They are reached by convention and lint rules instead of a framework, with less code.

**Layered "by technical type" structure (`components/`, `reducers/`, `services/`).** This structure is simple for small apps. As features are added, every change touches many folders, ownership is unclear and accidental coupling grows. The feature-based structure keeps related code together and limits the impact of a change.

**Context API only (no Redux).** This works for small apps, but every context update re-renders all consumers. It also has no middleware, no DevTools time-travel, and no standard pattern for async lifecycles, cancellation or cross-feature reactions. For the frequently changing, shared server data in this app, Redux Toolkit is more predictable.

**Micro-frontends.** These give maximum team independence and separate deployments, but add runtime integration and operational complexity that one product team does not need. The feature boundaries chosen here can later become micro-frontends.

## 5.4 Justification of technology and design decisions

* **React + TypeScript + Vite:** the most widely used ecosystem with fast builds. Strict typing catches contract errors at compile time.
* **Redux Toolkit:** the course standard for complex global and async state; `createAsyncThunk` gives an explicit, testable lifecycle, and the listener middleware enables decoupled communication.
* **Context API for settings:** the simplest correct tool for rarely changing UI preferences.
* **MSW for the mock API:** the app makes real HTTP requests that the service worker intercepts. The data-access code is therefore production code, and the same handlers can be reused in integration tests (Assignment 5).
* **Lint-enforced boundaries:** they keep the architecture intact as the code base grows.

# 6. Conclusion

TaskFlow implements five independent features on a layered, feature-based architecture with Container/Presenter components, reusable hooks and dependency injection. Redux Toolkit makes asynchronous state explicit and predictable, the Context API covers UI preferences, and features communicate only through the app-level mediator. The identified limitations (request boilerplate, bundle size, global 401 handling) will be addressed with RTK Query, code splitting and interceptors.

# 7. AI usage disclosure

Following the course policy on generative AI (Syllabus, section 9), I disclose that this work was made with substantial help from the generative AI assistant Claude (Anthropic). The AI generated the initial source code, the documentation, the architecture diagram and the draft of this report. I take full responsibility for the submitted work and for explaining it during the oral defense.
