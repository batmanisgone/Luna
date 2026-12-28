(()=>{"use strict";
const READER="https://r.jina.ai/";
const clean=s=>String(s||"").replace(/<[^>]*>/g," ").replace(/&amp;/g,"&").replace(/\s+/g," ").trim();
const safeUrl=value=>{
 let u;try{u=new URL(value)}catch(_){throw new Error("That doesn't look like a valid webpage URL.") }
 if(!["http:","https:"].includes(u.protocol)||u.username||u.password)throw new Error("Only public HTTP and HTTPS pages can be read.");
 const h=u.hostname.toLowerCase();
 if(h==="localhost"||h.endsWith(".localhost")||h.endsWith(".local")||h==="0.0.0.0"||h==="::1"||/^127\./.test(h)||/^10\./.test(h)||/^192\.168\./.test(h)||/^169\.254\./.test(h)||/^172\.(1[6-9]|2[0-9]|3[01])\./.test(h))throw new Error("Private and local network addresses are not available.");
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
 const re=/\[([^\]]{3,180})\]\((https?:\/\/[^)\s]+)\)/g;let m;
 while((m=re.exec(markdown))&&results.length<10){
  let url=m[2].replace(/&amp;/g,"&");let u;try{u=new URL(url)}catch(_){continue}
  if(/(^|\.)(google\.com|bing\.com|duckduckgo\.com|html\.duckduckgo\.com|r\.jina\.ai)$/.test(u.hostname))continue;
  if(seen.has(u.href))continue;seen.add(u.href);
  const before=markdown.slice(Math.max(0,m.index-420),m.index);
  const snippet=clean(before.split("\n").slice(-4).join(" ")).slice(-360);
  results.push({title:clean(m[1]),url:u.href,snippet});
 }
 return results;
}
const SEARCHERS={
 google:q=>READER+"http://www.google.com/search?q="+encodeURIComponent(q),
 bing:q=>READER+"http://www.bing.com/search?q="+encodeURIComponent(q),
 duckduckgo:q=>READER+"http://html.duckduckgo.com/html/?q="+encodeURIComponent(q)
};
async function search(query,{signal,provider="auto",readPages=true}={}){
 const q=String(query||"").trim().slice(0,300);if(!q)throw new Error("Enter something to search for.");
 const order=provider==="google"?["google","bing","duckduckgo"]:provider==="bing"?["bing","google","duckduckgo"]:["google","bing","duckduckgo"];
 let sources=[],usedProvider="";
 for(const engineName of order){
  if(signal?.aborted)throw new DOMException("Request cancelled","AbortError");
  try{
   const page=await fetchText(SEARCHERS[engineName](q),signal,22000);
   const parsed=parseSearchPage(page);
   if(parsed.length){sources=parsed;usedProvider=engineName;break}
  }catch(e){if(signal?.aborted)throw e}
 }
 if(!sources.length){
  try{
   const endpoint="https://api.duckduckgo.com/?q="+encodeURIComponent(q)+"&format=json&no_html=1&skip_disambig=1";
   const response=await fetch(endpoint,{signal,headers:{Accept:"application/json"}});
   if(response.ok){
    const data=await response.json();
    if(data.AbstractText&&data.AbstractURL)sources.push({title:data.Heading||q,url:data.AbstractURL,snippet:data.AbstractText});
    const flatten=items=>(items||[]).forEach(item=>{if(item.Topics)flatten(item.Topics);else if(item.FirstURL&&item.Text&&sources.length<6)sources.push({title:item.Text.split(" - ")[0],url:item.FirstURL,snippet:item.Text})});
    flatten(data.RelatedTopics);if(sources.length)usedProvider="duckduckgo";
   }
  }catch(e){if(signal?.aborted)throw e}
 }
 const pages=readPages?await Promise.all(sources.slice(0,2).map(async item=>{try{return await read(item.url,{signal})}catch(_){return null}})):[];
 const blocks=["Search provider: "+(usedProvider||"none"),"Search query: "+q];
 sources.slice(0,6).forEach((item,i)=>blocks.push("Source "+(i+1)+": "+item.title+"\nURL: "+item.url+"\nSnippet: "+(item.snippet||"")));
 pages.filter(Boolean).forEach((page,i)=>blocks.push("Readable page "+(i+1)+": "+page.url+"\n"+page.content.slice(0,2800)));
 return {query:q,provider:usedProvider,sources:sources.slice(0,6),context:blocks.join("\n\n").slice(0,provider==="lite"?2800:9000),status:sources.length?"ok":"no_results"};
}
function openSearch(query,provider="google"){const q=String(query||"").trim();if(!q)return false;const base=provider==="bing"?"https://www.bing.com/search?q=":provider==="duckduckgo"?"https://duckduckgo.com/?q=":"https://www.google.com/search?q=";window.open(base+encodeURIComponent(q),"_blank","noopener,noreferrer");return true}
window.lunaWeb={search,read,openSearch,safeUrl,providers:["google","bing","duckduckgo"]};
})();