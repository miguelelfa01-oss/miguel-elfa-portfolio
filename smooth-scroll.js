// Lenis enhances wheel/anchor scrolling; touch and reduced motion remain native.
(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');let instance=null;
 // One wheel response everywhere; soften unusually large packets without changing direction.
 function softenWheel(input){
  if(!input.event.type.includes('wheel')||input.event.ctrlKey)return;
  input.deltaY=140*Math.tanh(input.deltaY/140);
 }
 function sync(){
  const enabled=!reduced.matches&&!document.hidden&&!document.body.classList.contains('quote-entering');
  if(!enabled){instance?.destroy();instance=null;return}
  if(!instance&&typeof Lenis==='function')instance=new Lenis({autoRaf:true,lerp:.22,wheelMultiplier:.45,virtualScroll:softenWheel,smoothWheel:true,syncTouch:false,anchors:{duration:.65},stopInertiaOnNavigate:true,respectReducedMotion:true});
 }
 // Gallery focus and view changes must cancel momentum before moving instantly.
 window.portfolioScrollTo=top=>{if(instance)instance.scrollTo(top,{immediate:true,force:true});else scrollTo({top,behavior:'instant'})};
 new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});
 reduced.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
 addEventListener('pagehide',()=>{instance?.destroy();instance=null});addEventListener('pageshow',sync);sync();
})();
