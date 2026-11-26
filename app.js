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
const mobileScreen = matchMedia('(max-width: 820px)');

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
  little: { name: 'Балет для малышей · 2-3 года', messageName: '"Балет для малышей" (2-3 года)' },
  ballet: { name: 'Детский балет · 3-12 лет', messageName: '"Детский балет" (3-12 лет)' },
};

const tabList = document.querySelector('.group-tabs');
const tabs = [...tabList.querySelectorAll('button')];
let chosenGroup;

function selectGroup(tab) {
  for (const option of tabs) {
    const selected = option === tab;
    option.setAttribute('aria-selected', String(selected));
    option.tabIndex = selected ? 0 : -1;
    document.getElementById(option.getAttribute('aria-controls')).hidden = !selected;
  }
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
    const current = tabs.indexOf(tab);
    const next = {
      ArrowLeft: (current - 1 + tabs.length) % tabs.length,
      ArrowRight: (current + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    tabs[next].click();
    tabs[next].focus();
  });
}
selectGroup(tabs[0]);
tabList.hidden = false;

const dialog = document.querySelector('.booking-dialog');
const dialogGroup = dialog.querySelector('.dialog-group');
const message = dialog.querySelector('#booking-message');
const feedback = dialog.querySelector('.copy-feedback');

if (typeof dialog.showModal === 'function') {
  for (const trigger of document.querySelectorAll('[data-booking]')) {
    trigger.addEventListener('click', (event) => {
      event.preventDefault();
      const group = groups[chosenGroup ?? (trigger.closest('.ticket') ? tabs[0].dataset.group : '')];
      dialogGroup.hidden = !group;
      dialogGroup.textContent = group?.name ?? '';
      message.textContent = 'Здравствуйте! Хотим прийти на пробное занятие в Baletica. ' +
        (group ? 'Интересует группа ' + group.messageName + '. ' : '') +
        'Подскажите, пожалуйста, когда можно прийти?';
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
const ticket = document.querySelector('.ticket');
const contacts = document.querySelector('#contacts');
let pastTicket = false;
let beforeContacts = true;

const observer = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (entry.target === ticket) pastTicket = entry.boundingClientRect.bottom <= 0;
    if (entry.target === contacts) beforeContacts = entry.boundingClientRect.top >= entry.rootBounds.bottom;
  }
  const show = pastTicket && beforeContacts;
  mobileBar.classList.toggle('on', show);
  mobileBar.inert = !show;
});
observer.observe(ticket);
observer.observe(contacts);
