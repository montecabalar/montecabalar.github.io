(()=>{
const hero=document.querySelector('.front');
let queued=false;
function dock(){
 document.body.classList.toggle('mc-at-top',hero.getBoundingClientRect().bottom>innerHeight-175);
 document.body.classList.toggle('mc-scrolled',scrollY>70);
 queued=false
}
function refresh(){if(!queued){queued=true;requestAnimationFrame(dock)}}
window.addEventListener('scroll',refresh,{passive:true});window.addEventListener('resize',refresh);dock();
})();
