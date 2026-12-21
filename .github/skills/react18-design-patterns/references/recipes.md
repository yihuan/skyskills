# Recipes

Adapt names and styling to the project. For real remote data prefer a server-cache library or
router loader over the effect example.

## 1. Typed domain, pure reducer, provider hook

```ts
export type BookStatus = 'queued' | 'reading' | 'finished';

export interface Book {
  id: string;
  title: string;
  status: BookStatus;
  pagesRead: number;
}

export type BookDraft = Omit<Book, 'id'>;
export interface LibraryState { books: Book[]; }

export type LibraryAction =
  | { type: 'book/added'; payload: Book }
  | { type: 'book/updated'; payload: { id: string; changes: Partial<Omit<Book, 'id'>> } }
  | { type: 'book/removed'; payload: { id: string } };

export function libraryReducer(state: LibraryState, action: LibraryAction): LibraryState {
  switch (action.type) {
    case 'book/added':
      return { ...state, books: [action.payload, ...state.books] };
    case 'book/updated':
      return {
        ...state,
        books: state.books.map((book) =>
          book.id === action.payload.id ? { ...book, ...action.payload.changes } : book,
        ),
      };
    case 'book/removed':
      return { ...state, books: state.books.filter((book) => book.id !== action.payload.id) };
    default:
      return assertNever(action);
  }
}

function assertNever(value: never): never {
  throw new Error(`Unhandled action: ${JSON.stringify(value)}`);
}
```

```tsx
interface LibraryValue {
  books: Book[];
  addBook: (draft: BookDraft) => Book;
}

const LibraryContext = createContext<LibraryValue | undefined>(undefined);

export function LibraryProvider({ children }: PropsWithChildren) {
  const [state, dispatch] = useReducer(libraryReducer, { books: [] });

  useEffect(() => {
    try {
      localStorage.setItem('library:v1', JSON.stringify(state.books));
    } catch {
      // Keep working in memory when storage is unavailable.
    }
  }, [state.books]);

  const addBook = useCallback((draft: BookDraft) => {
    const book: Book = { ...draft, id: crypto.randomUUID() };
    dispatch({ type: 'book/added', payload: book });
    return book;
  }, []);

  const value = useMemo(
    () => ({ books: state.books, addBook }),
    [state.books, addBook],
  );

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}

export function useLibrary() {
  const value = useContext(LibraryContext);
  if (!value) throw new Error('useLibrary must be used inside <LibraryProvider>.');
  return value;
}
```

## 2. Async effect with cleanup

```tsx
function useBooks(query: string) {
  const [state, setState] = useState<{ loading: boolean; books: Book[]; error?: string }>({
    loading: false,
    books: [],
  });

  useEffect(() => {
    if (!query.trim()) {
      setState({ loading: false, books: [] });
      return;
    }

    const controller = new AbortController();
    setState({ loading: true, books: [] });

    fetch(`/api/books?q=${encodeURIComponent(query)}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`Request failed (${response.status})`);
        return response.json() as Promise<Book[]>;
      })
      .then((books) => setState({ loading: false, books }))
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        setState({
          loading: false,
          books: [],
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      });

    return () => controller.abort();
  }, [query]);

  return state;
}
```

## 3. Deferred search + transition filter

```tsx
const [query, setQuery] = useState('');
const deferredQuery = useDeferredValue(query);
const [status, setStatus] = useState<BookStatus | 'all'>('all');
const [isPending, startTransition] = useTransition();

const visible = useMemo(() => {
  const needle = deferredQuery.trim().toLowerCase();
  return books.filter(
    (book) =>
      (status === 'all' || book.status === status) &&
      (needle === '' || book.title.toLowerCase().includes(needle)),
  );
}, [books, status, deferredQuery]);

<label htmlFor="search">Search</label>
<input id="search" value={query} onChange={(event) => setQuery(event.target.value)} />
<button
  type="button"
  aria-pressed={status === 'reading'}
  onClick={() => startTransition(() => setStatus('reading'))}
>
  Reading
</button>
<p role="status">{isPending ? 'Updating…' : ''}</p>
```

`useDeferredValue` handles the fast-input/expensive-render case; never wrap the input's `setQuery`
in a transition. It is not a network debounce.

## 4. Lazy routes + boundaries

```tsx
const BookDetailPage = lazy(() => import('./pages/BookDetailPage'));

<Route element={<AppLayout />}>
  <Route index element={<LibraryPage />} />
  <Route path="books/:bookId" element={<BookDetailPage />} />
  <Route path="*" element={<NotFoundPage />} />
</Route>;

// AppLayout renders: <Suspense fallback={<RouteFallback />}><Outlet /></Suspense>
// main.tsx wraps <App /> in <StrictMode><ErrorBoundary><Providers><BrowserRouter>...
```

An ErrorBoundary is a class component; keep fallbacks lightweight and provide a retry/reload path.

```tsx
class ErrorBoundary extends Component<PropsWithChildren, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Unexpected UI error', error, info);
  }

  render() {
    return this.state.hasError ? (
      <p role="alert">Something went wrong. Reload to try again.</p>
    ) : (
      this.props.children
    );
  }
}
```

## 5. Accessible field with `useId` + `forwardRef`

```tsx
interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export const Field = forwardRef<HTMLInputElement, FieldProps>(function Field(
  { label, error, id, 'aria-describedby': describedBy, ...rest },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? `field-${generatedId.replace(/:/g, '')}`;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedByIds = [describedBy, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="field">
      <label htmlFor={inputId}>{label}</label>
      <input
        {...rest}
        ref={ref}
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedByIds}
      />
      {error && <p id={errorId} role="alert">{error}</p>}
    </div>
  );
});
```

For dialogs: handle Escape, backdrop click, focus trap, initial focus, focus restoration, and body
scroll locking.

## 6. Testing pattern

```tsx
// Pure logic (`state` built with a makeBook fixture)
const next = libraryReducer(state, { type: 'book/removed', payload: { id: 'a' } });
expect(next.books.map((book) => book.id)).toEqual(['b']);
expect(state.books).toHaveLength(2);

// User-visible behavior
it('adds a book', async () => {
  const user = userEvent.setup();
  render(
    <LibraryProvider>
      <MemoryRouter><App /></MemoryRouter>
    </LibraryProvider>,
  );

  await user.click(screen.getByRole('button', { name: 'Add a book' }));
  await user.type(screen.getByLabelText('Title'), 'Dune');
  await user.click(screen.getByRole('button', { name: 'Add to shelf' }));

  expect(screen.getByText('Dune')).toBeInTheDocument();
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});
```

Prefer `getByRole` → `getByLabelText` → `getByText` → test ids only as a last resort.
