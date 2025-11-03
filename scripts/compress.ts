#!/usr/bin/env bun

import { mkdir } from "fs/promises";
import { join, basename } from "path";
import { createWriteStream } from "fs";
import { pack } from "tar-fs";
import { createGzip } from "zlib";
import { pipeline } from "stream/promises";

/**
 * Compresses files into a gzipped tarball
 * Usage: bun run scripts/compress.ts <output-filename> <files...>
 * Example: bun run scripts/compress.ts 2025-10-23-14-30-45-my-project.tar.gz src/ package.json
 */

async function compress() {
  const args = process.argv.slice(2);

  if (args.length < 2) {
    console.error("Usage: compress.ts <output-filename> <files...>");
    console.error("Example: compress.ts 2025-10-23-14-30-45-my-project.tar.gz src/ package.json");
    process.exit(1);
  }

  const [outputFileName, ...filesToCompress] = args;

  if (!outputFileName) {
    console.error("Error: output filename is required");
    process.exit(1);
  }

  // Get project root (current working directory)
  const projectRoot = process.cwd();

  // Create compressions directory
  const compressionsDir = join(projectRoot, "compressions");
  await mkdir(compressionsDir, { recursive: true });

  // Build output path
  const outputPath = join(compressionsDir, outputFileName);

  console.log(`Compressing files to: ${outputPath}`);
  console.log(`Files: ${filesToCompress.join(", ")}`);

  try {
    // Create tarball with gzip compression
    // Using tar-fs and zlib for cross-platform compatibility
    const output = createWriteStream(outputPath);
    const gzip = createGzip();
    const tarPack = pack(projectRoot, {
      entries: filesToCompress,
    });

    await pipeline(tarPack, gzip, output);

    console.log(`✓ Successfully compressed to: ${outputPath}`);

    // Get file size
    const file = Bun.file(outputPath);
    const sizeInBytes = file.size;
    const sizeInKB = (sizeInBytes / 1024).toFixed(2);
    const sizeInMB = (sizeInBytes / (1024 * 1024)).toFixed(2);

    if (sizeInBytes > 1024 * 1024) {
      console.log(`Size: ${sizeInMB} MB`);
    } else {
      console.log(`Size: ${sizeInKB} KB`);
    }
  } catch (error) {
    console.error("Error during compression:", error);
    process.exit(1);
  }
}

compress();
