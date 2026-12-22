(()=>{
const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],pt=document.documentElement.lang.startsWith("pt"),L=(a,b)=>pt?b:a;
function choose(i){
all('[data-rio]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.rio===i));
all('[data-fonte]').forEach(el=>el.hidden=el.dataset.fonte!==i);
all('[data-alt]').forEach(el=>el.style.display=el.dataset.alt===i?'':'none')
}
all('[data-rio]').forEach(el=>{el.onclick=()=>choose(el.dataset.rio);if(el.tagName==='g')el.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();el.onclick()}}});choose('1')
const local=location.protocol==='file:', picker=q('#wlocal'),status=q('#wstatus'),norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
q('#filehint').hidden=!local;
q('#wfind').oninput=e=>{const val=norm(e.target.value.trim());let count=0;all('#descargas details').forEach(el=>{let n=0;el.querySelectorAll('li').forEach(li=>{li.hidden=!norm(li.textContent+' '+li.firstChild.getAttribute('href')).includes(val);if(!li.hidden)n++});count+=n;el.hidden=!n;el.open=!!val;el.querySelector('button').hidden=!!val});if(!busy)status.textContent=val?count+' '+(count===1?'resultado':'resultados'):''}
function save(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
let busy=false,files,request;
const paths=a=>[...new Set([...a].map(el=>el.getAttribute('href')))]
async function pack(list,name){
 if(busy)return;
 if(local&&!files){request=[list,name];picker.value='';picker.click();return}
 busy=true;
 const say=t=>status.textContent=t;let path='';
 try{
 const parts=[];let error;
 const z=new fflate.Zip((err,chunk,final)=>{if(err){error=err;return}parts.push(new Blob([chunk]))});
 for(let i=0;i<list.length;i++){
 path=list[i];say((i+1)+' / '+list.length+' · '+path)
 let f;if(local){f=files.get(path);if(!f){files=null;throw Error('missing')}}else{f=await fetch(path);if(!f.ok||(!path.endsWith('.html')&&f.headers.get('content-type')?.includes('text/html')))throw Error('missing')}
 const entry=new fflate.ZipPassThrough(path);z.add(entry)
 const reader=(local?f.stream():f.body).getReader();let size=0;
 while(true){let {done,value}=await reader.read();if(done)break;size+=value.length;entry.push(value,false);if(error)throw error}
 if(!size)throw Error('empty');entry.push(new Uint8Array(),true)
 if(i%5===0)await new Promise(r=>setTimeout(r,0));
 }
 z.end();if(error)throw error;
 save(new Blob(parts,{type:'application/zip'}),'Monte-Cabalar-'+name+'.zip');say(L('ZIP preparado','ZIP pronto')+' · '+list.length+' '+L('ficheiros','ficheiros'))
 }catch(e){say(L('Non se puido crear o ZIP. Comproba o ficheiro ','Não foi possível criar o ZIP. Verifica o ficheiro ')+path+' · '+L('Podes repetir a descarga ou gardar os ficheiros por separado.','Podes tentar novamente ou guardar os ficheiros separadamente.'))}finally{busy=false}
}
picker.onchange=()=>{if(!picker.files.length)return;files=new Map();const allow=new Set(window.cabalarFiles);for(const f of picker.files){const rel=f.webkitRelativePath.split('/').slice(1).join('/');if(allow.has(rel))files.set(rel,f)}pack(...request)}
all('[data-pack]').forEach(btn=>btn.onclick=()=>pack(btn.dataset.pack==='all'?window.cabalarFiles:paths(btn.parentElement.querySelectorAll('li a')),btn.dataset.pack))
all('.mc-grid .gallery').forEach((el,i)=>{
 const links=paths(el.querySelectorAll('a[href]'));if(!links.length)return;
 const box=document.createElement('div');box.className='wgroup'
 const btn=document.createElement('button');btn.type='button';btn.textContent='↓ '+L('Galería','Galeria')+' · ZIP ('+links.length+')';btn.onclick=()=>{q('#descargas').scrollIntoView();pack(links,'galeria-'+(i+1))};box.append(btn)
 if(links.includes('assets/mc20-01-00.webp'))box.insertAdjacentHTML('beforeend','<a download href="auga-mc/artigo.pdf">↓ PDF</a>')
 el.after(box)
})
const plot=q('#wi-plot');if(plot){const btn=document.createElement('button');btn.type='button';btn.textContent='↓ '+L('Perfil seleccionado','Perfil selecionado')+' · SVG';btn.className='wd';btn.onclick=()=>{const svg=plot.cloneNode(true);svg.setAttribute('xmlns','http://www.w3.org/2000/svg');svg.setAttribute('width',900);svg.setAttribute('height',500);const src=[...plot.querySelectorAll('*')];svg.querySelectorAll('*').forEach((node,i)=>{const cs=getComputedStyle(src[i]);for(const prop of ['fill','stroke','stroke-width','font-size','font-family','font-weight','text-anchor'])node.style.setProperty(prop,cs.getPropertyValue(prop))});save(new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml'}),'Cabalar-'+q('#wi-title').textContent.trim().replace(/[^a-z0-9]+/gi,'-')+'.svg')};plot.after(btn)}
})();
