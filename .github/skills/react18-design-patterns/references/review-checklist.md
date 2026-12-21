# React 18 review checklist

Use during self-review or code review. Report findings by severity with `file:line`, impact, and
fix. Do not edit during a review unless asked.

**Severity:** Blocker (crash/data loss/security/broken build) · High (likely bug, core a11y
failure, near-term maintenance/perf issue) · Medium (local maintainability, missing state,
avoidable complexity) · Low/nit (consistency, naming, polish).

## Architecture and state

- [ ] One owner per state; state lives as close as possible to its consumers.
- [ ] Derived values computed in render; not stored in state or synced with effects.
- [ ] Shareable UI state (filters, tabs, pagination, selected id) in URL where useful.
- [ ] Server data uses a cache/loader or separated fetching layer, not scattered fetch effects.
- [ ] Reducers/selectors pure; IDs, storage, network, logging outside them.
- [ ] Immutable updates at every changed level; provider values memoized; guarded consumer hook.

## Types and component APIs

- [ ] Domain types, props, and actions explicit; no unexplained `any` or hiding null paths.
- [ ] Finite states use unions; impossible combinations hard to represent; external data validated.
- [ ] Components small and single-purpose; business logic kept out of presentational components.
- [ ] `children`/slots preferred over one-off layout props; custom hooks for reusable logic.
- [ ] No unknown props spread onto DOM elements; HOCs only for cross-cutting or legacy concerns.
- [ ] No class components for new UI (ErrorBoundary excepted).
- [ ] `tsc --noEmit` passes.

## Hooks and effects

- [ ] Hooks called only at top level and from React functions/custom hooks.
- [ ] Effects only sync with external systems; no state-from-props effects.
- [ ] Every subscription/timer/listener/fetch has cleanup; async effects handle races and errors.
- [ ] Dependencies complete; no disabled lint rules hiding stale closures.
- [ ] Functional updates used when next state depends on previous state.
- [ ] `memo`/`useMemo`/`useCallback` have a measured or clearly expensive purpose and stable props.
- [ ] Refs used for DOM/mutable non-rendering values, not as hidden state.

## React 18 and routing

- [ ] `createRoot` entry; `hydrateRoot` for SSR with matching markup; StrictMode effects survive
      double mount/unmount.
- [ ] `useTransition` wraps only non-urgent setState; controlled inputs are never wrapped.
- [ ] `useDeferredValue` used for expensive renders, not as a network debounce.
- [ ] Lazy routes/features inside Suspense with a lightweight fallback and ErrorBoundary above.
- [ ] `useId` for accessibility ids, never list keys; no `flushSync`/`useInsertionEffect` without a
      library-level reason.
- [ ] Layout routes via `Outlet`; `Link`/`NavLink` for navigation; params validated; catch-all 404.
- [ ] Large routes lazy-loaded; loaders/actions used where supported; scroll/focus after nav is sane.

## Accessibility and UX

- [ ] Semantic HTML; buttons vs links used correctly; inputs have programmatic labels; errors
      associated via `aria-describedby` and announced.
- [ ] Dialogs/panels handle Escape, backdrop, focus trap, initial focus, focus restoration, scroll
      lock; keyboard flow works; focus visible.
- [ ] Loading, empty, error, and disabled states exist; status changes not conveyed by color alone.
- [ ] Decorative visuals hidden from assistive tech; images have alt; reduced motion respected.
- [ ] Buttons inside forms declare `type`.

## Styling, performance, testing

- [ ] One consistent styling system; scoped styles; tokens centralized; contrast passes; layout
      works around 390px and desktop with no horizontal scroll.
- [ ] Interactive states styled (hover/focus/active/disabled).
- [ ] Stable unique list keys; no indexes for mutable lists.
- [ ] Production build tested; large routes/features split; no premature memoization; bundle
      imports tree-shakeable.
- [ ] Pure logic unit-tested including boundaries.
- [ ] Component tests use roles/labels/text + user-event and cover happy path, validation/errors,
      empty state, and an edge case; no implementation-detail or snapshot-only assertions.
- [ ] Tests clean up timers/listeners/localStorage.
- [ ] Typecheck, lint, tests, and build pass (or report which could not run).
- [ ] UI changes exercised in a browser with keyboard and narrow viewport.

## Security and robustness

- [ ] No `dangerouslySetInnerHTML` with untrusted content; external `_blank` links use
      `rel="noreferrer"`.
- [ ] Auth/session storage matches a deliberate threat model; errors/logs do not leak secrets.
- [ ] Irreversible actions have confirmation or undo.

## Output template

```text
1. [High] src/pages/LibraryPage.tsx:42 — Filtered books stored in state and synced by effect.
   Fix: derive with useMemo from books + filters during render.
2. [Medium] src/components/SidePanel.tsx:18 — Escape listener has no cleanup.
   Fix: return () => document.removeEventListener('keydown', onKeyDown).

Checks: typecheck pass · tests pass (19) · build pass · browser smoke not run (no UI change)
```
