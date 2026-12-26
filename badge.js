(()=>{
 const stage=document.querySelector('.badge-stage'),card=stage.querySelector('.badge');
 const [back,front]=stage.querySelectorAll('.lanyard path');
 const rear=card.querySelector('.badge-back');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const clamp=(v,max)=>Math.min(max,Math.max(-max,v));
 let x=0,y=0,vx=0,vy=0,angle=0,spin=0,drag=null,raf=0,last=0;
 const rail=document.querySelector('.side'),copy=document.querySelector('.hero-copy');
 let rearAngle=0,rearSpin=0,cx,cy,limit,top,left,right,textEdge,w,height;
 function measure(){
   cx=card.offsetLeft+card.offsetWidth/2;
   cy=card.offsetTop+card.offsetHeight*.05;
   limit=Math.min(100,card.offsetWidth*.36);
   w=card.offsetWidth; height=card.offsetHeight;
   const origin=stage.getBoundingClientRect().left+cx;
   left=(getComputedStyle(rail).position==='sticky'?rail.getBoundingClientRect().right+8:0)-origin;
   right=document.documentElement.clientWidth-origin;
   textEdge=copy.getBoundingClientRect().right-origin;
   top=matchMedia('(max-width:680px)').matches?-16:-320;
   draw();
 }
 // Project each rounded card around the shared slot (5% from its top).
 function reach(rad){
   const r=w*.07,s=Math.sin(rad);
   return (w/2-r)*Math.cos(rad)+Math.abs(s)*((s>0 ? .95 : .05)*height-r)+r;
 }
 function draw(){
   const a=angle+4,rad=a*Math.PI/180,h=height*.11;
   const extent=Math.max(reach(rad),reach((rearAngle-8)*Math.PI/180));
   const minX=Math.min(0,left+extent), maxX=Math.max(0,right-reach(-rad));
   x=Math.min(maxX,Math.max(minX,x));
   copy.style.setProperty('--underlay',Math.min(.86,Math.max(0,(textEdge-x+extent)/65)));
   const endX=cx+x+h*Math.sin(rad),endY=cy+y-h*Math.cos(rad);
   const bend=Math.max(8,(endY-top)*.23);
   back.setAttribute('d','M '+(cx-75)+' '+top+' Q '+(endX-9-x*.22)+' '+(endY-bend)+' '+endX+' '+endY);
   front.setAttribute('d','M '+(cx+65)+' '+top+' Q '+(endX+18-x*.26)+' '+(endY-bend)+' '+endX+' '+endY);
   card.style.transform='translate('+x+'px,'+y+'px) rotate('+a+'deg)';
   // Cancel the parent's rotation so the rear pendulum only shares the pivot.
   card.style.setProperty('--fan',(rearAngle-8-a)+'deg');
 }
 function reset(){
   x=y=vx=vy=angle=spin=rearAngle=rearSpin=0;draw();
 }
 function run(){
   stage.classList.remove('idle');
   if(raf)return;
   if(reduce.matches){if(!drag)reset();return}
   last=performance.now();raf=requestAnimationFrame(tick);
 }
 function tick(now){
   raf=0;
   const dt=clamp((now-last)/1000,.032);last=now;
   if(!drag?.rear){
     // Separate torsion spring with inertia from horizontal movement of the clasp.
     const accel=drag?0:-115*x-13*vx;
     rearSpin+=dt*(-62*rearAngle-4.9*rearSpin+accel*.135);
     rearAngle=clamp(rearAngle+rearSpin*dt,32);
   }
   if(!drag){
     vx-=dt*(115*x+13*vx);vy-=dt*(150*y+18*vy);spin-=dt*(85*angle+8*spin);
     x+=vx*dt;y+=vy*dt;angle+=spin*dt;
   }
   draw();
   const moving=Math.abs(rearAngle)+Math.abs(rearSpin)+(drag?0:Math.abs(x)+Math.abs(y)+Math.abs(angle)+Math.abs(spin)+Math.abs(vx)+Math.abs(vy));
   if(moving>.12)raf=requestAnimationFrame(tick);
   else if(!drag){reset();if(visible)stage.classList.add('idle')}
 }
 let visible=false;
 new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting;
   stage.classList.toggle('idle',visible&&!raf&&!drag);
 }).observe(stage);
 new ResizeObserver(measure).observe(stage);
 window.addEventListener('resize',measure);measure();
 card.onpointerdown=e=>{
   if(drag||e.button!==0)return;
   vx=vy=spin=0;
   stage.classList.remove('idle');
   card.setPointerCapture(e.pointerId);
   drag={id:e.pointerId,rear:rear.contains(e.target),start:e.clientX,initial:rearAngle,left:e.clientX-x,top:e.clientY-y,t:e.timeStamp};
   if(drag.rear){rearSpin=0;cancelAnimationFrame(raf);raf=0}
 };
 card.onpointermove=e=>{
   if(drag?.id!==e.pointerId)return;
   const dt=Math.max(.012,(e.timeStamp-drag.t)/1000);drag.t=e.timeStamp;
   if(drag.rear){
     const next=clamp(drag.initial-(e.clientX-drag.start)*78/card.offsetHeight,32);
     rearSpin=clamp((next-rearAngle)/dt,175);rearAngle=next;
   }else{
     const wanted=e.clientX-drag.left,dy=clamp(e.clientY-drag.top,60);
     angle=-clamp(wanted,limit)*.15;
     // On narrow screens leave room for translation as the card tilts.
     if(wanted<0)angle=Math.min(angle,Math.max(0,(-left-w/2)*40/height-4));
     const rad=(angle+4)*Math.PI/180;
     const dx=Math.max(Math.min(0,left+reach(rad)),Math.min(wanted,Math.max(0,right-reach(-rad))));
     const velocity=clamp((dx-x)/dt,430);
     if(!reduce.matches){
       rearSpin=clamp(rearSpin+(velocity-vx)*.135,200);
       rearAngle=clamp(rearAngle+(dx-x)*.12,32);
     }
     vx=velocity;vy=clamp((dy-y)/dt,350);
     x=dx;y=dy;spin=-vx*.15;run();
   }
   draw();
 };
 card.onlostpointercapture=card.onpointercancel=card.onpointerup=e=>{
   if(drag?.id!==e.pointerId)return;
   if(e.timeStamp-drag.t>80){vx=vy=spin=0;if(drag.rear)rearSpin=0}
   drag=null;run();
 };
 card.onkeydown=e=>{
   if(drag||!['ArrowLeft','ArrowRight'].includes(e.key))return;
   e.preventDefault();spin=e.key==='ArrowLeft'?110:-110;vx=-spin*2;rearSpin=-spin*.7;run();
 };
})();
