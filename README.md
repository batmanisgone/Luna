# LUNA

LUNA is a browser-first AI workspace. The static site is hosted on GitHub Pages; language-model inference runs locally in each visitor's browser through WebGPU and WebLLM.

## Start LUNA

1. Open the GitHub Pages site in a current WebGPU-capable browser (Chrome or Edge recommended).
2. Choose a model and select **Load local AI**.
3. Wait for the runtime and model download to finish. The browser may cache model files for later visits.
4. Send a message. Responses stream into the chat as the model generates them.

The first model download can be large. Choose the smaller model on devices with limited GPU memory. Actual requirements vary by browser, driver, GPU and available memory.

## Local models

- Qwen2.5-Coder 1.5B (default).
- Qwen2.5-Coder 0.5B (smaller-device option).
- Qwen2.5-Coder 3B (stronger-device option).

Model size labels in the interface are estimates, not guaranteed memory requirements. A device without a compatible WebGPU adapter cannot run local inference in this version.

## What works in this version

- Local chat inference with streamed text output and model-loading progress.
- Optional SmolLM2 360M lightweight chat model (roughly 200–230 MB model download in the documented WebLLM configuration; actual memory use is higher).
- Browser-local conversation history.
- Browser-local IndexedDB lessons that users explicitly save or teach.
- Optional project context from the Workspace, with common secret-like files excluded.
- Multi-file project editing, import/export, checkpoints and rollback.
- HTML/CSS/JavaScript preview in a sandboxed iframe.
- A JavaScript developer console and static checks for HTML structure, JavaScript syntax and CSS brace balance.
- Animation starter project, playback controls and viewport sizing.
- Browser speech recognition and speech synthesis where supported, with a persistent live-call control.
- Optional web search for explicit/current-information requests, plus public webpage reading from pasted HTTP(S) URLs through a reader service.
- A Browse web button that opens an external search-results tab.

## Language coverage vs execution

LUNA can generate, explain, review and debug code across major language families, including HTML/CSS/JavaScript/TypeScript, Python, Java/Kotlin, C/C++, C#, Go, Rust, PHP, Ruby, Swift, Dart, Scala, Lua/Luau (Roblox), GDScript (Godot), SQL, R, Julia, Bash/PowerShell, GraphQL, and common configuration/build formats such as YAML, TOML, Dockerfiles, Terraform/HCL, Make and CMake.

**Execution is separate from language understanding.** The built-in live preview runs HTML/CSS/JavaScript, and the developer console executes JavaScript only. Other languages can be edited and sent to LUNA for help, but require a matching compiler/runtime. This static GitHub Pages version does not bundle every compiler, package manager, database, game engine or server runtime.

## Privacy, storage and limits

- Chat history and project files remain in browser storage on the visitor's device.
- Reusable lessons are stored in browser IndexedDB only when saved through the learning controls.
- Ordinary chat prompts are sent to the local WebLLM engine, not to an LUNA inference API.
- When web search or webpage reading is used, the search query or requested public URL is sent to the external search/reader services. Retrieved page text is supplied to the local model as untrusted context.
- Model weights are downloaded from the model publisher's distribution host after the visitor chooses to load a model; the WebLLM runtime is loaded from esm.run.
- GitHub Pages hosts the app but does not perform AI inference.
- There is no cloud inference quota in this local setup, but each device has finite compute, memory, battery and storage.
- Web search and page reading depend on third-party public endpoints and may be rate-limited or blocked; they are not a full interactive browser and cannot access pages behind logins.
- There is no remote model-inference fallback and no unlimited context or compute.
- The model can make mistakes. Static checks do not replace browser testing, language-specific compilers or security review.

## Architecture

- `index.html`: interface, chat, local history, workspace, preview, animation playground, import/export and voice UI.
- `local-ai.js`: WebGPU detection, model loading, model switching where supported, context budgeting and streamed local chat completions.
- `.github/workflows/pages.yml`: deployment plus syntax checks for both local-ai.js and the embedded application script.
- `README.md`: setup and capability boundaries.

## Credits and licenses

The browser inference runtime is [WebLLM](https://github.com/mlc-ai/web-llm). The initial coding model is from the [Qwen2.5-Coder model family](https://huggingface.co/Qwen). Review the selected model card and license before redistribution or commercial use.
