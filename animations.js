/* Inclinaison 3D à la souris ; désactivée avec mouvement réduit. */
if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&matchMedia('(pointer:fine)').matches){
 document.addEventListener('pointermove',e=>{const panel=e.target.closest('[data-tilt]');if(!panel)return;const object=panel.querySelector('.folio-object');const r=panel.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;object.style.animation='none';object.style.transform=`rotateY(${x*30}deg) rotateX(${-y*22}deg) rotateZ(-5deg)`;});
 document.addEventListener('pointerout',e=>{const panel=e.target.closest('[data-tilt]');if(!panel||panel.contains(e.relatedTarget))return;const object=panel.querySelector('.folio-object');object.style.transform='';object.style.animation='';});
}
