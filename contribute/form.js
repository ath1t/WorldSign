const form=document.querySelector("#entry-form");
let payload=null;
const value=id=>document.getElementById(id).value.trim();
function showOutput(text){document.querySelector("#output").textContent=text;document.querySelector("#output-panel").hidden=false}
function httpsOrEmpty(url){return !url||Boolean(window.WorldSign&&WorldSign.isSafeHttpUrl(url))}
form.addEventListener("submit",e=>{
  e.preventDefault();
  const id=value("id");
  const source=value("source");
  const media=value("media");
  if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)){payload=null;showOutput("Entry ID must use lowercase letters, numbers, and hyphens.");return}
  if(!httpsOrEmpty(source)||!httpsOrEmpty(media)){payload=null;showOutput("Source and media URLs must be empty or start with https://.");return}
  payload={id,language:value("language"),gloss:value("gloss"),meaning:value("meaning"),category:value("category"),region:value("region"),source:{url:source},media:{type:"image",url:media},license:value("license"),consent:{documented:document.getElementById("consent").checked},reviewStatus:"needs-review",reviewer:"",created:new Date().toISOString().slice(0,10)};
  showOutput(JSON.stringify(payload,null,2));
});
document.querySelector("#download").addEventListener("click",()=>{
  if(!payload)return;
  const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});
  const a=document.createElement("a");
  const name=payload.id.replace(/[^a-z0-9-]+/g,"-").replace(/^-+|-+$/g,"").slice(0,80)||"submission";
  a.href=URL.createObjectURL(blob);
  a.download=`${name}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
});
