---
name: react18-design-patterns
description: >-
  Build, refactor, and review React 18 + TypeScript apps using patterns from "React 18 Design Patterns and Best Practices" (4th ed.): typed domains, composition, hooks discipline, pure reducers + Context, React Router, transitions/deferred values/Suspense, performance, accessibility, and Vitest + RTL. Use when scaffolding, adding or changing components/hooks/routes/stores, or reviewing React code.
metadata:
  source: "React 18 Design Patterns and Best Practices, Fourth Edition (Carlos Santana Roldán)"
  focus: "React 18 + TypeScript application patterns"
---

# React 18 Design Patterns

Default engineering standard for React 18 + TypeScript work. **Priority:** user request → project
conventions/stack → this skill. Do not rewrite a working project merely to match this skill.

Load references only when needed:

- `references/recipes.md` — copy-ready TypeScript templates.
- `references/review-checklist.md` — audit checklist and review output format.

## Rules

1. **Declarative.** UI = `f(props, state)`. Derive values during render; never mirror props or
   derived data into state or sync them in effects.
2. **Typed domain.** Type props, entities, and actions. Use literal/discriminated unions; no `any`;
   validate API, storage, and URL input.
3. **Composition first.** props → `children`/slots → custom hook → compound components → render
   props → HOC only for cross-cutting concerns or legacy. Data flows down via props and up via
   callbacks. Start with one component; split container/presentational only when logic and markup
   tangle. Keep components small and single-purpose; keep business logic out of presentational
   components.
4. **State ownership.** local → lifted → URL → Context → server cache. One owner per state, no
   duplication. Context is for client state, not server data.
5. **Pure transitions.** Reducers and selectors are pure and immutable. IDs, storage, network, and
   logging live in providers, handlers, or services.
6. **Effects sync with the outside world only.** Fetch, subscriptions, timers, DOM; complete
   dependencies and cleanup (abort, unsubscribe, remove listener). No derived-state effects. Refs
   hold mutable non-rendering values, not hidden state.
7. **Hook hygiene.** Top level only; custom hooks for reuse; functional updates when next state
   depends on previous state.
8. **React 18 by symptom.** `createRoot` + `StrictMode` are defaults; updates batch automatically,
   so avoid manual sync flushes. `useDeferredValue` for a slow render driven by fast input (not a
   network debounce); `useTransition` for slow non-urgent `setState` (never wrap controlled input
   updates); `lazy` + `Suspense` with an `ErrorBoundary` at route/feature boundaries; `useId` for
   accessibility ids (not list keys). Fix StrictMode cleanup issues instead of disabling it.
9. **Routing.** Layout routes + `Outlet`; route params; catch-all 404; lazy route modules;
   loaders/actions where supported; URL for shareable filters, tabs, and pagination.
10. **Performance.** Stable IDs as keys (never indexes in mutable lists); immutable updates; split
    routes/features; measure before memoizing; keep render boundaries small.
11. **Accessibility, forms, and states.** Semantic HTML, labels, keyboard/focus management, visible
    focus, reduced motion; explicit loading, empty, error, and disabled states. Use controlled inputs
    with validation; use refs/`forwardRef` for focus and DOM integration; dialogs trap and restore
    focus.
12. **Scoped styling.** Use one project styling system (CSS Modules, CSS-in-JS, or Tailwind); keep
    styles local, tokens centralized, and avoid global leaks.
13. **Test behavior.** Unit-test pure logic (reducers, selectors, validators); test components with
    RTL role/label/text queries + user-event. Cover happy path, validation, empty/error states, and
    boundaries; avoid implementation-detail or snapshot-only tests.

## Workflow

1. **Inspect:** `package.json`, React version, router, build/styling/state/test conventions, nearby code.
2. **Model:** list each piece of state and its owner; separate derived from stored; define domain
   types and actions.
3. **Build outside-in:** pure logic/selectors → hook/provider → presentational components →
   containers/pages → routes/styles.
4. **Apply React 18 only for a named symptom** (rule 8).
5. **Verify:** typecheck, lint, test, build; exercise UI in a browser (main flow, keyboard/focus,
   narrow viewport). Report checks and limitations.

## Quick decisions

| Situation | Choice |
| --- | --- |
| One component's UI state | `useState` / `useReducer` locally |
| Shared by a small subtree | Lift to nearest common parent |
| Shareable / refresh-safe UI state | URL params |
| App-wide low/moderate-frequency client state | Context + guarded `useX` hook |
| Complex global client state | `useReducer` + Context, or Redux Toolkit/Zustand when justified |
| Remote data | Server-cache library (SWR/React Query/RTK Query) or router loader |
| Form values | Local state or a form library for large forms |
| High-frequency external value | `useSyncExternalStore` or focused custom hook |

**App-level defaults:** server data via a cache/loader; shareable filters/tabs in the URL; SSR only
for SEO/first paint, using a framework and matching `hydrateRoot` markup; type API/GraphQL contracts
and validate auth server-side; extract monorepo packages only when duplication is real; script
typecheck/lint/test/build in CI.

**Book caveats:** `useId` is stable across renders (not new every render); `useTransition` takes no
timeout option; `Suspense` only suspends for Suspense-compatible sources; StrictMode double effects
are intentional.

## Reject

- Mirrored/derived state; state initialized from props without deriving it or resetting with `key`.
- Array indexes as keys in reorderable lists; unknown props spread onto DOM elements.
- State mutation; missing effect cleanup/abort; dishonest dependency arrays.
- Blanket `memo`/`useMemo`/`useCallback`; ad-hoc fetch effects without cache, cancel, and error handling.
- Context used as a global store for fast-changing or server data.
- Class components for new UI (ErrorBoundary excepted).
- Copying book examples that conflict with current React docs.

## Finish gate

Run the project equivalents of typecheck, lint, test, and build, then exercise UI changes in a
browser. In the final answer, state changes, patterns used and why, checks that passed, and
limitations; if a check cannot run, say so.

For reviews, read `references/review-checklist.md`, report findings by severity with file references
and concrete fixes, and do not make unrelated edits.
