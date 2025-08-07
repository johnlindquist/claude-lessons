## Project Overview

**Name:** *claude-lessons* – a small TypeScript project built to run with the
Bun JavaScript runtime. The repo is a learning exercise that showcases how
to read JSON from standard input, validate it with **Zod**, and then print a
list of task names.

### Key components

| File | Purpose |
|------|---------|
| `index.ts` | Entry point. Reads JSON from `Bun.stdin`, validates the shape
  using `tasksSchema`, and logs the `name` of each task.
| `schemas/tasks.zod.ts` | Defines a strict Zod schema for a `Task` array.
| `tsconfig.json` | Configured for ESNext bundler‑friendly TypeScript.
| `package.json` | Minimal dependencies – only `@types/bun` for type safety and
  TypeScript as a peer.

### How to use

1. **Build** (if you want a bundled output):
   ```bash
   bun run build   # (not provided by default – you can add a Bun build
   script if needed)
   ```
2. **Run** directly with Bun:
   ```bash
   echo '[{"name":"Example","description":"Demo"}]' | bun index.ts
   ```
   The output will be:
   ```
   Example
   ```

The project intentionally limits dependencies to keep the learning
experience focused on **stdin handling**, **schema validation**, and the
Bun runtime ecosystem.

---

Feel free to extend this repo with richer task structures or CLI helpers
to further explore Bun and Zod integration.
