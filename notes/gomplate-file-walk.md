# Gomplate file.Walk Helper

## Overview
The `file.Walk` function in gomplate recursively traverses a directory tree and returns all files and directories found within it. It's similar to Go's `filepath.Walk` and provides a powerful way to process entire directory structures in templates.

## Syntax
```go
{{ file.Walk path }}
```

## Parameters
- **path** (string): The starting directory path for the traversal

## Return Value
Returns an array of strings containing the paths of all files and directories found during the walk. Paths are returned in lexical order for deterministic output.

## Characteristics
- Traverses directories recursively
- Returns results in lexical order
- Does not follow symbolic links
- Includes both files and directories in results
- Uses OS-specific path separators
- Available since gomplate v2.6.0

## Examples

### List All Files and Directories
```go
{{ range file.Walk "/path/to/directory" }}
  {{ . }}
{{ end }}
```

### Filter Only Files (Exclude Directories)
```go
{{ range file.Walk "/tmp/foo" }}
  {{ if not (file.IsDir .) }}
    {{ . }} is a file
  {{ end }}
{{ end }}
```

### Count Files in Directory Tree
```go
{{ $files := 0 }}
{{ range file.Walk "/project" }}
  {{ if not (file.IsDir .) }}
    {{ $files = add $files 1 }}
  {{ end }}
{{ end }}
Total files: {{ $files }}
```

### Find Specific File Types
```go
{{ range file.Walk "/src" }}
  {{ if and (not (file.IsDir .)) (hasSuffix . ".js") }}
    JavaScript file: {{ . }}
  {{ end }}
{{ end }}
```

### Generate File Manifest
```go
Files in project:
{{ range file.Walk "." }}
  {{ if not (file.IsDir .) }}
- {{ . }} ({{ (file.Stat .).Size }} bytes)
  {{ end }}
{{ end }}
```

### Process All Markdown Files
```go
{{ range file.Walk "/docs" }}
  {{ if hasSuffix . ".md" }}
    {{ $content := file.Read . }}
    Processing: {{ . }} ({{ len $content }} characters)
  {{ end }}
{{ end }}
```

## Practical Use Cases

1. **Documentation Generation**: Automatically generate index pages listing all documentation files
2. **Build Scripts**: Process all source files in a project
3. **File Auditing**: Create reports of file structures and sizes
4. **Template Processing**: Apply templates to all files matching certain criteria
5. **Migration Scripts**: Transform entire directory structures

## Performance Considerations
- The function returns all paths before iteration begins
- For very large directory trees, this may consume significant memory
- Results are sorted lexically, which adds overhead but ensures consistency

## Combining with Other file Functions
`file.Walk` works well with other gomplate file functions:
- `file.IsDir` - Check if path is a directory
- `file.Stat` - Get file information (size, mode, modification time)
- `file.Read` - Read file contents
- `file.Exists` - Verify file existence

## Example: Complete Directory Report
```go
{{ range file.Walk "/project" }}
  {{ $stat := file.Stat . }}
  {{ if file.IsDir . }}
    📁 {{ . }}/
  {{ else }}
    📄 {{ . }} ({{ $stat.Size }} bytes, modified: {{ $stat.ModTime }})
  {{ end }}
{{ end }}
```

This powerful helper makes it easy to perform bulk operations on file systems directly within gomplate templates, enabling sophisticated file processing workflows without external scripts.