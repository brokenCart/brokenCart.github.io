A lightweight, terminal-based coding assistant. You give it a task in plain English, and it uses an LLM (through [OpenRouter](https://openrouter.ai/)) to explore, read, write and run Python code inside a sandboxed working directory.

> This is an experimental project with basic guardrails. Don't point it at production workloads or untrusted codebases.

## How it works

The model is given a small set of tools through function calling: list files, read a file, write a file and run a Python script. On each turn it picks a tool, sees the result, and decides what to do next. The loop keeps going until the model has an answer or it hits the iteration limit (20 by default).

```bash
python main.py "Add a modulo operation to the calculator"
python main.py --verbose "Run the tests and fix any failures"
```

## Guardrails

- **Path sandboxing**: every file operation is checked against the working directory, so the agent can't read or write outside it.
- **Execution limits**: scripts run in a separate subprocess with a timeout (30 seconds by default), so a runaway script can't hang the agent.
- **Read limits**: files are cut off at 10,000 characters, so one huge file doesn't flood the model's context.
- **Verbose mode**: `--verbose` prints every tool call, its arguments and output, and token usage, which makes it easy to see what the agent is actually doing.

## Built with

- **Language:** Python 3.14
- **Model access:** the [OpenRouter](https://openrouter.ai/) API, through the OpenAI Python SDK
