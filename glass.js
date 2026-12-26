// Keep content in normal flow for linking, keyboard navigation and browser search.
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const reveal = new IntersectionObserver(entries => {
    for (const {target,isIntersecting} of entries) {
      if (!isIntersecting) continue;
      target.classList.add('appear');
      reveal.unobserve(target);
    }
  }, {rootMargin:'0px 0px -3% 0px'});
  document.querySelectorAll('.chapter,.project-body,.case-screens,.project-results,.case-stories').forEach(item => reveal.observe(item));
}

// The rail only separates the two columns on the cover.
const sidebar = document.querySelector('.side');
new IntersectionObserver(([entry])=>{
  sidebar.classList.toggle('on-cover',!entry.isIntersecting && entry.boundingClientRect.top>0);
}).observe(document.querySelector('#directory'));
