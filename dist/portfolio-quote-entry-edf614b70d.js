(()=>{
 const key='miguel-quote-entry-v1',force=new URLSearchParams(location.search).has('entrance');
 let seen=false;try{seen=sessionStorage.getItem(key)==='seen'}catch{}
 if(seen&&!force)return;
 const entry=document.createElement('div');entry.className='quote-entry is-paused';entry.setAttribute('role','dialog');entry.setAttribute('aria-modal','true');entry.setAttribute('aria-label','Opening quote. Press Escape or Tab to continue.');entry.tabIndex=-1;
 const japanese=document.createElement('p');japanese.className='quote-japanese';japanese.lang='ja';japanese.setAttribute('aria-label','継続は力なり');
 [...'継続は力なり'].forEach((glyph,i)=>{const span=document.createElement('span');span.className='quote-glyph';span.textContent=glyph;span.style.setProperty('--i',i);span.setAttribute('aria-hidden','true');japanese.append(span)});
 japanese.insertAdjacentHTML('beforeend','<span class="quote-complete" aria-hidden="true"><span>継続</span>は<em>力</em>なり</span>');entry.append(japanese);entry.insertAdjacentHTML('beforeend','<div class="quote-meaning"><p><span class="quote-phrase">Continuance</span> <span class="quote-phrase">is</span> <em class="quote-phrase">power.</em></p></div><span class="quote-signature" aria-label="Miguel Elfa"><span>MIGUEL</span><span>ELFA</span></span>');
 const echoes=document.createElement('div');echoes.className='quote-echoes';echoes.setAttribute('aria-hidden','true');
 ['left','right'].forEach(side=>{const edge=document.createElement('div');edge.className='quote-edge '+side;[...'継続は力なり'].forEach((glyph,i)=>{const beat=document.createElement('span');beat.textContent=glyph;beat.style.setProperty('--i',i);edge.append(beat)});echoes.append(edge)});entry.prepend(echoes);
 const previousFocus=document.activeElement;
 const background=[...document.querySelectorAll('body > header,body > main,body > footer')].map(element=>({element,inert:element.inert}));
 document.body.append(entry);document.body.classList.add('quote-entering');
 background.forEach(({element})=>{element.inert=true});entry.focus({preventScroll:true});
 let closing=false,ready=false,frame=0,lastFrame=null,elapsed=0,hold=null;
 const preference=matchMedia('(prefers-reduced-motion: reduce)');
 const finalPhrase=entry.querySelector('.quote-meaning .quote-phrase:last-child');
 function completed(event){if(event.target===finalPhrase&&hold===null)hold=0}
 function visibility(){entry.classList.toggle('is-paused',!ready||document.hidden);lastFrame=null}
 // Count visible frames, not time spent loading, blocked or in a background tab.
 function tick(now){
  if(closing)return;
  const delta=lastFrame===null?0:Math.min(now-lastFrame,100);lastFrame=now;
  if(ready&&!document.hidden){
   elapsed+=delta;
   if(hold!==null)hold+=delta;
   if((preference.matches&&elapsed>=1200)||(hold!==null&&hold>=150)||elapsed>=6000){finish();return}
  }
  frame=requestAnimationFrame(tick);
 }
 entry.addEventListener('animationend',completed);
 document.addEventListener('visibilitychange',visibility);
 function finish(keyboard=false){if(closing)return;closing=true;cancelAnimationFrame(frame);clearTimeout(fontTimeout);entry.removeEventListener('animationend',completed);document.removeEventListener('visibilitychange',visibility);try{sessionStorage.setItem(key,'seen')}catch{}const reduced=preference.matches;
 const signature=entry.querySelector('.quote-signature'),target=document.querySelector('header .brand');
 if(!reduced&&target){const from=signature.getBoundingClientRect(),to=target.getBoundingClientRect();const font=getComputedStyle(signature);const size=parseFloat(font.fontSize);const endSize=parseFloat(getComputedStyle(target).fontSize);document.body.classList.add('quote-handoff');signature.classList.add('quote-signature-flight');signature.style.left=from.left+'px';signature.style.top=from.top+'px';signature.style.fontSize=size+'px';document.body.append(signature);signature.animate([{transform:'translate(0,0) scale(1)'},{transform:'translate('+(to.left+3-from.left)+'px,'+(to.top+5-from.top)+'px) scale('+(endSize/size)+')'}],{duration:550,easing:'cubic-bezier(.76,0,.24,1)',fill:'forwards'});setTimeout(()=>{signature.remove();document.body.classList.remove('quote-handoff')},560)}
 entry.classList.add('is-leaving');entry.setAttribute('aria-hidden','true');entry.removeAttribute('aria-modal');document.body.classList.remove('quote-entering');
 background.forEach(({element,inert})=>{element.inert=inert});
 const focusTarget=previousFocus&&previousFocus!==document.body&&previousFocus.isConnected?previousFocus:keyboard?document.querySelector('header .brand'):null;
 if(focusTarget)focusTarget.focus({preventScroll:true});else entry.blur();
 setTimeout(()=>entry.remove(),reduced?220:600);document.removeEventListener('keydown',escape)}
 function escape(event){if(event.key==='Escape'||event.key==='Tab'){event.preventDefault();finish(true)}}
 document.addEventListener('keydown',escape);
 // Give the quote font a bounded chance to load before releasing its first frame.
 let fontTimeout;
 const fontReady=document.fonts?document.fonts.load('500 48px "Noto Serif JP"','継続は力なり').catch(()=>{}):Promise.resolve();
 Promise.race([fontReady,new Promise(resolve=>{fontTimeout=setTimeout(resolve,1500)})]).then(()=>{
  clearTimeout(fontTimeout);
  if(closing)return;
  frame=requestAnimationFrame(()=>{
   if(closing)return;
   ready=true;visibility();frame=requestAnimationFrame(tick);
  });
 });
})();
