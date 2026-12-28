(()=>{"use strict";
const READER="https://r.jina.ai/";
const clean=s=>String(s||"").replace(/<[^>]*>/g," ").replace(/&amp;/g,"&").replace(/\\s+/g," ").trim();
const safeUrl=value=>{
 let u;try{u=new URL(value)}catch(_){throw new Error("That doesn't look like a valid webpage URL.") }
 if(!["http:","https:"].includes(u.protocol)||u.username||u.password)throw new Error("Only public HTTP and HTTPS pages can be read.");
 const h=u.hostname.toLowerCase();
 if(h==="localhost"||h.endsWith(".localhost")||h.endsWith(".local")||h==="0.0.0.0"||h==="::1"||/^127\\./.test(h)||/^10\\./.test(h)||/^192\\.168\\./.test(h)||/^169\\.254\\./.test(h)||/^172\\.(1[6-9]|2[0-9]|3[01])\\./.test(h))throw new Error("Private and local network addresses are not available.");
 return u.href;
};
async function fetchText(url,signal,max=18000){
 const response=await fetch(url,{signal,headers:{Accept:"text/plain, text/markdown, application/json"}});
 if(!response.ok)throw new Error("Web request failed ("+response.status+").");
 return (await response.text()).slice(0,max);
}
async function read(url,{signal}={}){
 const target=safeUrl(url);
 const content=await fetchText(READER+target,signal,14000);
 if(!content.trim())throw new Error("The webpage returned no readable text.");
 return {url:target,title:target,content};
}
function parseSearchPage(markdown){
 const results=[],seen=new Set();
 const re=/\\[([^\\]]{3,180})\\]\\((https?:\\/\\/[^)\\s]+)\\)/g;let m;
 while((m=re.exec(markdown))&&results.length<6){
  let url=m[2].replace(/&amp;/g,"&");let u;try{u=new URL(url)}catch(_){continue}
  if(/(^|\\.)((duckduckgo|google|bing|r\\.jina)\\.com|html\\.duckduckgo\\.com)$/.test(u.hostname))continue;
  if(seen.has(u.href))continue;seen.add(u.href);
  const before=markdown.slice(Math.max(0,m.index-300),m.index);
  const snippet=clean(before.split("\\n").slice(-3).join(" ")).slice(-280);
  results.push({title:clean(m[1]),url:u.href,snippet});
 }
 return results;
}
async function search(query,{signal}={}){
 const q=String(query||"").trim().slice(0,300);if(!q)throw new Error("Enter something to search for.");
 let sources=[],context="";
 // Use a public search-results page through the Reader endpoint; no model API key is required.
 try{
  const searchUrl=READER+"http://html.duckduckgo.com/html/?q="+encodeURIComponent(q);
  const page=await fetchText(searchUrl,signal,18000);
  sources=parseSearchPage(page);
 }catch(e){if(signal?.aborted)throw e}
 // Fallback: DuckDuckGo's public instant-answer API (summaries and related topics, not full SERPs).
 if(!sources.length){
  try{
   const endpoint="https://api.duckduckgo.com/?q="+encodeURIComponent(q)+"&format=json&no_html=1&skip_disambig=1";
   const response=await fetch(endpoint,{signal,headers:{Accept:"application/json"}});
   if(response.ok){
    const data=await response.json();
    if(data.AbstractText&&data.AbstractURL)sources.push({title:data.Heading||q,url:data.AbstractURL,snippet:data.AbstractText});
    const flatten=items=>(items||[]).forEach(item=>{if(item.Topics)flatten(item.Topics);else if(item.FirstURL&&item.Text&&sources.length<5)sources.push({title:item.Text.split(" - ")[0],url:item.FirstURL,snippet:item.Text})});
    flatten(data.RelatedTopics);
   }
  }catch(e){if(signal?.aborted)throw e}
 }
 // Read the first two public results so LUNA can reason from page content, not just titles.
 const pages=await Promise.all(sources.slice(0,2).map(async item=>{try{return await read(item.url,{signal})}catch(_){return null}}));
 const blocks=[];
 sources.forEach((item,i)=>blocks.push("Source "+(i+1)+": "+item.title+"\\nURL: "+item.url+"\\nSnippet: "+(item.snippet||"")));
 pages.filter(Boolean).forEach((page,i)=>blocks.push("Readable page "+(i+1)+": "+page.url+"\\n"+page.content.slice(0,6500)));
 context=blocks.join("\\n\\n").slice(0,16000);
 return {query:q,sources:sources.slice(0,5),context,status:sources.length?"ok":"no_results"};
}
function openSearch(query){const q=String(query||"").trim();if(!q)return false;window.open("https://duckduckgo.com/?q="+encodeURIComponent(q),"_blank","noopener,noreferrer");return true}
window.lunaWeb={search,read,openSearch,safeUrl};
})();