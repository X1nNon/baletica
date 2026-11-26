const root = document.documentElement;
const themeButton = document.querySelector('.theme-button');
const preferredTheme = matchMedia('(prefers-color-scheme: dark)');
try {
  const saved = localStorage.getItem('baletica-theme');
  if (saved === 'dark' || saved === 'light') root.dataset.theme = saved;
} catch { /* The switch also works without storage. */ }

function syncTheme() {
  const dark = root.dataset.theme ? root.dataset.theme === 'dark' : preferredTheme.matches;
  themeButton.setAttribute('aria-pressed', String(dark));
  themeButton.querySelector('use').setAttribute('href', 'assets/icons.svg#i-' + (dark ? 'sun' : 'moon-stars'));
}
themeButton.hidden = false;
syncTheme();
preferredTheme.addEventListener('change', syncTheme);
themeButton.addEventListener('click', () => {
  root.dataset.theme = themeButton.getAttribute('aria-pressed') === 'true' ? 'light' : 'dark';
  syncTheme();
  try { localStorage.setItem('baletica-theme', root.dataset.theme); } catch { /* Optional. */ }
});

const menuButton = document.querySelector('.menu-btn');
const menu = document.querySelector('#mobile-nav');
function showMenu(open) {
  menu.hidden = !open;
  menuButton.setAttribute('aria-expanded', String(open));
}
menuButton.hidden = false;
menuButton.addEventListener('click', () => showMenu(menu.hidden));
menu.addEventListener('click', (event) => {
  if (event.target.closest('a')) showMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !menu.hidden) {
    showMenu(false);
    menuButton.focus();
  }
});
matchMedia('(max-width: 800px)').addEventListener('change', () => showMenu(false));

const ageSelect = document.querySelector('#age');
const programs = [...document.querySelectorAll('.program')];
function filterPrograms() {
  const age = Number(ageSelect.value);
  const titles = [];
  for (const program of programs) {
    program.hidden = age > 0 && (age < Number(program.dataset.min) || age > Number(program.dataset.max));
    if (!program.hidden) titles.push(program.querySelector('h3').textContent);
  }
  document.querySelector('#age-result').textContent = 'Подходящие направления: ' + titles.join(', ');
}
document.querySelector('.age-filter').hidden = false;
ageSelect.addEventListener('change', filterPrograms);
filterPrograms();
