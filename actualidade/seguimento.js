(()=>{
const c=document.querySelector('#actualidade'),filters=c.querySelectorAll('button'),items=c.querySelectorAll('[data-kind]');
filters.forEach((b,i)=>b.onclick=()=>{
 filters.forEach(a=>a.setAttribute('aria-pressed',String(a===b)));
 let n=0;
 items.forEach(item=>{item.hidden=i!==0&&item.dataset.kind!==String(i);if(!item.hidden)n++});
 c.querySelector('output').textContent=n+' / '+items.length;
});
})();
