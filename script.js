// Photos currently live on the Weebly site. After downloading them,
// put them in an "images" folder and change this to 'images/'.
const PHOTO_PATH = 'https://www.danzalatina2015.com/uploads/7/1/8/8/71885915/';
const PHOTOS = [
  'elizabeth-and-miss-purrkins.png',
  '22406088-1490574831035277-1233747046635769640-n.jpg',
  'img-2172.jpg', 'img-6484.jpg',
  '51945494-2358398414434495-4084889059594338304-n.jpg',
  '56942521-429466647623710-361201509733498880-n.jpg',
  '80036636-680422585826092-5316001620645904384-n.jpg',
  'img-1818.jpg', 'img-3574-1.jpg', 'img-2124.jpg', 'img-2691-1.jpg',
  '79380380-591264241638230-2258507861111865344-n.jpg',
  'img-3206.jpg',
  '58740057-563508820826613-4615266539388534784-n.jpg',
  'img-2051.jpg', 'img-3205-1.jpg', 'img-2068-1.jpg',
  '19420712-1917166651891009-5891363026292498865-n.jpg',
  'img-2171.jpg'
];

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

// Today's date in Maine, as YYYY-MM-DD
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date());

// Mobile menu
const menuBtn = $('.menu-btn');
const nav = $('#nav');
function setMenu(open) {
  nav.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.textContent = open ? 'Close' : 'Menu';
}
menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', (e) => e.target.closest('a') && setMenu(false));
document.addEventListener('keydown', (e) => e.key === 'Escape' && setMenu(false));

// Show offers only during their dates
$$('[data-until], [data-from]').forEach((el) => {
  const { from, until } = el.dataset;
  el.hidden = (from && today < from) || (until && today > until);
});

// Hide past parties and announce the next one (homepage only)
if ($('#parties')) {
  $$('.party').forEach((el) => { el.hidden = el.dataset.date < today; });
  const upcoming = $$('.party:not([hidden])').sort((a, b) => a.dataset.date.localeCompare(b.dataset.date));
  $('#no-parties').hidden = upcoming.length > 0;
  if (upcoming.length) {
    const party = upcoming[0];
    const link = document.createElement('a');
    link.href = '#parties';
    link.textContent = `${party.dataset.name}, ${party.querySelector('.when').textContent}`;
    $('#next-party').append(party.dataset.date === today ? 'Tonight: ' : 'Next party: ', link);
    $('#next-party').hidden = false;
  }
}

// Highlight today's classes
const weekday = new Date(`${today}T12:00:00`).getDay();
$$('.schedule li').forEach((li) => li.classList.toggle('today', Number(li.dataset.day) === weekday));

if ($('#photos')) {
  // Photo gallery and lightbox
  const gallery = $('#photos');
  const lightbox = $('#lightbox');
  const bigImg = lightbox.querySelector('img');
  const moreBtn = $('#more-photos');
  let current = 0;

  function show(i) {
    const items = [...gallery.children];
    current = (i + items.length) % items.length;
    const img = items[current].querySelector('img');
    bigImg.src = img.src;
    bigImg.alt = img.alt;
  }

  PHOTOS.forEach((file, i) => {
    const button = document.createElement('button');
    const img = new Image();
    img.loading = 'lazy';
    img.alt = `Danza Latina photo ${i + 1}`;
    img.onerror = () => button.remove();
    img.src = PHOTO_PATH + file;
    button.append(img);
    button.hidden = i >= 8;
    button.addEventListener('click', () => {
      show([...gallery.children].indexOf(button));
      lightbox.showModal();
    });
    gallery.append(button);
  });

  moreBtn.addEventListener('click', () => {
    [...gallery.children].forEach((b) => { b.hidden = false; });
    moreBtn.hidden = true;
  });
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox || e.target.hasAttribute('data-close')) lightbox.close();
    else if (e.target.dataset.step) show(current + Number(e.target.dataset.step));
  });
  lightbox.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  });
}

// Videos: load the YouTube player only when clicked (much faster page)
$$('[data-video]').forEach((link, i) => {
  const id = link.dataset.video;
  link.style.backgroundImage = `url(https://i.ytimg.com/vi/${id}/hqdefault.jpg)`;
  link.setAttribute('aria-label', `Play Danza Latina video ${i + 1}`);
  // YouTube blocks embedded players on pages opened from a local file
  // (no referrer), so in that case the link opens on YouTube instead
  if (location.protocol === 'file:') {
    link.target = '_blank';
    link.rel = 'noopener';
    return;
  }
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const frame = document.createElement('iframe');
    frame.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1`;
    frame.title = `Danza Latina video ${i + 1}`;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    link.replaceWith(frame);
  });
});

$('#year').textContent = today.slice(0, 4);
