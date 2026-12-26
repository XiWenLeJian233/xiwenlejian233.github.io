(() => {
  const covers = document.querySelector('.case-stories');
  if (!covers || !window.Swiper) return;
  const loop = covers.hasAttribute('data-soft-loop');
  const stories = Array.from(covers.querySelectorAll('a'), (a) => ({
    name:a.textContent.trim(), url:a.getAttribute('href')
  }));
  const reader = document.createElement('section');
  reader.className = 'comic-reader';
  reader.setAttribute('aria-labelledby','comics');
  reader.innerHTML = `
    <div class="phone-stage">
      <div class="phone-slider"><div class="swiper-wrapper"></div></div>
    </div>
    <div class="reader-controls" aria-live="polite"><b></b></div>
    <nav aria-label="选择条漫"></nav>
    <a class="comic-original" target="_blank" rel="noopener">查看完整长图 ↗</a>`;
  const track = reader.querySelector('.swiper-wrapper');
  const nav = reader.querySelector('nav');

  const original = reader.querySelector('.comic-original');
  for (const [i,story] of stories.entries()) {
    const slide = document.createElement('div');
    slide.className='swiper-slide';
    slide.innerHTML=`
      <div class="handset">
        <div class="phone-status" aria-hidden="true">
          <span>9:41</span><i></i>
          <svg viewBox="0 0 54 12" fill="currentColor">
            <path d="M0 7h3v4H0zM4 5h3v6H4zM8 3h3v8H8zM12 1h3v10h-3z"/>
            <path d="M18 4Q25 -2 32 4L30 6Q25 2 20 6ZM21 7Q25 3 29 7L27 9Q25 7 23 9ZM23.5 9.8Q25 8.3 26.5 9.8L25 12Z"/>
            <rect x="35" y="2" width="17" height="8" rx="2" fill="none" stroke="currentColor"/><rect x="36.5" y="3.5" width="13" height="5" rx="1"/><path d="M53 4h1v4h-1z"/>
          </svg>
        </div>
        <div class="comic-page" role="region"><img draggable="false" loading="lazy" decoding="async"></div>
        <div class="phone-chin" aria-hidden="true"></div>
      </div>`;
    const page=slide.querySelector('.comic-page');
    page.setAttribute('aria-label',story.name+'，上下滚动阅读');
    const img=page.firstElementChild;
    img.alt=story.name+'完整条漫';
    img.src=story.url;
    track.append(slide);
    const btn=document.createElement('button');
    btn.type='button';
    btn.setAttribute('aria-label','第'+(i+1)+'篇，'+story.name);
    btn.addEventListener('click',()=>{
      if (!loop) return slider.slideTo(i+1);
      const n=stories.length, forward=(i-slider.realIndex%n+n)%n;
      const delta=forward>n/2 ? forward-n : forward;
      if(delta && !slider.animating)slider.slideToLoop((slider.realIndex+delta+2*n)%(2*n));
    });
    nav.append(btn);
  }
  const pages=[...track.children];
  // Give Swiper a full extra cycle to move offscreen during long swipes.
  if(loop) track.append(...pages.map(page=>page.cloneNode(true)));
  else {
    track.prepend(pages.at(-1).cloneNode(true));
    track.append(pages[0].cloneNode(true));
  }
  const pairs=loop ? pages.map((_,i)=>[i,i+pages.length]) : [[0,pages.length],[1,pages.length+1]];
  const screens=[...track.querySelectorAll('.comic-page')];
  covers.replaceWith(reader);
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const sync = sw => {
    const index=loop ? sw.realIndex%stories.length : (sw.activeIndex+stories.length-1)%stories.length;
    const story=stories[index];
    reader.querySelector('.reader-controls b').textContent=story.name;

    original.href=story.url;
    original.setAttribute('aria-label','查看'+story.name+'完整长图，在新窗口打开');
    [...nav.children].forEach((btn,i)=>btn.setAttribute('aria-current',String(i===index)));
    sw.slides.forEach((s,i)=>{
      s.setAttribute('aria-hidden',String(i!==sw.activeIndex));
      s.querySelector('.comic-page').tabIndex=i===sw.activeIndex?0:-1;
    });
  };
  const slider=new Swiper(reader.querySelector('.phone-slider'),{
    slidesPerView:3,centeredSlides:true,initialSlide:loop?0:1,loop,loopAdditionalSlides:loop?1:0,
    preventInteractionOnTransition:true,longSwipesRatio:0.18,
    speed:motion.matches?0:480,threshold:7,touchAngle:40,
    touchStartPreventDefault:false,resizeObserver:true,
    a11y:false, on:{init:sync,slideChange:sync,loopFix:sync,transitionEnd(sw){
      if(loop)return;
      if(sw.activeIndex!==0 && sw.activeIndex!==stories.length+1)return;
      reader.classList.add('resetting');
      if (sw.activeIndex===0) sw.slideTo(stories.length,0,false);
      else sw.slideTo(1,0,false);
      requestAnimationFrame(()=>requestAnimationFrame(()=>reader.classList.remove('resetting')));
    }}
  });
  for (const [first,second] of pairs) {
    const pair=[screens[first],screens[second]];
    pair.forEach((page,i)=>page.addEventListener('scroll',()=>{
      if(page.tabIndex===0)pair[1-i].scrollTop=page.scrollTop;
    },{passive:true}));
  }


  track.addEventListener('click',e=>{
    if(!slider.allowClick)return;
    if(e.target.closest('.swiper-slide-prev'))slider.slidePrev();
    if(e.target.closest('.swiper-slide-next'))slider.slideNext();
  });
  reader.addEventListener('keydown',e=>{
    if(!['ArrowRight','ArrowLeft'].includes(e.key))return;
    e.preventDefault();
    const inPage=e.target.matches('.comic-page');
    e.key==='ArrowRight'?slider.slideNext():slider.slidePrev();
    if(inPage)track.querySelector('.swiper-slide-active .comic-page').focus({preventScroll:true});
  });
  // Preview the first strip only until the visitor takes control.
  if (!motion.matches && 'IntersectionObserver' in window) {
    const page=track.querySelector('.swiper-slide-active .comic-page');
    const img=page.querySelector('img');
    const events=new AbortController();
    const {signal}=events;
    const speed=18; // CSS pixels per second
    let visible=false, frameId, previous, position;
    function advance(now) {
      const elapsed=Math.min(80,Math.max(0,now-previous));
      previous=Math.max(now,previous);
      position+=elapsed*speed/1000;
      page.scrollTop=position;
      if(position>=page.scrollHeight-page.clientHeight) finish();
      else frameId=requestAnimationFrame(advance);
    }
    function update() {
      cancelAnimationFrame(frameId);
      if(signal.aborted || !visible || document.hidden || !img.naturalWidth)return;
      position=page.scrollTop;
      previous=performance.now()+650;
      frameId=requestAnimationFrame(advance);
    }
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.intersectionRatio>=.55;
      update();
    },{threshold:[.55]});
    function finish() {
      cancelAnimationFrame(frameId);
      observer.disconnect();
      events.abort();
      slider.off('slideChange',finish);
    }
    for(const type of ['pointerdown','touchstart','click','keydown','focusin']){
      reader.addEventListener(type,finish,{capture:true,passive:true,signal});
    }
    reader.addEventListener('wheel',()=>{if(visible)finish()},{passive:true,signal});
    slider.on('slideChange',finish);
    motion.addEventListener('change',finish,{signal});
    document.addEventListener('visibilitychange',update,{signal});
    img.addEventListener('load',update,{signal});
    observer.observe(page);
  }
  // Touch uses native overflow momentum. Mouse flicks decay with elapsed time.
  let drag, frame;
  function stop(){cancelAnimationFrame(frame);}
  function coast({page,v}){
    let t=performance.now(),position=page.scrollTop;
    const max=page.scrollHeight-page.clientHeight;
    function step(now){
      const dt=Math.max(0,Math.min(50,now-t));
      t=now;
      const decay=Math.exp(-dt/235);
      position+=v*235*(1-decay);
      v*=decay;
      page.scrollTop=position;
      if(Math.abs(v)>.022 && position>0 && position<max)frame=requestAnimationFrame(step);
    }
    frame=requestAnimationFrame(step);
  }
  slider.on('slideChange',stop);
  for(const event of ['wheel','keydown','pointerdown'])reader.addEventListener(event,stop,{passive:true,capture:true});
  track.addEventListener('pointerdown',e=>{
    const page=e.target.closest('.swiper-slide-active .comic-page');
    if(!page || e.pointerType!=='mouse' || e.button!==0)return;
    drag={page,id:e.pointerId,x:e.clientX,y:e.clientY,last:e.clientY,time:e.timeStamp,top:page.scrollTop,v:0};
    page.setPointerCapture(e.pointerId);
  });
  track.addEventListener('pointermove',e=>{
    if(!drag || drag.id!==e.pointerId)return;
    const dy=e.clientY-drag.y, dx=e.clientX-drag.x;
    if(!drag.vertical && Math.max(Math.abs(dx),Math.abs(dy))<6)return;
    if(!drag.vertical && Math.abs(dx)>Math.abs(dy)){drag=null;return}
    drag.vertical=true;
    const speed=(drag.last-e.clientY)/Math.max(5,e.timeStamp-drag.time);
    drag.v=.4*drag.v+.6*Math.max(-3.6,Math.min(3.6,speed));
    drag.time=e.timeStamp;
    drag.last=e.clientY;
    drag.page.scrollTop=drag.top-dy;
  });
  track.addEventListener('pointerup',e=>{
    if(!drag || drag.id!==e.pointerId)return;
    if(drag.vertical && !motion.matches && e.timeStamp-drag.time<85)coast(drag);
    drag=null;
  });
  for(const event of ['pointercancel','lostpointercapture'])track.addEventListener(event,()=>{drag=null});
})();
