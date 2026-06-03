---
name: Vitest mock hoisting pattern
description: Correct pattern for vi.mock in this ESM/Vitest codebase; avoids the three most common failures.
---

## Rule 1: vi.hoisted() for mock variables
Variables referenced inside a `vi.mock()` factory must be created with `vi.hoisted()`:

```ts
const { mockFn } = vi.hoisted(() => {
  const mockFn = vi.fn();
  return { mockFn };
});
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: vi.fn(() => ({ insert: mockFn })) }
}));
```

**Why:** vi.mock() is hoisted to the top of the file before any variable declarations, so plain `const mockFn = vi.fn()` is undefined when the factory runs.

## Rule 2: await import() not require()
`require("@/integrations/supabase/client")` does NOT resolve `@/` path aliases in Vitest ESM mode. Always use:
```ts
const { supabase } = await import("@/integrations/supabase/client");
```

## Rule 3: mock.lastCall not mock.calls[0]
When a mock function is shared across multiple test cases (e.g. mockFunctionsInvoke in termsAcceptance tests), use `mock.lastCall` to get the most recent invocation:
```ts
const body = mockFunctionsInvoke.mock.lastCall![1].body;
```
`mock.calls[0]` refers to the FIRST call ever made, which may be from an earlier test in the same file.
