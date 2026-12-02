// One compact process section; visitors control its three steps.
const stage=document.querySelector('.visual-stage'),media=matchMedia('(prefers-reduced-motion:reduce)');
const model=document.createElement('aside');model.id='interface-model';model.className='process-board';model.setAttribute('aria-label','My project process');model.innerHTML='<div class="process-board-heading"><span>From a rough idea</span><span class="process-step-count">01 / 03</span></div><h3>Make it useful.</h3><div class="process-route" role="group" aria-label="Explore my process"><button type="button" data-process="0" aria-pressed="true"><span class="process-number">01</span><span><strong>Shape the idea</strong><small>Start with an everyday problem.</small></span><span class="process-dot" aria-hidden="true"></span></button><button type="button" data-process="1" aria-pressed="false"><span class="process-number">02</span><span><strong>Design &amp; build</strong><small>Choose the flow. Build with AI.</small></span><span class="process-dot" aria-hidden="true"></span></button><button type="button" data-process="2" aria-pressed="false"><span class="process-number">03</span><span><strong>Test &amp; refine</strong><small>Try it. Find friction. Improve it.</small></span><span class="process-dot" aria-hidden="true"></span></button></div><p class="process-board-detail" aria-live="polite">I define what the project should help someone do before choosing how it looks.</p>';
stage.prepend(model);
const processNotes=['I define what the project should help someone do before choosing how it looks.','I direct the layout and interactions, then use AI to help implement and improve them.','I click through the flows, review what feels confusing, and refine the result.'];
function chooseProcess(index){model.querySelectorAll('[data-process]').forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));model.querySelector('.process-step-count').textContent='0'+(index+1)+' / 03';model.querySelector('.process-board-detail').textContent=processNotes[index];model.style.setProperty('--process-progress',index/2)}
model.querySelectorAll('[data-process]').forEach(button=>button.addEventListener('click',()=>chooseProcess(Number(button.dataset.process))));
let queued=false;
function paint(){queued=false;document.querySelector('.opening').style.setProperty('--intro',media.matches?0:Math.min(1,scrollY/innerHeight))}
function requestPaint(){if(!queued){queued=true;requestAnimationFrame(paint)}}
function measureStory(){const inset=document.querySelector('header').offsetHeight+'px';document.documentElement.style.setProperty('--header-height',inset);requestPaint()}
addEventListener('scroll',requestPaint,{passive:true});addEventListener('resize',measureStory);media.addEventListener('change',requestPaint);measureStory();

// Brief tactile feedback without delaying anchor navigation.
document.querySelectorAll('header nav a,.enter,.chapter-nav a,.social a,summary').forEach(control=>control.addEventListener('click',()=>{if(media.matches)return;control.animate([{transform:'translateY(0)'},{transform:'translateY(2px)',offset:.35},{transform:'translateY(0)'}],{duration:240,easing:'cubic-bezier(.16,1,.3,1)'});}));


