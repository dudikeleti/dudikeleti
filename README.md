# Dudi Keleti

I build tools that show what .NET code does while it runs, and what it was doing when it crashed. Lately that includes making coding agents useful for debugging: giving them runtime evidence, and checking what they claim against it.

## At Datadog

I own the .NET implementation of Datadog's debugger products: [Live Debugger](https://docs.datadoghq.com/tracing/live_debugger/), [Dynamic Instrumentation](https://docs.datadoghq.com/tracing/dynamic_instrumentation/), [Exception Replay](https://docs.datadoghq.com/tracing/error_tracking/exception_replay/), [Code Origin](https://docs.datadoghq.com/tracing/code_origin/) and the [Symbol Database](https://docs.datadoghq.com/tracing/trace_collection/dynamic_instrumentation/symdb/). They ship in [dd-trace-dotnet](https://github.com/DataDog/dd-trace-dotnet), Datadog's open-source .NET tracer. Live Debugger and Dynamic Instrumentation add probes to a running production service with no code change and no redeploy. The work spans the C++ CLR profiler that rewrites a method's IL, the [expression language](https://docs.datadoghq.com/tracing/trace_collection/dynamic_instrumentation/expression-language/) that evaluates probe conditions, and the snapshots the probes capture.

I also set the safety rules for debugger code that runs inside a customer's process, fix failures in the native profiler that the whole tracer depends on, and build tools for diagnosing the tracer itself. [Instrumentation Verification](https://github.com/DataDog/dd-trace-dotnet/pull/2829) is one: IL that the profiler rewrites exists only in memory, so it rebuilds the instrumented assembly on disk, where it can be verified and stepped through in a debugger.

<p><picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/probe-dark.svg">
  <img alt="A probe on line 4 of a running C# method, the method's IL rewritten with calls to the probe, and the snapshot it captures: the candidate Dudi Keleti, .NET diagnostics, Datadog, previously OzCode." src="assets/probe-light.svg" width="100%">
</picture></p>

Before Datadog I spent five years at OzCode, which made a debugger for .NET.

## Projects

**[DumpMiner](https://github.com/dudikeleti/DumpMiner)** tells you why a .NET process crashed, hung or ran out of memory, from its dump. Every claim it makes links to the threads, stacks and objects behind it.
- Deterministic rules with stable IDs detect problems such as deadlocks, sync over async, thread-pool starvation and memory leaks.
- The rules are tested against a labelled corpus of dumps generated on Windows, Linux and macOS.
- It comes as a desktop app, a CLI (`dotnet tool install -g dumpminer`) and an MCP server for AI agents.
- It started as a WPF UI over ClrMD. Version 2.0 is a rewrite, built with coding agents.

<p><a href="https://github.com/dudikeleti/DumpMiner"><img alt="DumpMiner on a deadlock dump: the verdict that threads 4 and 5 wait for each other's locks, the line of C# each thread waits in, and the graph of which thread waits for which lock, drawn as a red loop." src="assets/dumpminer-evidence.png" width="100%"></a></p>

**[Auto Debugger](https://github.com/dudikeleti/auto-debugger)** (prototype) is a .NET debugging agent built in 2023, before MCP and before coding agents such as Claude Code and the Codex CLI. A coordinating agent runs specialist agents that:
- read symbols and source,
- add logging probes to the running app,
- reproduce the bug over HTTP and read back the snapshots,
- propose a fix and commit it.

## Writing

[dudikeleti.dev](https://dudikeleti.dev) (formerly My Coding Place) covers the CLR, IL and the C# compiler from the inside. Some posts:

- [The CLR object header: Thin locks, sync blocks, and hash codes](https://dudikeleti.dev/blog/object-header-get-complicated/)
- [Value type methods: call, callvirt, constrained, and hidden boxing](https://dudikeleti.dev/blog/value-type-methods-call-callvirt-constrained-and-hidden-boxing/)
- [How to inspect a MethodSpec signature without code](https://dudikeleti.dev/blog/how-to-inspect-a-methodspec-signature-without-code/)
- [DumpMiner 2.0: rebuilt by AI agents, held to evidence](https://dudikeleti.dev/blog/dumpminer-2-0/)

## Recently

<!-- recently:start -->
- Released [DumpMiner 2.0.0](https://github.com/dudikeleti/DumpMiner/releases/tag/v2.0.0) · Dec 18
- Wrote [DumpMiner 2.0: rebuilt by AI agents, held to evidence](https://dudikeleti.dev/blog/dumpminer-2-0/) · Dec 18
- Merged [Capture values by their runtime type and don't run customer exception overrides](https://github.com/DataDog/dd-trace-dotnet/pull/9894) in dd-trace-dotnet · Dec 16
- Merged [Remove the unused adaptive cache](https://github.com/DataDog/dd-trace-dotnet/pull/9543) in dd-trace-dotnet · Dec 16
- Merged [Surface C# local functions in symbol database under their source name](https://github.com/DataDog/dd-trace-dotnet/pull/9518) in dd-trace-dotnet · Dec 16
<!-- recently:end -->

[Résumé](https://dudikeleti.dev/resume/) · [LinkedIn](https://www.linkedin.com/in/dudikeleti) · [Stack Overflow](https://stackoverflow.com/users/986184/dudi-keleti)
