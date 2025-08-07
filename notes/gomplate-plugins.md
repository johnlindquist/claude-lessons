# Gomplate Plugins Guide

## Overview
Gomplate's plugin system allows you to extend templates with custom functions that execute external commands. This enables integration with any command-line tool, making gomplate templates incredibly flexible and powerful.

## Basic Concept
Plugins turn external executables into template functions:
- Define a plugin pointing to an executable
- Use it as a function in your template
- The plugin's stdout becomes the function's output

## Configuration Methods

### 1. Command Line (Simple)
```bash
gomplate --plugin name=/path/to/executable
```
**Limitations**: 
- Cannot specify default arguments
- Cannot configure pipe mode or timeout
- Only sets the executable path

**Example**:
```bash
gomplate --plugin echo=/bin/echo -i 'Result: {{ echo "Hello" "World" }}'
# Output: Result: Hello World
```

### 2. Configuration File (Full Control)
Create `.gomplate.yaml` for advanced configuration:

```yaml
plugins:
  plugin_name:
    cmd: /path/to/executable
    args: []          # Default arguments (optional)
    pipe: false       # Pipe mode (optional, default: false)
    timeout: 5s       # Timeout (optional, default: 5s)
```

## Plugin Configuration Options

### `cmd` (string, required)
Path to the executable:
```yaml
plugins:
  git:
    cmd: /usr/bin/git
```

### `args` (array, optional)
Default arguments always passed BEFORE template arguments:
```yaml
plugins:
  echo:
    cmd: /bin/echo
    args:
      - "prefix:"
      - "--"
```
Template: `{{ echo "hello" }}`  
Executes: `/bin/echo prefix: -- hello`

### `pipe` (boolean, optional)
Controls how the last argument is passed:
- `false` (default): All arguments passed via command line
- `true`: Last argument piped to stdin

**Pipe: false (default)**:
```yaml
plugins:
  myfunc:
    cmd: /bin/myfunc
    pipe: false
```
Template: `{{ myfunc "arg1" "arg2" }}`  
Executes: `/bin/myfunc arg1 arg2`

**Pipe: true**:
```yaml
plugins:
  tr:
    cmd: /usr/bin/tr
    pipe: true
```
Template: `{{ "hello" | tr "a-z" "A-Z" }}`  
Executes: `echo -n "hello" | /usr/bin/tr a-z A-Z`

### `timeout` (duration, optional)
Maximum execution time:
```yaml
plugins:
  slow_command:
    cmd: /usr/bin/slow
    timeout: 30s      # Default is 5s
```

## Global Plugin Settings

### Global Timeout
Set default timeout for all plugins:

**Via config file**:
```yaml
pluginTimeout: 10s
plugins:
  fast: /usr/bin/fast
  slow: /usr/bin/slow
```

**Via environment variable**:
```bash
export GOMPLATE_PLUGIN_TIMEOUT=10s
gomplate --plugin cmd=/usr/bin/cmd
```

**Precedence**: Individual timeout > Config file > Environment variable > Default (5s)

## Practical Examples

### Example 1: File Processing with Repomix
```yaml
# .gomplate.yaml
plugins:
  repomix:
    cmd: /usr/local/bin/repomix
    args:
      - "--format"
      - "xml"
      - "--include-tests"
      - "--output"
      - "-"
```

**Usage**:
```bash
gomplate -i 'Project analysis: {{ repomix "." }}'
```

### Example 2: API Calls with curl
```yaml
plugins:
  api:
    cmd: /usr/bin/curl
    args:
      - "--silent"
      - "--fail"
      - "--header"
      - "Accept: application/json"
    timeout: 15s
```

**Usage**:
```bash
gomplate -i '{{ api "https://api.github.com/user" | json }}'
```

### Example 3: Text Processing Pipeline
```yaml
plugins:
  uppercase:
    cmd: /usr/bin/tr
    args: ["a-z", "A-Z"]
    pipe: true
  
  wordcount:
    cmd: /usr/bin/wc
    args: ["-w"]
    pipe: true
```

**Usage**:
```bash
gomplate -i '{{ "hello world" | uppercase }}'
# Output: HELLO WORLD

gomplate -i '{{ file.Read "document.txt" | wordcount }}'
# Output: 42
```

### Example 4: Git Integration
```yaml
plugins:
  git_log:
    cmd: /usr/bin/git
    args:
      - "--no-pager"
      - "log"
      - "--oneline"
      - "--format=%h %s"
  
  git_status:
    cmd: /usr/bin/git
    args:
      - "status"
      - "--short"
```

**Usage**:
```bash
gomplate -i 'Recent commits: {{ git_log "-5" }}'
gomplate -i 'Changed files: {{ git_status }}'
```

### Example 5: JSON Processing with jq
```yaml
plugins:
  jq:
    cmd: /usr/local/bin/jq
    args: ["-r"]
    pipe: true
    timeout: 2s
```

**Usage**:
```bash
gomplate -i '{{ file.Read "data.json" | jq ".users[].name" }}'
```

## Execution Flow

1. **Template parsing**: Plugin function encountered
2. **Argument collection**: Template args combined with default args
3. **Command execution**: 
   - Normal mode: `cmd` + `args` + template arguments
   - Pipe mode: Last arg → stdin, others → command line
4. **Output capture**: Stdout returned as function result
5. **Error handling**: Stderr logged, non-zero exit causes error

## Dynamic Arguments Workaround

Since you can't pass runtime arguments from gomplate's command line to plugins, use these workarounds:

### Environment Variables
```bash
export PLUGIN_ARGS="--verbose --format=json"
gomplate --plugin wrapper=/usr/local/bin/wrapper
```

Wrapper script:
```bash
#!/bin/bash
actual_command $PLUGIN_ARGS "$@"
```

### Data Sources
```bash
gomplate -d config=config.json -i '{{ (ds "config").args | plugin }}'
```

### Multiple Plugin Configurations
```yaml
plugins:
  build:
    cmd: /usr/bin/make
  
  build_verbose:
    cmd: /usr/bin/make
    args: ["--verbose"]
  
  build_parallel:
    cmd: /usr/bin/make
    args: ["-j4"]
```

## Best Practices

1. **Use configuration files** for complex plugins with arguments
2. **Set appropriate timeouts** for long-running commands
3. **Use pipe mode** for text processing tools (tr, sed, awk, jq)
4. **Use normal mode** for commands expecting file paths or flags
5. **Handle errors** - plugins fail if command returns non-zero exit code
6. **Keep plugins simple** - complex logic belongs in scripts, not plugin configs
7. **Document your plugins** in comments within .gomplate.yaml

## Common Pitfalls

1. **Forgetting quotes**: Shell expansion doesn't occur, so quotes in args are literal
2. **Wrong pipe mode**: Using pipe:true when command expects arguments
3. **Path issues**: Always use absolute paths for cmd
4. **Timeout too short**: Network operations need longer timeouts
5. **Argument order**: Config args always come before template args

## Security Considerations

- Plugins execute with gomplate's permissions
- No shell expansion occurs (safer but less flexible)
- Validate and sanitize any user input passed to plugins
- Use absolute paths to prevent PATH manipulation
- Set appropriate timeouts to prevent hanging

## Limitations

- Cannot dynamically pass arguments from gomplate CLI to plugins
- No shell features (pipes, redirects, globbing) within plugin execution
- Plugin output is text only (binary output gets corrupted)
- No interactive commands (they'll hang or fail)
- No access to gomplate's internal state or variables

## Summary

Gomplate plugins provide a powerful way to extend templates with external commands. While the command-line configuration is limited, the configuration file approach offers full control over arguments, input/output behavior, and timeouts. Understanding when to use pipe mode versus argument mode is crucial for effective plugin usage.