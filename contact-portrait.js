// A cropped, alpha-sampled portrait. Animate only during hover and settling.
(()=>{
 const figure=document.querySelector('.contact-particle-portrait'),image=figure?.querySelector('img');if(!image)return;
 const reduced=matchMedia('(prefers-reduced-motion:reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)');
 const canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');figure.append(canvas);
 const ctx=canvas.getContext('2d'),sample=document.createElement('canvas'),pen=sample.getContext('2d',{willReadFrequently:true});if(!ctx||!pen)return;
 let pixels=[],step=1,width=0,height=0,frame=0,pointer=null,visible=false,touchFrames=0;
 function render(){ctx.clearRect(0,0,width,height);for(const p of pixels){ctx.fillStyle=p.color;ctx.fillRect(p.x+p.dx,p.y+p.dy,p.size,p.size)}}
 function stop(){if(frame)cancelAnimationFrame(frame);frame=0;pointer=null;touchFrames=0;for(const p of pixels){p.dx=p.dy=0}render()}
 function build(){
  if(!image.naturalWidth)return;stop();width=figure.clientWidth;height=figure.clientHeight;if(!width||!height)return;
  const ratio=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);
  const cols=Math.min(180,Math.max(100,Math.round(width/1.8))),rows=Math.round(cols*height/width);sample.width=cols;sample.height=rows;
  // Keep head and folded arms; discard the lower jacket, preserving source alpha.
  pen.drawImage(image,0,0,image.naturalWidth,image.naturalHeight*.85,0,0,cols,rows);
  const data=pen.getImageData(0,0,cols,rows).data;step=width/cols;pixels=[];
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
   const i=(y*cols+x)*4;if(data[i+3]<100)continue;
   const light=(data[i]*.2126+data[i+1]*.7152+data[i+2]*.0722)/255;
   const rgb=[101,47,165].map((v,j)=>Math.round(v+([249,243,255][j]-v)*light));
   pixels.push({x:x*step,y:y*step,dx:0,dy:0,size:step*.94,color:'rgb('+rgb.join(',')+')'});
  }
  render();figure.classList.add('is-particles');
 }
 function tick(){frame=0;if(!visible||document.hidden||reduced.matches){stop();return}let moving=false;
  if(touchFrames>0&&!--touchFrames)pointer=null;
  for(const p of pixels){let tx=0,ty=0;if(pointer){const dx=p.x-pointer.x,dy=p.y-pointer.y,d=Math.hypot(dx,dy);if(d<48){const force=(1-d/48)*18;tx=dx/(d||1)*force;ty=dy/(d||1)*force}}
   p.dx+=(tx-p.dx)*.25;p.dy+=(ty-p.dy)*.25;if(Math.abs(tx-p.dx)+Math.abs(ty-p.dy)>.15)moving=true;
  }render();if(moving)request();
 }
 function request(){if(!frame)frame=requestAnimationFrame(tick)}
 figure.addEventListener('pointermove',event=>{if(!visible||reduced.matches||!fine.matches)return;const r=figure.getBoundingClientRect();pointer={x:event.clientX-r.left,y:event.clientY-r.top};request()});
 figure.addEventListener('pointerdown',event=>{if(event.pointerType==='mouse'||!visible||reduced.matches)return;const r=figure.getBoundingClientRect();pointer={x:event.clientX-r.left,y:event.clientY-r.top};touchFrames=8;request()},{passive:true});
 figure.addEventListener('pointercancel',stop,{passive:true});
 figure.addEventListener('pointerleave',()=>{if(touchFrames)return;pointer=null;request()});
 reduced.addEventListener('change',stop);document.addEventListener('visibilitychange',stop);
 new IntersectionObserver(entries=>{visible=entries.some(e=>e.isIntersecting);if(!visible)stop()}).observe(figure);
 new ResizeObserver(build).observe(figure);image.addEventListener('load',build,{once:true});if(image.complete)build();
})();
