---
name: Windows → Linux node_modules fix
description: How to fix rollup/esbuild native binary errors when node_modules was built on Windows and running on Replit Linux.
---

## Rule
When Vite fails with `Cannot find module @rollup/rollup-linux-x64-gnu` or esbuild reports `@esbuild/win32-x64 present but linux needed`, the node_modules was built on a different platform.

**Why:** Replit runs on Linux but projects are often scaffolded on Windows/macOS. The lockfile lists all platform packages but pnpm only downloads the correct one for the *install* platform.

**How to apply:**
1. Run `pnpm add -D @rollup/rollup-linux-x64-gnu @esbuild/linux-x64` — this installs the Linux-specific optional binaries without touching the rest of node_modules.
2. Also make any `predev`/`prebuild` scripts that invoke `tsx` non-fatal (add `|| true`) since tsx uses its own esbuild copy that may also have a platform mismatch.
3. Do NOT delete node_modules and re-run `pnpm install` — pnpm respects the lockfile and skips build scripts by default; the targeted `pnpm add` approach is faster and safer.
