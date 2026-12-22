(()=>{
const all=s=>[...document.querySelectorAll(s)],one=s=>document.querySelector(s),pt=document.documentElement.lang.startsWith('pt');
function show(n){
 all('[data-read]').forEach((b,i)=>b.setAttribute('aria-pressed',i===n));
 all('[data-story]').forEach((b,i)=>b.hidden=i!==n)
}
all('[data-read]').forEach((b,i)=>b.onclick=()=>show(i));
all('.hn a').forEach(b=>b.onclick=()=>show(+b.dataset.go));
const seen=[[2,3,4],[1,3],[1,2,4,5,7],[1,2,3,5,6,7],[1,2,3,4,6,7],[5,7],[5,6]],r=['I','II','III','IV','V','VI','VII'];
function select(n){
all('[data-sx]').forEach((b,i)=>b.setAttribute('aria-pressed',n===i));
all('[data-sym]').forEach((b,i)=>b.setAttribute('fill',i===n?'#ac5121':seen[n].includes(i+1)?'#146454':'#c6cfc6'));
let id='GA36017'+(127+n);
one('#hread').innerHTML='<b>'+r[n]+' · '+seen[n].length+'/6</b> — '+seen[n].map(j=>r[j-1]).join(', ')+'<br><a href="#'+id+'">'+(pt?'Consultar a ficha':'Consultar a ficha')+' '+r[n]+'</a>';
one('#hread a').onclick=()=>{document.getElementById(id).open=true}
}
all('[data-sx]').forEach((b,i)=>b.onclick=()=>select(i));select(3);show(0);
all('video.fadefirst').forEach(v=>v.addEventListener('play',()=>v.classList.remove('fadefirst'),{once:true}));
})();
