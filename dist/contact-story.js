(()=>{
 const section=document.querySelector('.contact-story');if(!section)return;
 const pin=section.querySelector('.contact-story-pin'),question=section.querySelector('h2'),links=section.querySelector('.contact-story-final'),skip=section.querySelector('.contact-story-skip');
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const canvas=section.querySelector('canvas'),ctx=canvas.getContext('2d');
 const text=question.textContent;question.setAttribute('aria-label',text);question.textContent='';
 const letters=[],letterStates=[];
 for(const word of text.split(' ')){
  const group=document.createElement('span');group.style.whiteSpace='nowrap';group.setAttribute('aria-hidden','true');
  for(const char of word){const mask=document.createElement('span'),letter=document.createElement('span');mask.className='contact-letter-mask';letter.className='contact-letter';letter.textContent=char;mask.append(letter);group.append(mask);letters.push(letter)}
  question.append(group,document.createTextNode(' '));
 }
 let frame=0,visible=false,inset=88,distance=1,width=0,height=0,pointsA=[],pointsB=[],last=-1;
 const cache=new Map(),clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{const t=clamp(x);return t*t*(3-2*t)};
 function set(name,value){if(cache.get(name)===value)return;cache.set(name,value);section.style.setProperty(name,value)}
 function sample(lines,size){
  const sample=document.createElement('canvas');sample.width=width;sample.height=height;const pen=sample.getContext('2d');
  pen.font='700 '+size+'px Space, sans-serif';pen.textAlign='center';pen.fillStyle='white';
  lines.forEach((line,i)=>pen.fillText(line,width/2,height/2+(i-(lines.length-1)/2)*size*1.35));
  const data=pen.getImageData(0,0,width,height).data,points=[];
  for(let y=0;y<height;y+=5)for(let x=0;x<width;x+=5)if(data[(y*width+x)*4+3]>120)points.push({x,y});
  const stride=Math.max(1,Math.ceil(points.length/420));return points.filter((_,i)=>i%stride===0);
 }
 function measure(){
  inset=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-height'))||88;distance=Math.max(1,section.offsetHeight-(innerHeight-inset));
  if(reduced.matches)return;
  width=Math.min(960,Math.round(pin.clientWidth));height=Math.min(600,Math.round(pin.clientHeight));if(!width||!height)return;
  canvas.width=width;canvas.height=height;
  pointsA=sample(['Something','in mind?'],Math.min(width*.105,76));
  pointsB=sample(width<500?['An idea, an opportunity,','or something I could','learn from.','I’d like to hear it.']:['An idea, an opportunity,','or something I could learn from.','I’d like to hear it.'],Math.min(width*.048,28));last=-1;request();
 }
 function paint(){
  frame=0;if(!visible||document.hidden||reduced.matches)return;
  const p=clamp((inset-section.getBoundingClientRect().top)/distance);if(p===last)return;last=p;
  set('--path-offset',100*(1-clamp(.035+p*.965)));
  letters.forEach((letter,i)=>{const t=ease((p-i*.004)/.055);if(letterStates[i]===t)return;letterStates[i]=t;letter.style.setProperty('--letter-rise',110*(1-t)+'%');letter.style.setProperty('--letter-opacity',t)});
  set('--question-opacity',1-ease((p-.23)/.055));
  set('--message-opacity',ease((p-.43)/.065)*(1-ease((p-.59)/.05)));set('--message-y',8*(1-ease((p-.43)/.065))+'px');
  set('--then-opacity',ease((p-.63)/.025)*(1-ease((p-.69)/.025)));set('--then-y',12*(1-ease((p-.63)/.025))+'px');
  const enter=ease((p-.72)/.10);set('--final-opacity',ease((p-.71)/.025));set('--lets-x',-65*(1-enter)+'vw');set('--talk-x',65*(1-enter)+'vw');set('--title-scale',1+.4*(1-enter));
  set('--portrait-opacity',ease((p-.76)/.075));set('--portrait-y',24*(1-ease((p-.76)/.075))+'px');
  const shine=clamp((p-.83)/.07);set('--shine-x',(-150+300*shine)+'%');set('--shine-opacity',shine>0&&shine<1?.8:0);
  const reveal=ease((p-.9)/.055);set('--links-opacity',reveal);set('--links-y',12*(1-reveal)+'px');links.inert=p<.9;
  if(ctx){ctx.clearRect(0,0,width,height);if(p>.23&&p<.49&&pointsA.length&&pointsB.length){
   const t=clamp((p-.23)/.26),blend=ease((t-.16)/.68),scatter=Math.sin(Math.PI*t),alpha=Math.min(1,t*8,(1-t)*8);
   for(let i=0;i<Math.max(pointsA.length,pointsB.length);i++){const a=pointsA[i%pointsA.length],b=pointsB[i%pointsB.length],angle=i*2.39996;
    ctx.fillStyle=i%3?'rgba(195,112,255,'+alpha+')':'rgba(245,239,255,'+alpha+')';ctx.fillRect(a.x+(b.x-a.x)*blend+Math.cos(angle)*scatter*40,a.y+(b.y-a.y)*blend+Math.sin(angle)*scatter*35,2,2);
   }
  }}
 }
 function request(){if(!frame)frame=requestAnimationFrame(paint)}
 function sync(){section.classList.toggle('is-enhanced',!reduced.matches);links.inert=!reduced.matches;if(reduced.matches){if(frame)cancelAnimationFrame(frame);frame=0;ctx?.clearRect(0,0,width,height)}else measure()}
 skip.addEventListener('click',()=>{window.portfolioScrollTo(section.getBoundingClientRect().top+scrollY-inset+distance*.98);request()});
 new IntersectionObserver(entries=>{visible=entries.some(e=>e.isIntersecting);if(visible)request()}).observe(section);
 addEventListener('scroll',request,{passive:true});addEventListener('resize',measure,{passive:true});document.addEventListener('visibilitychange',request);reduced.addEventListener('change',sync);document.fonts?.ready.then(measure);sync();
})();
