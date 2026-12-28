// Shared intro and navigation feedback; process film owns its own motion.
const media=matchMedia('(prefers-reduced-motion:reduce)');
const opening=document.querySelector('.opening');let queued=false,lastIntro=-1;
function paint(){queued=false;if(!opening)return;const next=media.matches?0:Math.min(1,scrollY/innerHeight);if(next===lastIntro)return;lastIntro=next;opening.style.setProperty('--intro',next)}
function requestPaint(){if(!queued){queued=true;requestAnimationFrame(paint)}}
function measureStory(){const inset=document.querySelector('header').offsetHeight+'px';document.documentElement.style.setProperty('--header-height',inset);requestPaint()}
addEventListener('scroll',requestPaint,{passive:true});addEventListener('resize',measureStory);media.addEventListener('change',requestPaint);measureStory();

// Brief tactile feedback without delaying anchor navigation.
document.querySelectorAll('header nav a,.enter,.chapter-nav a,.social a,summary').forEach(control=>control.addEventListener('click',()=>{if(media.matches)return;control.animate([{transform:'translateY(0)'},{transform:'translateY(2px)',offset:.35},{transform:'translateY(0)'}],{duration:240,easing:'cubic-bezier(.16,1,.3,1)'});}));



