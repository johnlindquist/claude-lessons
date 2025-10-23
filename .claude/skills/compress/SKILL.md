---
name: compress
description: Compress the resulting files of a user's request
allowed-tools: Write, Bash(bun run scripts/compress.ts:*)
---

## Requirements

- You must use the timestamp skill to create the timestamp.
- Use the compression script at `scripts/compress.ts` to compress files.
- The output filename must include the timestamp prefix: `<timestamp>-<output-name>.tar.gz`.
- Files are output to `compressions/<timestamp>-<output-name>.tar.gz`.

## Usage

```bash
bun run scripts/compress.ts <timestamp>-<output-name>.tar.gz <files-to-compress...>
```

## Example

```bash
bun run scripts/compress.ts 2025-10-23-14-30-45-my-project.tar.gz src/ package.json README.md
```

This creates: `compressions/2025-10-23-14-30-45-my-project.tar.gz`