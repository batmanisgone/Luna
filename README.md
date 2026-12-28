# LUNA

LUNA is a browser-first AI workspace. The website is hosted as static files; language-model inference runs locally in each visitor's browser through WebGPU using WebLLM.

## Run it

Open the GitHub Pages URL in a current WebGPU-capable browser (Chrome or Edge recommended). Choose a model and click **Load local AI**. The model is downloaded only after the visitor chooses to load it and is cached by the browser where supported.

## Models

- Qwen2.5-Coder 1.5B (default): estimated 1.6 GB VRAM.
- Qwen2.5-Coder 0.5B: estimated 945 MB VRAM for lower-resource devices.
- Qwen2.5-Coder 3B: estimated 2.4 GB VRAM for stronger devices.

These are model runtime estimates, not guarantees. Actual memory use and speed vary by browser, GPU, drivers and available memory. A device without WebGPU cannot run local inference in this version.

## Programming-language support\n\nLUNA can generate, explain, review and debug code across major language families, including HTML/CSS/JavaScript/TypeScript, Python, Java/Kotlin, C/C++, C#, Go, Rust, PHP, Ruby, Swift, Dart, Scala, Lua/Luau (Roblox), GDScript (Godot), SQL, R, Julia, Bash/PowerShell, GraphQL, and common configuration/build formats such as YAML, TOML, Dockerfiles, Terraform/HCL, Make and CMake. The workspace stores source files as text and can import/export project folders.\n\n**Execution is separate from language understanding:** the built-in live preview runs HTML/CSS/JavaScript, and the developer console executes JavaScript only. Other languages can be edited and sent to LUNA for help, but require a matching compiler/runtime to run. This static GitHub Pages version does not bundle every compiler, package manager, database, game engine or server runtime.\n\n## Privacy and limits

- Chat history, workspace files and learned notes remain in browser storage.
- Chat prompts are sent to the local WebLLM engine, not to an LUNA inference API.
- Model weights are downloaded from the model publisher's distribution host when a visitor opts in; the WebLLM runtime is loaded from esm.run.
- GitHub Pages hosts the app but does not perform AI inference.
- There is no cloud inference quota, but each device has finite compute, memory, battery and storage.
- This local version does not include live web search or a remote fallback.

## Architecture

- `index.html`: LUNA interface, chat, local history, workspace, preview, animation playground, template import and voice UI.
- `local-ai.js`: WebGPU detection, model loading and local chat completions.
- `README.md`: setup and limitations.

## Credits and licenses

The browser inference runtime is [WebLLM](https://github.com/mlc-ai/web-llm). The initial coding model is from the [Qwen2.5-Coder model family](https://huggingface.co/Qwen). Review the model card and license for the selected model before redistribution or commercial use.
