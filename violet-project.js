document.querySelector('#charity .comic-original')?.remove();
 document.querySelectorAll('.handset').forEach(phone=>{
   const glass=document.createElement('div');
   glass.className='phone-glass';
   glass.append(...phone.children);
   phone.append(glass);
 });
document.querySelector('#comics .comic-reader')?.setAttribute('aria-labelledby','skill-heading');
const bench=document.getElementById('workbench');
if(bench && 'IntersectionObserver' in window){
  const warmup=new IntersectionObserver(entries=>{
    if(!entries.some(entry=>entry.isIntersecting))return;
    document.querySelectorAll('#comics .comic-page img').forEach(img=>{
      img.loading='eager';
    });
    warmup.disconnect();
  },{rootMargin:'360px'});
  warmup.observe(bench);
}
