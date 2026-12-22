(()=>{
const c=document.querySelector('#coleccion'),q=c.querySelector('input'),out=c.querySelector('output'),bs=[...c.querySelectorAll('button')],cards=[...c.querySelectorAll('.dc-entry')],pt=document.documentElement.lang.startsWith('pt');
const norm=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const texts=cards.map(a=>norm(a.textContent+' '+a.dataset.tags));
let tab='0';
function render(){
 let n=0;const words=norm(q.value.trim()).split(/\s+/);
 cards.forEach((a,i)=>{a.hidden=!(a.dataset.cat.includes(tab)&&words.every(w=>texts[i].includes(w)));if(!a.hidden)n++});
 bs.forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===tab));
 out.textContent=n?n+' / '+cards.length+(pt?' recursos · ':' recursos · ')+bs[+tab].textContent:(pt?'Sem resultados. Experimente outro termo ou escolha Todos.':'Sen resultados. Proba outro termo ou escolle Todos.');
}
bs.forEach(b=>b.onclick=()=>{tab=b.dataset.tab;if(tab==='0')q.value='';render()});
q.addEventListener('input',render);render();
})();
