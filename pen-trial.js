if(document.documentElement.dataset.pen){
 const strokes={
 '你':'M14 3Q10 16 2 22M10 15L9 44M25 3L17 19M22 12L44 10L40 18M31 17L30 45L24 41M22 25L16 35M39 24L45 34',
 '个':'M24 4Q16 18 3 25M25 5Q34 18 45 22M24 20l1 25',
 '陈':'M4 45L5 7L16 5L10 18Q20 33 10 32M19 13L44 10M30 3L20 25L43 22M33 16L32 44L26 41M24 30L17 39M40 30L46 38',
 '贝':'M9 33L10 6L38 5L37 32M24 14Q26 38 5 44M28 33L43 44',
 '欢':'M4 12L19 10Q16 33 3 40M5 19L18 35M30 3L21 20M26 12L44 11L41 19M32 18Q30 37 18 45M32 23Q35 35 45 43',
 '说':'M7 4L13 10M3 20L11 18L10 40L17 34M25 5L29 12M39 3L32 13M20 16L21 28L40 27L41 14L20 16M26 28Q25 40 16 45M34 28L33 43Q45 46 45 38',
 '书':'M9 12L34 10L31 23M3 26L42 23L41 39L35 36M21 2L22 45M39 4L44 9',
 '验':'M3 8L16 6L13 23M7 13L4 25L18 23L16 44L11 41M2 34L12 32M32 3Q27 15 18 19M32 4L46 17M26 19L39 18M21 26L25 34M31 24L33 33M43 23L37 40M21 42L45 40'
 };
 if(document.documentElement.dataset.pen==='b')delete strokes['个'];
 function line(text){
  const el=document.createElement('span');
  el.className='pen-sample';el.setAttribute('role','img');el.setAttribute('aria-label',text);
  for(const c of text){
   if(!strokes[c])el.append(c);
   else el.insertAdjacentHTML('beforeend','<svg aria-hidden="true" viewBox="0 0 48 48"><path d="'+strokes[c]+'"/></svg>');
  }
  return el;
 }
 for(const img of document.querySelectorAll('.handwriting-line img,.try-lettering')){
  const label=line(img.alt);
  if(img.classList.contains('try-lettering'))label.classList.add('try-lettering');
  img.replaceWith(label);
 }
 const welcome=document.createElement('span');welcome.className='welcome-lines';
 welcome.append(line('欢迎食用我的'),line('个人说明书'));
 document.querySelector('.speech-bubble img').replaceWith(welcome);
}
