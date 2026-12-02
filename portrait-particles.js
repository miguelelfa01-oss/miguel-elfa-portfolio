// Photo-sampled pixels: render once at rest; animate only during interaction and settling.
(()=>{
 const figure=document.querySelector('.hero-portrait'),image=figure?.querySelector('img');if(!image)return;
 const reduced=matchMedia('(prefers-reduced-motion:reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)');
 const canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');figure.append(canvas);
 const context=canvas.getContext('2d'),sample=document.createElement('canvas'),pen=sample.getContext('2d',{willReadFrequently:true});if(!context||!pen)return;
 let pixels=[],width=0,height=0,step=0,frame=0,pointer=null,visible=true;
 function render(){context.clearRect(0,0,width,height);for(const pixel of pixels){context.fillStyle=pixel.color;context.fillRect(pixel.x+pixel.dx,pixel.y+pixel.dy,step*.82,step*.82)}}
 function stop(){if(frame)cancelAnimationFrame(frame);frame=0;pointer=null;for(const p of pixels){p.dx=0;p.dy=0}render()}
 function build(){if(!image.naturalWidth)return;stop();width=figure.clientWidth;height=width*image.naturalHeight/image.naturalWidth;if(!width)return;const ratio=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);context.setTransform(ratio,0,0,ratio,0,0);const columns=Math.min(112,Math.round(width/3)),rows=Math.round(columns*image.naturalHeight/image.naturalWidth);sample.width=columns;sample.height=rows;pen.drawImage(image,0,0,columns,rows);const data=pen.getImageData(0,0,columns,rows).data;
 // Remove connected neutral studio background; retain hair, suit and warm facial tones.
 const background=new Uint8Array(columns*rows),queue=[];
 function visit(index){if(background[index])return;const i=index*4,r=data[i],g=data[i+1],b=data[i+2],light=(r+g+b)/3;if(light>100&&light<225&&b>=r-5&&Math.abs(r-g)<20&&Math.max(r,g,b)-Math.min(r,g,b)<55){background[index]=1;queue.push(index)}}
 for(let x=0;x<columns;x++){visit(x);visit((rows-1)*columns+x)}for(let y=0;y<rows;y++){visit(y*columns);visit(y*columns+columns-1)}
 for(let i=0;i<queue.length;i++){const n=queue[i],x=n%columns,y=Math.floor(n/columns);if(x)visit(n-1);if(x<columns-1)visit(n+1);if(y)visit(n-columns);if(y<rows-1)visit(n+columns)}
 step=width/columns;pixels=[];for(let y=0;y<rows;y++)for(let x=0;x<columns;x++){const n=y*columns+x;if(background[n])continue;const i=n*4,light=(data[i]*.2126+data[i+1]*.7152+data[i+2]*.0722)/255,t=Math.round(Math.pow(light,.9)*9)/9;const rgb=[76,36,124].map((v,j)=>Math.round(v+([245,239,255][j]-v)*t));pixels.push({x:x*step,y:y*step,dx:0,dy:0,color:'rgb('+rgb.join(',')+')'})}render();figure.classList.add('particle-ready')}
 function tick(){frame=0;if(!visible||document.hidden||reduced.matches||!fine.matches){stop();return}let moving=false;context.clearRect(0,0,width,height);for(const p of pixels){let tx=0,ty=0;if(pointer){const dx=p.x-pointer.x,dy=p.y-pointer.y,d2=dx*dx+dy*dy;if(d2<4900){const distance=Math.sqrt(d2),force=(1-distance/70)*36;tx=dx/(distance||1)*force;ty=dy/(distance||1)*force}}p.dx+=(tx-p.dx)*.2;p.dy+=(ty-p.dy)*.2;if(Math.abs(tx-p.dx)+Math.abs(ty-p.dy)>.12)moving=true;context.fillStyle=p.color;context.fillRect(p.x+p.dx,p.y+p.dy,step*.82,step*.82)}if(moving)request()}
 function request(){if(!frame)frame=requestAnimationFrame(tick)}
 figure.addEventListener('pointermove',event=>{if(reduced.matches||!fine.matches)return;const r=figure.getBoundingClientRect();pointer={x:event.clientX-r.left,y:event.clientY-r.top};request()});figure.addEventListener('pointerleave',()=>{pointer=null;request()});
 reduced.addEventListener('change',stop);fine.addEventListener('change',stop);document.addEventListener('visibilitychange',stop);
 if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(!visible)stop()}).observe(figure);
 if('ResizeObserver' in window)new ResizeObserver(build).observe(figure);else addEventListener('resize',build);
 image.addEventListener('load',build,{once:true});if(image.complete)build();
})();

