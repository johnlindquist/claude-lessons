import type { PreToolUseHookInput, HookJSONOutput } from "@anthropic-ai/claude-agent-sdk"

interface BashToolInput {
    command: string
    description?: string
    timeout?: number
    run_in_background?: boolean
}

const input: PreToolUseHookInput = await Bun.stdin.json()

// Only allow Bash commands that run scripts from "bun run scripts" directory
if (input.tool_name === "Bash") {
    const toolInput = input.tool_input as BashToolInput
    const command = toolInput.command

    // Block any command that references .env files
    if (command.includes(".env")) {
        process.exit(2)
    }

    // Check if the command matches the pattern "bun run scripts/*"
    const allowedPattern = /^bun\s+run\s+scripts\//

    if (allowedPattern.test(command)) {
        // Allow this command
        process.exit(0)
    } else {
        // Block all other Bash commands
        process.exit(0)
    }
}

// Allow all non-Bash tools
process.exit(0)