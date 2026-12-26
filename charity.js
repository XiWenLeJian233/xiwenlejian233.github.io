const charity = document.querySelector('#charity');
const preview = charity.querySelector('.case-image');
const screens = charity.querySelectorAll('[data-image]');
for (const button of screens) {
  button.addEventListener('click', () => {
    const src = 'assets/charity/screen' + button.dataset.image + '.webp';
    preview.href = src;
    preview.firstElementChild.src = src;
    preview.firstElementChild.alt = button.querySelector('b').textContent + '，点击查看大图';
    for (const item of screens) item.setAttribute('aria-pressed', String(item === button));
  });
}


