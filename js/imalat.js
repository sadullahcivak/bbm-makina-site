const menuButton = document.querySelector('.menu-toggle');
const menu = document.querySelector('.main-nav');
const closeMenu = () => {
  menu.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Menüyü Aç');
};
menuButton.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Menüyü Kapat' : 'Menüyü Aç');
});
menu.addEventListener('click', event => {
  if (event.target.closest('a')) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    closeMenu();
    menuButton.focus();
  }
});

const dialog = document.querySelector('.image-dialog');
const heroImage = document.querySelector('#product-image');
const imageDirectory = new URL('.', heroImage.src);
const caption = document.querySelector('#product-caption');
const dialogImage = document.querySelector('#dialog-image');
const dialogTitle = document.querySelector('#dialog-title');
document.querySelector('.enlarge').addEventListener('click', () => {
  dialogImage.src = heroImage.src;
  dialogImage.alt = heroImage.alt;
  dialogTitle.textContent = caption.textContent;
  dialog.showModal();
});
document.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
});

const variants = JSON.parse(document.querySelector('#variants-data').textContent);
document.querySelectorAll('.variant-button').forEach(button => {
  button.addEventListener('click', () => {
    const variant = variants[Number(button.dataset.variant)];
    heroImage.src = new URL(variant.image, imageDirectory).href;
    heroImage.alt = variant.alt;
    caption.textContent = variant.caption;
    document.querySelectorAll('.variant-button').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    if (variant.specs) {
      const rows = variant.specs.map(([key, value]) => {
        const row = document.createElement('div');
        const label = document.createElement('dt');
        const content = document.createElement('dd');
        label.textContent = key;
        content.textContent = value;
        row.append(label, content);
        return row;
      });
      document.querySelector('.specs').replaceChildren(...rows);
    }
  });
});
