const HASH="ceafb9d986a11dd20b328c7f0a5dff924e34310caf170c019d4f83fd67e5b64d";
const BASE={"changelogs": [{"title": "Versión 1.0", "text": "Publicado SAHP Panel.", "date": "2026-12-28"}], "formats": [{"name": "Informe de arresto", "text": "Yo, [RANGO Y NOMBRE DEL OFICIAL], realizaba labores de patrullaje de caminos en [LOCALIZACIÓN] cuando observé [DESCRIPCIÓN DEL VEHÍCULO Y COMPORTAMIENTO DEL CONDUCTOR]. Ante dicha situación, procedí a [ACTUACIÓN POLICIAL INICIAL].\nSin embargo, el conductor [REACCIÓN DEL SOSPECHOSO], iniciándose [DESCRIPCIÓN DE LA PERSECUCIÓN O INTERVENCIÓN].\nTras [DURACIÓN O DESARROLLO DE LOS ACONTECIMIENTOS], con apoyo de [AGENCIAS O UNIDADES INTERVINIENTES], [DESCRIPCIÓN DE LA DETENCIÓN].\nUna vez retenido, el sospechoso fue identificado como [NOMBRE DEL SOSPECHOSO].\nDurante el registro personal se encontraron [RELACIÓN DETALLADA DE OBJETOS, ARMAS O SUSTANCIAS]."}]};
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem("sahp_"+k))??d}catch{return d}};
const set=(k,v)=>{try{localStorage.setItem("sahp_"+k,JSON.stringify(v))}catch{}};
const sha=async t=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(t)))].map(b=>b.toString(16).padStart(2,"0")).join("");
let db=BASE,view="home";
const fields=t=>[...new Set([...t.matchAll(/\[([^\]\n]+)\]/g)].map(m=>m[1]))];
const isAdmin=()=>{try{return sessionStorage.sahp==="1"}catch{return window.ok}};

function nav(){
 const b=(id,t)=>`<button data-v="${id}" class="${view===id?"on":""}">${esc(t)}</button>`;
 $("#nav").innerHTML=`<b><img src="logo.png" alt="">SAHP Panel</b>`+b("home","Changelogs")+"<small>Formularios</small>"+db.formats.map((f,i)=>b("f"+i,f.name)).join("")+"<small>Tus cosas</small>"+b("arch","Archivo de informes")+b("admin","Administrar Panel");
}
function show(v){view=v;nav();const m=$("#main");
 if(v==="home")m.innerHTML="<h1>Changelogs</h1>"+(db.changelogs.map(c=>`<div class="card"><strong>${esc(c.title)}</strong> (${esc(c.date)})\n${esc(c.text)}</div>`).join("")||"<p>Aún no hay changelogs.</p>");
 else if(v==="arch"){const a=get("arch",[]);m.innerHTML="<h1>Archivo de informes</h1>"+(a.map((r,i)=>`<div class="card"><strong>${esc(r.name)}</strong> (${esc(r.date)})\n${esc(r.text)}<div class="row"><button data-copy="${i}">Copiar</button><button data-rm="${i}">Borrar</button></div></div>`).join("")||"<p>Guarda un informe desde un formulario y aparecerá aquí.</p>")}
 else if(v==="admin")isAdmin()?admin(m):login(m);
 else form(m,db.formats[+v.slice(1)]);
}
function form(m,f){
 const k="draft_"+f.name,d=get(k,{}),ff=fields(f.text);
 m.innerHTML=`<h1>${esc(f.name)}</h1>`+ff.map((n,i)=>`<label for="c${i}">${esc(n)}</label><textarea id="c${i}" style="min-height:60px">${esc(d[n]||"")}</textarea>`).join("")+`<h3>Resultado</h3><div class="card" id="out"></div><div class="row"><button class="p" id="cp">Copiar informe</button><button id="sv">Guardar en archivo</button><button id="cl">Vaciar campos</button></div>`;
 const up=()=>{ff.forEach((n,i)=>d[n]=$("#c"+i).value);set(k,d);$("#out").textContent=f.text.replace(/\[([^\]\n]+)\]/g,(x,n)=>d[n]||x)};
 m.oninput=up;up();
 $("#cp").onclick=e=>navigator.clipboard.writeText($("#out").textContent).then(()=>e.target.textContent="Informe copiado");
 $("#sv").onclick=e=>{set("arch",[{name:f.name,date:new Date().toLocaleString("es"),text:$("#out").textContent},...get("arch",[])]);e.target.textContent="Guardado"};
 $("#cl").onclick=()=>{set(k,{});form(m,f)};
}
function admin(m){
 m.oninput=null;const c=get("gh",guess());
 m.innerHTML=`<h1>Administración</h1><h3>Conexión con GitHub</h3><p>Necesario para publicar. El token se guarda solo en este navegador.</p>
 <label>Usuario/repositorio</label><input id="repo" value="${esc(c.repo)}"><label>Token (fine-grained, permiso Contents: read and write)</label><input id="tok" type="password" value="${esc(c.tok)}">
 <div class="row"><button id="save">Guardar conexión</button></div>
 <h3>Nuevo formato</h3><p>Pon entre [CORCHETES] cada dato a rellenar. Con un nombre repetido, se actualiza.</p><label>Nombre</label><input id="fn"><label>Texto del formato</label><textarea id="ft"></textarea><p id="pre"></p><button class="p" id="addf">Publicar formato</button>
 <h3>Nuevo changelog</h3><label>Título</label><input id="ct"><label>Cambios</label><textarea id="cx"></textarea><div class="row"><button class="p" id="addc">Publicar changelog</button></div>
 <h3>Borrar formato</h3><div class="row">${db.formats.map((f,i)=>`<button data-del="${i}">Borrar ${esc(f.name)}</button>`).join("")}</div><p id="msg" role="status"></p>`;
 $("#ft").oninput=()=>$("#pre").textContent="Campos detectados: "+(fields($("#ft").value).join(", ")||"ninguno");
 $("#save").onclick=()=>{set("gh",{repo:$("#repo").value.trim(),tok:$("#tok").value.trim()});say("Conexión guardada.")};
 $("#addf").onclick=()=>{const n=$("#fn").value.trim(),t=$("#ft").value.trim();if(!n||!fields(t).length)return say("Falta el nombre o algún [CAMPO].");publish(d=>{const x=d.formats.find(f=>f.name===n);x?x.text=t:d.formats.push({name:n,text:t})})};
 $("#addc").onclick=()=>{const t=$("#ct").value.trim(),x=$("#cx").value.trim();if(!t||!x)return say("Falta el título o los cambios.");publish(d=>d.changelogs.unshift({title:t,text:x,date:new Date().toISOString().slice(0,10)}))};
 m.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{if(b.dataset.sure){const n=db.formats[+b.dataset.del].name;publish(d=>d.formats=d.formats.filter(f=>f.name!==n))}else{b.dataset.sure=1;b.textContent="Pulsa otra vez para borrar"}});
}
const say=t=>{const e=$("#msg");if(e)e.textContent=t};
function guess(){const u=location.hostname.endsWith(".github.io")?location.hostname.split(".")[0]:"";return{repo:u?u+"/"+(location.pathname.split("/")[1]||u+".github.io"):"",tok:""}}
async function publish(change){
 const c=get("gh",guess());if(!c.repo||!c.tok)return say("Primero guarda el repositorio y el token.");
 say("Publicando…");
 try{
  const url=`https://api.github.com/repos/${c.repo}/contents/datos.json`,h={Authorization:"Bearer "+c.tok,Accept:"application/vnd.github+json"};
  const r=await fetch(url,{headers:h,cache:"no-store"});
  if(!r.ok&&r.status!==404)throw r.status;
  let d=structuredClone(db),s;
  if(r.ok){const j=await r.json();s=j.sha;d=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(j.content.replace(/\n/g,"")),x=>x.charCodeAt(0))))}
  change(d);
  const content=btoa(Array.from(new TextEncoder().encode(JSON.stringify(d,null,1)),b=>String.fromCharCode(b)).join(""));
  const w=await fetch(url,{method:"PUT",headers:h,body:JSON.stringify({message:"Actualizar datos del panel",content,sha:s})});
  if(!w.ok)throw w.status;
  db=d;show("admin");say("Publicado. Los demás lo verán en uno o dos minutos.");
 }catch(e){say("No se pudo publicar ("+e+"). Revisa el repositorio y el token.")}
}
document.addEventListener("click",e=>{const t=e.target,v=t.dataset.v;if(v){$("#main").oninput=null;show(v)}
 if(t.dataset.copy)navigator.clipboard.writeText(get("arch",[])[+t.dataset.copy].text).then(()=>t.textContent="Copiado");
 if(t.dataset.rm){const a=get("arch",[]);a.splice(+t.dataset.rm,1);set("arch",a);show("arch")}});
function login(m){
 m.oninput=null;
 m.innerHTML=`<h1>Administrar Panel</h1><label for="pw">Contraseña</label><input id="pw" type="password"><div class="row"><button class="p" id="enter">Entrar</button></div><p id="bad" role="alert"></p>`;
 const go=async()=>{if(await sha($("#pw").value)!==HASH)return $("#bad").textContent="Contraseña incorrecta.";window.ok=true;try{sessionStorage.sahp="1"}catch{}show("admin")};
 $("#enter").onclick=go;$("#pw").onkeydown=e=>{if(e.key==="Enter")go()};
}
(async()=>{
 show("home");
 try{const r=await fetch("datos.json?"+Date.now());if(r.ok){db=await r.json();show(view)}}catch{}
})();
