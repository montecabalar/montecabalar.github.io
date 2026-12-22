const $=s=>document.querySelector(s),id=k=>$('#'+k),icons={map:'M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3z M9 2v17M15 5v17',layers:'M2 7l10-5 10 5-10 5z M2 12l10 5 10-5M2 17l10 5 10-5',fit:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',lock:'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3M12 14v3',book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',search:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0M16 16l6 6',next:'M9 5l7 7-7 7'}
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[k]+'"/></svg>'
document.querySelectorAll('[data-i]').forEach(i=>i.innerHTML=icon(i.dataset.i))
const q=id('q'),par=id('par'),typ=id('typ'),dif=id('dif'),list=id('list'),card=$('article'),norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim(),colors=['#197963','#b54e24','#7045a0','#546677'],labels=['Coincidentes','Cambios','Só PBA','Só PXOM'],dot=n=>'<span class="dot" style="--c:'+colors[n]+'"></span> '
const clean=s=>s==='—'?'':s,oldPar=d=>({LAGARTONS:'Lagartóns','ARCOS - CUNTIS':'Arcos - Cuntis'}[d.op]||d.op.slice(0,1)+d.op.slice(1).toLowerCase())
const spatial=id('spatial'),alerts=id('alerts')
const adjusted={GA36017023:'Guimarei',GA36017073:'Cereixo',GA36017177:'Santo André de Vea'}
const geoLabel=d=>d.g.name+(d.g.town==='A Estrada'?'':' · '+d.g.town)
const discrepancy=d=>d.g.x&&d.g.y?'PXOM e PBA':d.g.x?'PXOM':'PBA'
function matchesGeo(d,key){
 if(!key)return true
 if(!d.g)return false
 let {x,y,town,dist,name}=d.g
 return ({diff:d.diff,x,y,both:x&&y,match:x===false&&!y,missing:x===null,outside:town!=='A Estrada',near:dist<10})[key]??(name===key)
}
for(let d of data){
 d.g=cross[d.ga];d.diff=!!(d.g?.x||d.g?.y)
 d.orig=adjusted[d.ga]||d.op.split(',')[0]

 d.title=clean(d.name)||d.old
 d.f=clean(d.parish).split(' (')[0]||oldPar(d)
 d.nig=+d.ga.slice(2)>=36017127&&+d.ga.slice(2)<=36017134
 d.agu=d.f==='Aguións'&&d.type==='Túmulo'
 d.kind=(!clean(d.type)?d.nig?'Túmulo (notas do proxecto)':'Sen tipoloxía':d.type)
 d.status=d.change==='idéntico'?0:!d.ll?3:d.old==='—'?2:1
 d.check=d.diff||d.g?.dist<10||!!d.status||clean(d.note).length>0||!clean(d.type)
 d.index=norm([d.g?.name,d.g?.town,d.ga,d.ref,d.ocr,d.name,d.old,d.place,d.ol,d.op,d.f,d.kind,d.agu?'mámoas de aguións':'',d.nig?'nigoi':''].join(' '))
}
data.sort((a,b)=>a.title.localeCompare(b.title,'gl',{numeric:true}))
for(let [el,key] of [[par,'f'],[typ,'kind']])for(let s of [...new Set(key==='f'?[...data.map(d=>d.f),...Object.values(cross).map(g=>g.name),'Cereixo','Cervaña']:data.map(d=>d[key]))].sort((a,b)=>a.localeCompare(b,'gl')))el.add(new Option(s,s))
let results=data,selected,base,guide
const map=L.map('map',{zoomControl:false,minZoom:8,maxZoom:20,zoomSnap:.25,zoomAnimation:false,attributionControl:false}),markers=L.layerGroup().addTo(map)
L.control.attribution({prefix:false}).addTo(map)
L.control.scale({imperial:false,maxWidth:78}).addTo(map)
for(let el of document.querySelectorAll('.switch,.zoom,#legend,#warn'))L.DomEvent.disableClickPropagation(el)
function tiles(photo){
 if(base)base.remove()
 id('map').classList.toggle('photo',photo)
 for(let k of ['photo','topo']){let active=(k==='photo')===photo;id(k).classList.toggle('on',active);id(k).setAttribute('aria-pressed',active)}
 id('warn').hidden=true
 let layer=L.tileLayer('https://www.ign.es/wmts/'+(photo?'pnoa-ma':'mapa-raster')+'?SERVICE=WMTS&VERSION=1.0.0&REQUEST=GetTile&LAYER='+(photo?'OI.OrthoimageCoverage':'MTN')+'&STYLE=default&FORMAT=image/jpeg&TILEMATRIXSET=GoogleMapsCompatible&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}',{attribution:photo?'© IGN · PNOA':'© IGN · MTN',maxNativeZoom:photo?19:17,maxZoom:20})
 base=layer
 layer.on('tileerror',()=>{if(layer===base)id('warn').hidden=false}).on('tileload',()=>{if(layer===base)id('warn').hidden=true}).addTo(map)
}
const approvedLayer=id('mc-ign'),offline=id('mc-off');
let nextPhoto=false;
function localBase(){
 if(base){base.remove();base=null}
 id('warn').hidden=true;id('map').classList.remove('photo')
 for(const k of ['topo','photo']){id(k).classList.remove('on');id(k).setAttribute('aria-pressed','false')}
 offline.classList.add('on');offline.setAttribute('aria-pressed','true')
}
function onlineBase(photo){
 offline.classList.remove('on');offline.setAttribute('aria-pressed','false')
 tiles(photo)
}
function requestBase(photo){
 if(base){onlineBase(photo);return}
 nextPhoto=photo;approvedLayer.showModal()
}
offline.onclick=localBase;
id('mc-stay').onclick=()=>approvedLayer.close();
id('mc-load').onclick=()=>{approvedLayer.close();onlineBase(nextPhoto)};
id('topo').onclick=()=>requestBase(false);id('photo').onclick=()=>requestBase(true)

id('plus').onclick=()=>map.zoomIn();id('minus').onclick=()=>map.zoomOut()
function frame(arr=results){
 let pts=arr.filter(d=>d.ll).map(d=>d.ll)
 if(pts.length)map.fitBounds(pts,{paddingTopLeft:[32,85],paddingBottomRight:[40,innerWidth<=760?168:98],maxZoom:17,animate:false})
}
id('fit').onclick=()=>frame()
function draw(){
 markers.clearLayers()
 let groups=[]
 for(let d of results.filter(x=>x.ll)){
 let p=map.latLngToLayerPoint(d.ll),g=groups.find(g=>g.p.distanceTo(p)<(map.getZoom()<14?45:24)&&map.getZoom()<20)
 if(g)g.rows.push(d);else groups.push({p,rows:[d]})
 }
 for(let {rows} of groups){
 let d=rows[0],n=rows.length,multi=n>1,size=multi?32:17,txt=multi?n+' elementos':d.title+' · '+d.ga
 const flagged=rows.filter(v=>v.diff).length
 if(flagged)txt+=multi?' · '+flagged+' con diverxencia':' · Diverxe de '+discrepancy(d)+' · '+geoLabel(d)
 let m=L.marker(d.ll,{title:txt,icon:L.divIcon({className:'pin '+(multi?'group ':'')+(rows.includes(selected)?'chosen':''),iconSize:[size,size],html:multi?n:''})}).addTo(markers)
 let el=m.getElement();if(flagged)el.classList.add('flagged');el.style.setProperty('--c',colors[d.status]);el.setAttribute('aria-label',txt);el.setAttribute('role','button')
 const go=()=>{if(!multi)return show(d);let z=map.getZoom();if(z<17)frame(rows);if(map.getZoom()<=z)map.setView(d.ll,Math.min(20,z+2))}
 m.on('click',go);el.onkeydown=e=>{if(e.key==='Enter')go()}
 }
}

function listing(b){document.body.classList.toggle('listing',b);id('mobile').textContent=b?'Ver mapa':'Inventario · '+results.length}
id('mobile').onclick=()=>listing(!document.body.classList.contains('listing'))
function clearGuide(){if(guide){guide.remove();guide=null}}
function closeCard(){clearGuide();card.hidden=true;selected=null;draw()}
function show(d){
 clearGuide();selected=d;card.hidden=false;listing(true)
 const page=2+2*Math.floor((d.num-1)/15)
 let changes=[['parroquia','Parroquia'],['lugar','Lugar'],['renomeado','Nome']].filter(a=>d.change.includes(a[0])).map(a=>a[1])
 let note=d.nig?'Nos oito rexistros GA36017127–134, o PXOM indica Parafita, Nigoi, e o PBA indica Bustelo, Arca. As notas identifican sete túmulos de Seixos Brancos e o Parapeto.':d.agu?'Unha das sete mámoas de Aguións. Sector de '+(d.place.includes('Codeso')?'Agro do Lobo (O Codeso)':d.place.includes('Frieira')?'O Regueiro (A Frieira)':'Campenlos (Raxeira e A Aldea Grande)')+'. Conserváronse as variantes do nome.':''
 const block=(title,name,f,l)=>'<h3>'+title+'</h3><p>'+(name==='—'?'Código ausente neste inventario.':name+'<br>'+[clean(f),clean(l)].filter(Boolean).join(' · '))+'</p>'
 card.innerHTML='<button class="close" aria-label="Pechar ficha">×</button><span class="badge">'+dot(d.status)+d.ga+'</span><h2>'+d.title+'</h2><strong>Inventarios · '+labels[d.status]+'</strong> '+changes.join(' · ')+'<div class="notice '+(d.check?'pending':'')+'">'+(d.check?'Por validar · Conferir a ficha orixinal':'Confirmado na táboa')+'</div><h3>Tipoloxía</h3>'+ (clean(d.type)||'Sen tipoloxía na táboa'+(d.nig?' · Túmulo segundo as notas do proxecto':''))+block('PBA 2026',d.name,d.parish,d.place)+block('PXOM 2013 · OCR',d.old,d.op,d.ol)+(note?'<div class="notice">'+note+'</div>':'')+'<h3>Localización</h3><p>'+(d.ll?'UTM 29N · ETRS89<br>X '+d.x+' &nbsp; Y '+d.y+'<br>'+d.ll.map(x=>x.toFixed(5)).join(', ')+' · WGS84':'Sen coordenadas pontuais documentadas. Non se creou ningún marcador.')+'</p><h3>Fontes</h3><p>Concordancias arqueolóxicas da Estrada, rexistro '+d.num+', pp. '+page+'–'+(page+1)+'.</p>'+(d.old!=='—'?'<p>Índice do PXOM · xullo de 2013</p><details><summary>Lectura OCR · confianza '+d.confidence+'</summary>'+d.ocr+'</details>':'')+(d.ll?'<p>PBA · Catálogo. Elementos · 20/09/2026<br>Ficha '+d.ref+'</p>':'')+'<button id="method">Consultar fontes e método</button>'
 if(d.g){
 const g=d.g, box=document.createElement('section')
 box.className='crossbox'+(d.diff?' issue':'')
 const compare=(year,name,flag)=>'<div><b>'+year+'</b> '+name+' <strong>'+(flag===null?'Sen rexistro':flag?'Diverxe':'Coincide')+'</strong></div>'
 box.innerHTML='<small>Parroquia segundo os límites de 2026</small><h3>'+geoLabel(d)+'</h3>'+compare('PXOM',g.x===null?'':d.orig,g.x)+compare('PBA',d.f,g.y)+'<p>'+g.dist.toFixed(1).replace('.',',')+' m até o límite máis próximo.'+(g.dist<10?' Moi próximo ao límite. Cómpre comprobalo en detalle.':'')+'</p>'+(adjusted[d.ga]?'<p>Nome conferido no índice do PXOM. A lectura orixinal consta abaixo.</p>':'')+'<button>Ver punto e límite</button><a href="https://ideg.xunta.gal/servizos/rest/services/LimitesAdministrativos/LimitesAdministrativos/MapServer/18" target="_blank" rel="noopener">Xunta · Parroquia '+g.code+'</a>'
 card.querySelector('h2').after(box)
 box.querySelector('button').onclick=()=>{
 listing(false);borders.checked=true;syncLayers();clearGuide()
 guide=L.polyline([d.ll,g.edge],{color:'#8b1427',weight:3,dashArray:'4 4',interactive:false}).addTo(map)
 map.fitBounds(guide.getBounds(),{maxZoom:20,paddingTopLeft:[40,innerWidth<=760?218:178],paddingBottomRight:[50,innerWidth<=760?175:110],animate:false})
 }
 }
 const zone=contornos.find(z=>z.properties.codes.includes(d.ga))
 if(zone){
 const btn=document.createElement('button');btn.className='zoneBtn';btn.textContent=zone.properties.bic?'Ver contorno BIC da ponte':'Ver contorno do catálogo'
 btn.onclick=()=>{listing(false);id('protect').checked=true;syncLayers();focusZone(zone)}
 const note=document.createElement('div');note.className='zoneNote';note.textContent=zone.properties.bic?'Asociación por código BIC · Sen punto documentado.':'Asociación espacial · '+zone.properties.codes.length+' rexistro(s) arqueolóxico(s) neste polígono.'+(zone.properties.other?' Inclúe outros tipos de bens.':'')
 const before=Array.from(card.querySelectorAll('h3')).find(h=>h.textContent==='Fontes');before.before(btn,note)
 }
 card.scrollTop=0;card.querySelector('button').onclick=closeCard;id('method').onclick=()=> $('dialog').showModal()
 if(d.ll)map.setView(d.ll,17,{animate:false});else if(zone){id('protect').checked=true;syncLayers();focusZone(zone)}
 draw()
}
function render(){
 clearGuide()
 alerts.setAttribute('aria-pressed',spatial.value==='diff')
 let f=dif.value,t=norm(q.value).split(/\s+/)
 results=data.filter(d=>matchesGeo(d,spatial.value)&&t.every(w=>d.index.includes(w))&&(!typ.value||d.kind===typ.value||typ.value==='Túmulo'&&d.kind.startsWith('Túmulo'))&&(!par.value||par.value===d.f||par.value===d.g?.name||norm(d.orig).split(' / ').includes(norm(par.value))||norm(d.orig).startsWith(norm(par.value)+' - '))&&(!f||String(d.status)===f||f==='all'&&d.status||d.change.includes(f)&&['lugar','parroquia','renomeado'].includes(f)||['check','nig','agu'].includes(f)&&d[f]))
 for(let el of [par,typ,dif,spatial])el.classList.toggle('active',!!el.value)
 $('.totals').innerHTML='<strong>'+results.length+(results.length===1?' elemento':' elementos')+'</strong><span>'+results.filter(d=>d.ll).length+' no mapa</span>'
 list.replaceChildren();list.scrollTop=0
 for(let d of results){
 let b=document.createElement('button');b.className='row'
 b.innerHTML=dot(d.status)+'<div><em>'+d.ga+'</em><strong>'+d.title+'</strong><small>'+d.f+' · '+d.kind+(d.ll?'':' · Sen coordenadas')+'</small>'+(d.diff?'<div class=conflict>! '+geoLabel(d)+' · Diverxe de '+discrepancy(d)+'</div>':'')+'</div><i>'+icon('next')+'</i>';b.onclick=()=>show(d);b.title=labels[d.status];list.append(b)
 }
 if(!results.length)list.innerHTML='<p class="empty">Sen resultados. Proba a limpar os filtros.</p>'
 id('legend').innerHTML=labels.map((s,i)=>'<button class="'+(String(i)===f?'on':'')+'">'+dot(i)+s+'</button>').join('')
 Array.from(id('legend').children).forEach((b,i)=>b.onclick=()=>{dif.value=f===String(i)?'':i;render();if(i===3)listing(true)})
 listing(document.body.classList.contains('listing'));card.hidden=true;selected=null;frame();draw()
}
id('clear').onclick=()=>{q.value=par.value=typ.value=dif.value=spatial.value='';render()}
alerts.onclick=()=>{spatial.value=spatial.value==='diff'?'':'diff';render();if(!results.length)listing(true)}
 L.DomEvent.disableClickPropagation(alerts)
 spatial.onchange=render
 q.oninput=render;par.onchange=typ.onchange=dif.onchange=render
id('info').onclick=()=>$('dialog').showModal();$('dialog button').onclick=()=>$('dialog').close()
document.onkeydown=e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]'))closeCard()}
render();map.on('zoomend',draw);localBase()
const panel=$('.overlays'),borders=id('bounds'),protection=id('protect')
L.DomEvent.disableClickPropagation(panel)
map.createPane('parishes').style.zIndex=370
map.createPane('zones').style.zIndex=380
const popupOpt={maxWidth:255,maxHeight:175,autoPanPaddingTopLeft:[15,165],autoPanPaddingBottomRight:[15,innerWidth<=760?175:110]}
function sourceLink(url){return '<a href="'+url+'" target="_blank" rel="noopener">Xunta de Galicia · Fonte oficial</a>'}
const boundaries=L.geoJSON([...freguesias,...neighbours],{pane:'parishes',smoothFactor:0,style:{weight:2.4,color:'#16489f',dashArray:'7 4',fillOpacity:0},onEachFeature:(f,l)=>{
 const t=f.properties.name
 l.bindTooltip(t,{sticky:true,direction:'top'}).bindPopup('<strong>'+t+'</strong><br>Parroquia · '+f.properties.code+'<br>Febreiro de 2026<br>'+sourceLink('https://ideg.xunta.gal/servizos/rest/services/LimitesAdministrativos/LimitesAdministrativos/MapServer/18'),popupOpt)
}})
const areas=L.geoJSON(contornos,{pane:'zones',smoothFactor:0,style:{color:'#9c245c',weight:2.2,fillColor:'#f93f89',fillOpacity:.22},onEachFeature:(f,l)=>{
 const p=f.properties,el=document.createElement('div')
 el.innerHTML='<strong>'+(p.bic?'BIC · '+p.bic:'Contorno do catálogo')+'</strong><br>PBA · Decembro de 2026<p>'+(p.bic?'Identificado polo código arqueolóxico.':'Asociación espacial. '+(p.other?'Inclúe tamén outros tipos de bens. ':'')+'O polígono pode incluír varios xacementos.')+'</p>'+sourceLink('https://ideg.xunta.gal/servizos/rest/services/PBA/Afeccions_PatrimonioCultural/MapServer/'+(p.bic?9:12))
 for(let code of p.codes){
 const d=data.find(x=>x.ga===code),link=document.createElement('button')
 link.className='zoneLink';link.textContent=code+' · '+d.title;link.onclick=()=>{map.closePopup();show(d)};el.append(link)
 }
 l.bindPopup(el,popupOpt)
}})
function focusZone(f){
 const layer=areas.getLayers().find(l=>l.feature===f)
 map.closePopup();map.fitBounds(layer.getBounds(),{paddingTopLeft:[32,170],paddingBottomRight:[32,innerWidth<=760?165:90],maxZoom:18,animate:false})
}
function syncLayers(){
 if(!borders.checked)clearGuide()
 map.closePopup()
 for(const [input,layer] of [[borders,boundaries],[protection,areas]]){
 if(input.checked)layer.addTo(map);else layer.remove()
 }
 id('map').classList.toggle('hasGeo',borders.checked||protection.checked)
}
borders.checked=true; borders.onchange=protection.onchange=syncLayers
syncLayers()
