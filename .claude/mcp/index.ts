import { tool, z } from "mcpez";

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

async function compress(outputFileName: string, filesToCompress: string[]) {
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

        return {
            success: true,
            outputPath,
            sizeInBytes,
            sizeInKB,
            sizeInMB,
        }
    } catch (error) {
        console.error("Error during compression:", error);
        return {
            success: false,
            error: (error as Error).message,
        }
    }
}

tool("compress", {
    description: "Compress a file or directory using tar and gzip",
    inputSchema: {
        outputFileName: z.string().describe("Relative path to the output file ending in .tar.gz"),
        filesToCompress: z.array(z.string()).describe("Relative paths to the files to compress"),
    },
}, async ({ outputFileName, filesToCompress }) => {

    const result = await compress(outputFileName, filesToCompress);

    if (result.success) {
        return {
            content: [
                {
                    type: "text",
                    text: `Compressed ${result.sizeInMB} MB to ${result.outputPath}`,
                }
            ]
        }
    } else {
        return {
            content: [
                {
                    type: "text",
                    text: `Error: ${result.error}`,
                }
            ]
        }
    }
});

