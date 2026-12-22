(()=>{const root=document.querySelector('#roteiros'),all=s=>root.querySelectorAll(s);
function visit(i){
all('[data-stop]').forEach(a=>a.setAttribute('aria-pressed',String(a.dataset.stop===i)));
all('[data-peak]').forEach(a=>a.classList.toggle('on',a.dataset.peak===i));
all('[data-rt]').forEach(a=>a.hidden=a.dataset.rt!==i);
}
all('[data-stop]').forEach(a=>{a.onclick=()=>visit(a.dataset.stop);
if(a.tagName==='g')a.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();a.onclick()}}});
all('[data-view]').forEach(a=>a.onclick=()=>document.querySelectorAll('#wi tbody tr')[+a.dataset.view].querySelector('button').click());
visit('1')})();
