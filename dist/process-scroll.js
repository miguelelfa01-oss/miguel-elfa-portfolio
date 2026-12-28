// One seek at a time. Scroll always controls time; the film never autoplays.
(()=>{
 const section=document.querySelector('.process-film');
 const video=section?.querySelector('video');
 if(!video)return;
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const hint=section.querySelector('.process-film-hint');
 const phrases=[...section.querySelectorAll('[data-film-phase]')];
 const phraseStyles=phrases.map(()=>new Map());
 let queued=0,inRange=false,loaded=false;
 let headerInset=80,scrollDistance=1;
 const clamp=value=>Math.max(0,Math.min(1,value));
 function measure(){
  headerInset=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-height'))||80;
  scrollDistance=Math.max(1,section.offsetHeight-(innerHeight-headerInset));
 }
 function progress(){
  return clamp((headerInset-section.getBoundingClientRect().top)/scrollDistance);
 }
 function seek(){
  queued=0;
  if(reduced.matches||document.hidden||!loaded||!inRange)return;
  const position=progress();
  const smooth=value=>{const t=clamp(value);return t*t*(3-2*t)};
  const starts=[-.04,.34,.71],ends=[.28,.65,2];
  phrases.forEach((phrase,index)=>{
   const set=(name,value)=>{if(phraseStyles[index].get(name)===value)return;phraseStyles[index].set(name,value);phrase.style.setProperty(name,value)};
   const start=starts[index],exit=smooth((position-ends[index])/.06);
   const first=smooth((position-start)/.08),second=smooth((position-start-.025)/.08);
   set('--phrase-opacity',(index===0?1:smooth((position-start)/.025))*(1-exit));
   set('--phrase-y',(-12*exit)+'px');
   set('--first-word-y',(110*(1-first))+'%');
   set('--second-word-y',(110*(1-second))+'%');
   set('--word-skew',(5*(1-first))+'deg');
   set('--note-opacity',smooth((position-start-.055)/.055));
   set('--note-y',(8*(1-smooth((position-start-.055)/.055)))+'px');
  });
  if(video.seeking)return;
  const lastFrame=Math.max(0,video.duration-1/24);
  const target=Math.round(position*lastFrame*24)/24;
  if(Math.abs(video.currentTime-target)>=1/48)video.currentTime=target;
 }
 function requestSeek(){if(!queued)queued=requestAnimationFrame(seek)}
 function load(){
  if(reduced.matches||video.getAttribute('src'))return;
  video.src=video.dataset.src;video.load();
 }
 function syncPreference(){
  // Reserve the scroll distance before loading so a fast arrival cannot shift Contact.
  section.classList.toggle('is-scroll-ready',!reduced.matches);
  if(reduced.matches){if(queued)cancelAnimationFrame(queued);queued=0;video.pause();video.removeAttribute('src');video.load();loaded=false;}
  else if(inRange)load();
  measure();
  requestSeek();
 }
 video.addEventListener('loadeddata',()=>{
  if(!Number.isFinite(video.duration)||video.duration<=0)return;
  loaded=true;section.classList.toggle('is-scroll-ready',!reduced.matches);measure();requestSeek();
 });
 video.addEventListener('seeked',requestSeek);
 video.addEventListener('error',()=>{
  loaded=false;section.classList.remove('is-scroll-ready');
  hint.textContent='Video unavailable. My process is described above.';
  hint.style.visibility='visible';
 });
 const observer=new IntersectionObserver(entries=>{
  inRange=entries.some(entry=>entry.isIntersecting);
  if(inRange){load();requestSeek();}
 },{rootMargin:'600px 0px'});
 observer.observe(section);
 addEventListener('scroll',requestSeek,{passive:true});
 addEventListener('resize',()=>{measure();requestSeek()},{passive:true});
 document.addEventListener('visibilitychange',requestSeek);
 addEventListener('pageshow',()=>{measure();requestSeek()});
 reduced.addEventListener('change',syncPreference);
 syncPreference();
})();
