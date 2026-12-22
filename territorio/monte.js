(()=>{
const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],menu=q('.tmenu'),nav=q('#mc-nav'),home=q('.mc-return-main'),burger=q('#mc-head button');
const clean=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function filter(){
 let n=0,key=clean(q('#tn').value.trim()),group=q('#tg').value;
 all('[data-gr]').forEach(a=>{a.hidden=!!((group&&group!==a.dataset.gr)||!clean(a.textContent).includes(key));if(!a.hidden)n++});
 q('#tc').textContent=n+(n===1?' nome':' nomes');q('#nomes').scrollTop=0
}
q('#tn').oninput=q('#tg').onchange=filter;q('#clear-t').onclick=()=>{q('#tg').value=q('#tn').value='';filter()};filter();
menu.querySelector('summary').onclick=e=>e.stopPropagation();
all('.tmenu a').forEach(el=>el.onclick=()=>{q('#tg').value=el.dataset.cat||'';q('#tn').value='';filter();menu.open=false})
document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu.open=false})
function back(){menu.open=false;nav.scrollTop=0;window.scrollTo({top:0,behavior:'instant'});if(burger.offsetWidth){burger.setAttribute('aria-expanded','true');burger.focus({preventScroll:true})}else nav.querySelector('a').focus({preventScroll:true})}
home.onclick=e=>{e.preventDefault();e.stopPropagation();history.replaceState(null,'','#mc-head');back()}
if(location.hash==='#mc-head')back();
function move(k){
 all('[data-mir]').forEach(a=>a.setAttribute('aria-pressed',String(a.dataset.mir===k)));
 all('[data-vista]').forEach(a=>a.hidden=a.dataset.vista!==k);
 all('[data-pf]').forEach(a=>a.style.display=a.dataset.pf===k?'':'none')
}
all('[data-mir]').forEach(a=>{a.onclick=()=>move(a.dataset.mir);if(a.tagName==='g')a.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();a.onclick()}}})
all('[data-mwind]').forEach(a=>a.onclick=()=>all('#wi tbody tr')[+a.dataset.mwind].querySelector('button').click())
move('1')
})();
(()=>{const viewer=document.querySelector('#mc-view'),back=document.querySelector('.mc-return-main');
new MutationObserver(()=>{if(viewer.open)viewer.appendChild(back);else document.body.appendChild(back)}).observe(viewer,{attributes:true,attributeFilter:['open']});
back.addEventListener('click',()=>{if(viewer.open)viewer.close()},true)
})();
