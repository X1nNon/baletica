const root = document.documentElement;
const themeButton = document.querySelector('.theme-button');
const systemTheme = matchMedia('(prefers-color-scheme: dark)');

try {
  const saved = localStorage.getItem('baletica-theme');
  if (saved === 'dark' || saved === 'light') root.dataset.theme = saved;
} catch {
  // Storage can be disabled. The switch still works on the open page.
}

function syncThemeButton() {
  const dark = root.dataset.theme ? root.dataset.theme === 'dark' : systemTheme.matches;
  themeButton.setAttribute('aria-pressed', String(dark));
}

themeButton.hidden = false;
syncThemeButton();
systemTheme.addEventListener('change', syncThemeButton);
themeButton.addEventListener('click', () => {
  const nextTheme = themeButton.getAttribute('aria-pressed') === 'true' ? 'light' : 'dark';
  root.dataset.theme = nextTheme;
  syncThemeButton();
  try {
    localStorage.setItem('baletica-theme', nextTheme);
  } catch {
    // The theme is already applied to the document.
  }
});

const menuButton = document.querySelector('.menu-btn');
const mobileNav = document.querySelector('#mobile-nav');
const mobileScreen = matchMedia('(max-width: 900px)');

function setMenu(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  mobileNav.hidden = !open;
}

menuButton.hidden = false;
menuButton.addEventListener('click', () => setMenu(mobileNav.hidden));
mobileNav.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !mobileNav.hidden) {
    setMenu(false);
    menuButton.focus();
  }
});
mobileScreen.addEventListener('change', () => setMenu(false));

const groups = {
  little: { min: 2, max: 3, name: 'Baby ballet · 2-3 года', messageName: 'Baby ballet' },
  ballet: { min: 3, max: 12, name: 'Классический балет · 3-12 лет', messageName: 'классический балет' },
  contemporary: { min: 7, max: 12, name: 'Контемпорари · 7-12 лет', messageName: 'контемпорари' },
};

const tabList = document.querySelector('.group-tabs');
const tabs = [...tabList.querySelectorAll('button')];
const ageFilter = document.querySelector('#age-filter');
const status = document.querySelector('.group-status');
let chosenGroup;
let activeTab = tabs[0];

function selectGroup(tab) {
  activeTab = tab;
  for (const option of tabs) {
    const selected = option === tab;
    option.setAttribute('aria-selected', String(selected));
    option.tabIndex = selected ? 0 : -1;
    document.getElementById(option.getAttribute('aria-controls')).hidden = !selected;
  }
}

function filterGroups() {
  const age = Number(ageFilter.value);
  for (const tab of tabs) {
    const group = groups[tab.dataset.group];
    tab.hidden = age > 0 && (age < group.min || age > group.max);
  }
  if (activeTab.hidden) selectGroup(tabs.find((tab) => !tab.hidden));
  chosenGroup = age ? activeTab.dataset.group : undefined;
  const count = tabs.filter((tab) => !tab.hidden).length;
  status.textContent = age ? (count === 1 ? 'Для этого возраста подходит 1 программа' : 'Для этого возраста подходят 2 программы') : '';
}

tabList.setAttribute('role', 'tablist');
for (const tab of tabs) {
  tab.setAttribute('role', 'tab');
  document.getElementById(tab.getAttribute('aria-controls')).setAttribute('role', 'tabpanel');
  tab.addEventListener('click', () => {
    chosenGroup = tab.dataset.group;
    selectGroup(tab);
  });
  tab.addEventListener('keydown', (event) => {
    const visibleTabs = tabs.filter((option) => !option.hidden);
    const current = visibleTabs.indexOf(tab);
    const next = {
      ArrowUp: (current - 1 + visibleTabs.length) % visibleTabs.length,
      ArrowLeft: (current - 1 + visibleTabs.length) % visibleTabs.length,
      ArrowDown: (current + 1) % visibleTabs.length,
      ArrowRight: (current + 1) % visibleTabs.length,
      Home: 0,
      End: visibleTabs.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    visibleTabs[next].click();
    visibleTabs[next].focus();
  });
}
selectGroup(tabs[0]);
tabList.hidden = false;
ageFilter.closest('.age-control').hidden = false;
status.hidden = false;
filterGroups();
ageFilter.addEventListener('change', filterGroups);

const dialog = document.querySelector('.booking-dialog');
const dialogGroup = dialog.querySelector('.dialog-group');
const message = dialog.querySelector('#booking-message');
const feedback = dialog.querySelector('.copy-feedback');

if (typeof dialog.showModal === 'function') {
  for (const trigger of document.querySelectorAll('[data-booking]')) {
    trigger.addEventListener('click', (event) => {
      event.preventDefault();
      const group = groups[trigger.dataset.booking || chosenGroup];
      const age = ageFilter.value;
      dialogGroup.hidden = !group;
      dialogGroup.textContent = group?.name ?? '';
      message.textContent = [
        'Здравствуйте! Хотим прийти на пробное занятие в Baletica на Плоткина, 21.',
        age ? 'Ребенку ' + ageFilter.selectedOptions[0].textContent + '.' : '',
        group ? 'Интересует ' + group.messageName + '.' : '',
        'Подскажите, пожалуйста, когда можно прийти и что взять с собой?',
      ].filter(Boolean).join(' ');
      feedback.textContent = '';
      dialog.showModal();
    });
  }

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  dialog.querySelector('.copy-message').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(message.textContent);
      feedback.textContent = 'Текст скопирован.';
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(message);
      selection.removeAllRanges();
      selection.addRange(range);
      feedback.textContent = 'Текст выделен. Скопируйте его вручную.';
    }
  });
}

const mobileBar = document.querySelector('.mbar');
const hero = document.querySelector('.hero');
const contacts = document.querySelector('#contacts');
let pastHero = false;
let beforeContacts = true;

const observer = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (entry.target === hero) pastHero = entry.boundingClientRect.bottom <= 0;
    if (entry.target === contacts) beforeContacts = entry.boundingClientRect.top >= entry.rootBounds.bottom;
  }
  const show = pastHero && beforeContacts;
  mobileBar.classList.toggle('on', show);
  mobileBar.inert = !show;
});
observer.observe(hero);
observer.observe(contacts);
