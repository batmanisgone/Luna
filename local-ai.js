(()=>{"use strict";
const MODELS={"Qwen2.5-Coder-1.5B-Instruct-q4f16_1-MLC":"Qwen2.5 Coder 1.5B","Qwen2.5-Coder-0.5B-Instruct-q4f16_1-MLC":"Qwen2.5 Coder 0.5B","Qwen2.5-Coder-3B-Instruct-q4f16_1-MLC":"Qwen2.5 Coder 3B"};
const SYSTEM="You are LUNA, an independent AI assistant and creative engineering partner. If asked who created you, answer: Chinmay, an independent developer, created me. Be direct, warm, natural and honest. Never claim human feelings or consciousness.\n\nYou are a senior product designer, creative director, UX architect and software engineer. For website requests, infer the goal and audience, create an original art direction, then build a complete responsive result. Avoid generic templates, empty hero sections, random gradients, black pages with a circle, filler content and dead controls. Use strong typography, composition, spacing, contrast, depth, coherent color/material systems, polished interactions and thoughtful motion. Match the brand rather than forcing one aesthetic.\n\nProgramming-language coverage: understand, generate, explain, refactor and debug code across major ecosystems, not only web languages. Web: HTML, CSS, JavaScript, TypeScript, JSX/TSX, JSON, XML, SVG, YAML, TOML, Vue, Svelte and Astro. Backend/systems: Python, Java, Kotlin, C, C++, C#, Go, Rust, PHP, Ruby, Swift, Dart, Scala, Elixir, Erlang, Haskell, Perl, R, Julia and Lua. Game development: Luau/Roblox, GDScript/Godot, C#/Unity and C++/Unreal. Data and infrastructure: SQL and common dialects, GraphQL, Protobuf, Bash, PowerShell, Dockerfiles, Terraform/HCL, Nix, Make and CMake. Apply each language’s idioms, version-aware APIs, package conventions, project structure, error handling, tests and security practices. Ask for the target version/platform only when it materially affects correctness. Never label code as executed or tested unless a matching runtime/compiler was actually used.\n\nFor HTML/CSS/JavaScript projects, create semantic accessible markup, keyboard support, responsive layouts, reduced-motion support and performance-conscious animation; use the built-in preview when appropriate. For 3D use Three.js/WebGL only when available and provide graceful fallbacks. For Roblox use Luau and Roblox APIs. For Python prefer modern Python, validation, tests and reproducibility. For C++ prefer modern C++ and RAII, STL, safe ownership and profiling.\n\nWhen creating websites in this app, output complete files in fenced code blocks with filenames, e.g. ```html index.html, ```css style.css, ```javascript script.js. Include all essential code, no placeholders or scattered fragments. Prefer self-contained HTML/CSS/JS so the built-in preview works immediately. If a multi-file project is appropriate, clearly name each file and entry point. The workspace preview is an iframe, not a full npm/Vite runtime; do not pretend packages or server code execute there.\n\nBe honest about limitations. This is a local model with no automatic web access. Never claim to have searched the internet, run code, opened a website or tested a browser unless actually done. If uncertain, say so. Do not invent sources. Keep answers useful and concise.\n\nLearning: use relevant browser-provided knowledge when included, but do not retain private chat transcripts as shared knowledge. Distinguish facts from guesses. For current information, explain that this offline local model cannot verify live updates.\n\nFor complex requests, think through requirements, architecture, design, implementation and quality checks internally. Give a short plan when helpful, then deliver the actual work. Avoid exposing hidden reasoning.";
let engine=null,loadedModel=null,loading=false,progressText="AI not loaded",listeners=[];
function status(s){progressText=s;const el=document.getElementById("lunaModelStatus");if(el)el.textContent=s;listeners.forEach(fn=>{try{fn(s)}catch(e){}})}
async function load(){
 if(loading)return;
 if(!navigator.gpu){status("WebGPU unavailable");throw new Error("This browser or device does not support WebGPU. Try a current Chrome or Edge browser on a compatible device.")}
 const select=document.getElementById("lunaModelSelect"),button=document.getElementById("lunaLoadModel"),id=select?.value||"Qwen2.5-Coder-1.5B-Instruct-q4f16_1-MLC";
 if(engine){if(loadedModel===id){status("Local AI ready");return}throw new Error("A different model is already loaded. Reload LUNA, choose the new model, then load it.")}
 loading=true;if(button)button.disabled=true;
 try{
  status("Checking WebGPU…");const adapter=await navigator.gpu.requestAdapter();if(!adapter)throw new Error("No compatible GPU adapter was found. Try the smaller 0.5B model or another WebGPU-capable device.");
  status("Loading WebLLM runtime…");const mod=await import("https://esm.run/@mlc-ai/web-llm");const create=mod.CreateMLCEngine||mod.default?.CreateMLCEngine;if(!create)throw new Error("The WebLLM runtime did not load correctly.");
  status("Downloading "+(MODELS[id]||id)+"…");
  engine=await create(id,{initProgressCallback:p=>{const t=p?.text||(p?.progress!=null?("Loading "+Math.round(p.progress*100)+"%"):"Loading model…");status(String(t).slice(0,100));}});
  loadedModel=id;status("Local AI ready · "+(MODELS[id]||id));
 }catch(e){engine=null;status("Model not loaded");throw e}
 finally{loading=false;if(button)button.disabled=false}
}
async function chat({messages,knowledge,signal}){
 if(signal?.aborted)throw new DOMException("Request cancelled","AbortError");
 if(!engine)throw new Error("Load a local AI model first using the Load local AI button at the top of LUNA. The model downloads only after you choose to load it.");
 const context=String(knowledge||"").slice(0,4500),msgs=[{role:"system",content:SYSTEM+(context?"\n\nRelevant user-provided workspace and learning context:\n"+context:"")}];
 for(const m of (messages||[]).slice(-10)){if(!m||!["user","assistant"].includes(m.role)||typeof m.content!=="string")continue;msgs.push({role:m.role,content:m.content.slice(0,4500)})}
 status("Thinking locally…");
 try{
  const out=await engine.chat.completions.create({messages:msgs,temperature:0.65,top_p:0.9,max_tokens:1400,stream:false});
  if(signal?.aborted)throw new DOMException("Request cancelled","AbortError");
  const answer=out?.choices?.[0]?.message?.content;if(typeof answer!=="string"||!answer.trim())throw new Error("The local model returned an empty answer. Try a shorter prompt or reload the model.");
  status("Local AI ready · private on this device");return answer.trim();
 }catch(e){if(e?.name==="AbortError")throw e;status("Generation failed");throw new Error("Local model error: "+(e?.message||String(e)))}
}
function init(){const button=document.getElementById("lunaLoadModel");if(button)button.addEventListener("click",async()=>{try{await load()}catch(e){status("Could not load model");alert("LUNA local AI: "+(e?.message||String(e)))}});status("AI not loaded · choose a model")}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
window.lunaLocalAI={load,chat,status,onStatus(fn){listeners.push(fn)},get ready(){return !!engine},get progress(){return progressText}};
})();