// Native vertical scrolling moves complete project frames horizontally.
(()=>{
 const gallery=document.querySelector('.projects-gallery');if(!gallery)return;
 const pin=gallery.querySelector('.projects-pin'),viewport=gallery.querySelector('.projects-viewport'),track=gallery.querySelector('.projects-track');
 const slides=[...track.querySelectorAll('.project-slide')],buttons=[...gallery.querySelectorAll('[data-project]')],count=gallery.querySelector('.project-count');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');let travel=0,inset=80,horizontal=false,frame=0,stops=[],anchors=[],hold=0,lastDistance=null,selected=-1;
 const pace=1.2;
 // A brief scroll plateau keeps each complete frame readable before it moves.
 function distanceAt(progress){
  for(let i=0;i<stops.length;i++){
   if(progress<=anchors[i]+hold)return stops[i];
   if(i<stops.length-1&&progress<anchors[i+1])return stops[i]+(progress-anchors[i]-hold)/pace;
  }
  return travel;
 }
 function select(index){if(index===selected)return;selected=index;buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));count.textContent=String(index+1).padStart(2,'0')+' / '+String(slides.length).padStart(2,'0')}
 function paint(){frame=0;if(!horizontal)return;const distance=distanceAt(Math.max(0,inset-gallery.getBoundingClientRect().top));if(distance===lastDistance)return;lastDistance=distance;track.style.transform='translate3d('+(-distance)+'px,0,0)';let active=0;stops.forEach((stop,i)=>{if(Math.abs(stop-distance)<Math.abs(stops[active]-distance))active=i});select(active)}
 function schedule(){if(!frame)frame=requestAnimationFrame(paint)}
 function go(index){if(horizontal){const top=gallery.getBoundingClientRect().top+scrollY-inset+anchors[index]+hold/2;window.portfolioScrollTo(top);paint()}else{window.portfolioScrollTo(slides[index].getBoundingClientRect().top+scrollY-inset-16);select(index)}}
 function layout(){lastDistance=null;inset=document.querySelector('header').offsetHeight;horizontal=((innerWidth>=900&&innerHeight>500)||(innerWidth>=640&&innerHeight>620))&&!reduced.matches;document.documentElement.dataset.projectGallery=horizontal?'horizontal':'stacked';gallery.style.setProperty('--gallery-inset',inset+'px');const viewportStyle=getComputedStyle(viewport),contentWidth=viewport.clientWidth-(parseFloat(viewportStyle.paddingLeft)||0)-(parseFloat(viewportStyle.paddingRight)||0);gallery.style.setProperty('--project-width',Math.max(0,contentWidth-16)+'px');track.style.transform='none';
  if(horizontal){const origin=slides[0].offsetLeft;stops=slides.map(slide=>slide.offsetLeft-origin);travel=stops.at(-1)||0;hold=Math.min(360,Math.max(220,innerHeight*.42));anchors=stops.map((stop,i)=>stop*pace+i*hold);gallery.style.height=(pin.offsetHeight+travel*pace+slides.length*hold)+'px'}else{gallery.style.height='auto';travel=0;anchors=[];select(0)}paint();
 }
 buttons.forEach(button=>button.addEventListener('click',()=>go(Number(button.dataset.project))));
 gallery.addEventListener('focusin',event=>{const slide=event.target.closest('.project-slide');if(!slide||!horizontal)return;const target=event.target.getBoundingClientRect(),view=viewport.getBoundingClientRect();if(target.left<view.left+6||target.right>view.right-6)go(slides.indexOf(slide))});
 if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{if(horizontal)return;const visible=entries.filter(e=>e.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio);if(visible.length)select(slides.indexOf(visible[0].target))},{threshold:[.15,.5]});slides.forEach(slide=>observer.observe(slide))}
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',layout);reduced.addEventListener('change',layout);layout();
})();
