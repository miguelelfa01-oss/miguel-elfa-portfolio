// Both screenshots remain available without JS; phones get one readable view at a time.
(()=>{
 const phone=matchMedia('(max-width:639px)');
 document.querySelectorAll('.project-media').forEach((media,index)=>{
  const figures=[...media.querySelectorAll('figure')];if(figures.length!==2)return;
  const controls=document.createElement('div');controls.className='preview-switch';controls.setAttribute('role','group');controls.setAttribute('aria-label','Screenshot view for '+media.closest('article').querySelector('h3').textContent);
  let selected=0;
  const buttons=['Desktop','Mobile'].map((label,i)=>{const button=document.createElement('button');button.type='button';button.textContent=label;figures[i].id='project-preview-'+index+'-'+i;button.setAttribute('aria-controls',figures[i].id);button.addEventListener('click',()=>{const position=scrollY;selected=i;update();scrollTo({top:position,behavior:'instant'});requestAnimationFrame(()=>scrollTo({top:position,behavior:'instant'}))});controls.append(button);return button});
  function update(){controls.hidden=!phone.matches;figures.forEach((figure,i)=>{figure.hidden=phone.matches&&i!==selected;buttons[i].setAttribute('aria-pressed',String(i===selected))})}
  media.prepend(controls);phone.addEventListener('change',update);update();
 });
})();
