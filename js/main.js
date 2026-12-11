/* =========================================================
   AB Luxury CoLiving PG — site scripts
   Edit CONFIG to change the phone / WhatsApp number everywhere.
   ========================================================= */
const CONFIG = {
  phone: '918217045268',           // main number (also used for WhatsApp): country code + number, digits only
  phoneDisplay: '+91 82170 45268',
  altPhone: '919066158196',        // alternate number
  altPhoneDisplay: '+91 90661 58196',
  whatsappGreeting: 'Hi AB Luxury CoLiving PG! I would like to know more about room availability and pricing.'
};

// Weekly food menu: edit dishes here and the website updates automatically.
// tags: 'egg' | 'chicken' | 'sweet' show a small badge on the dish.
const MENU = [
  { day: 'Monday',    breakfast: ['Idly', 'Chutney', 'Sambar'],          lunch: ['Rice', 'Drumstick sambar', 'Chutney', 'Pickle'],                 dinner: ['Roti', 'Aloo saagu', 'Dal tadka', 'Rice'] },
  { day: 'Tuesday',   breakfast: ['Poha'],                                lunch: ['Rice', 'Palak sambar', 'Cabbage sabji', 'Rasam'],                dinner: ['Roti', 'Rice', 'Gravy'] },
  { day: 'Wednesday', breakfast: ['Dosa', 'White chutney', 'Red chutney'], lunch: ['Rice', 'Brinjal sambar', 'Papad', 'Buttermilk', 'Pickle'],      dinner: ['Rice', 'Mushroom curry', 'Egg curry'], tags: { dinner: 'egg' } },
  { day: 'Thursday',  breakfast: ['Upma'],                                lunch: ['Rice', 'Radish sambar', 'Bhindi curry', 'Rasam'],                dinner: ['Roti', 'Rajma', 'Rice', 'Dal'] },
  { day: 'Friday',    breakfast: ['Chapathi', 'Gravy'],                   lunch: ['Rice', 'Veg kurma', 'Dry aloo fry', 'Buttermilk', 'Pickle'],     dinner: ['Rice', 'Sambar', 'Dal'] },
  { day: 'Saturday',  breakfast: ['Semiya', 'Chutney'],                   lunch: ['Rice', 'Colour boti', 'Sambar', 'Rasam'],                        dinner: ['Roti', 'Rice', 'Channa masala', 'Vegetable sambar'] },
  { day: 'Sunday',    breakfast: ['Pongal', 'Chutney'],                   lunch: ['Rice', 'Chicken / Paneer curry'],                                dinner: ['Jeera rice', 'Gravy', 'Sweet'], tags: { lunch: 'chicken', dinner: 'sweet' } }
];

// Real resident reviews (e.g. copied from Google). The section's cards stay hidden until you add some.
// Example: { name: 'Rahul S.', stars: 5, text: 'Clean rooms and great food!' }
const REVIEWS = [];

const waLink = (text) => `https://wa.me/${CONFIG.phone}?text=${encodeURIComponent(text)}`;

// ---- Wire up phone & WhatsApp links ----
document.querySelectorAll('[data-call]').forEach((a) => { a.href = `tel:+${CONFIG.phone}`; });
document.querySelectorAll('[data-call-alt]').forEach((a) => { a.href = `tel:+${CONFIG.altPhone}`; });
document.querySelectorAll('[data-whatsapp]').forEach((a) => { a.href = waLink(CONFIG.whatsappGreeting); });
document.querySelectorAll('[data-phone-text]').forEach((el) => { el.textContent = CONFIG.phoneDisplay; });
document.querySelectorAll('[data-phone-alt-text]').forEach((el) => { el.textContent = CONFIG.altPhoneDisplay; });

// ---- Weekly menu ----
(() => {
  const daysEl = document.getElementById('menuDays');
  const panel = document.getElementById('menuPanel');
  if (!daysEl || !panel) return;
  const meals = [
    { key: 'breakfast', label: 'Breakfast', time: '7:30 – 10:00 AM', icon: 'i-sun' },
    { key: 'lunch', label: 'Lunch', time: '12:30 – 3:00 PM', icon: 'i-food' },
    { key: 'dinner', label: 'Dinner', time: '8:00 – 9:30 PM', icon: 'i-moon' }
  ];
  const tagLabel = { egg: 'Egg', chicken: 'Non-veg special', sweet: 'Sweet treat' };
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const todayIdx = (new Date().getDay() + 6) % 7; // Monday = 0

  MENU.forEach((d, i) => {
    const b = document.createElement('button');
    b.className = 'menu__day';
    b.setAttribute('role', 'tab');
    b.innerHTML = `<span class="menu__day-long">${d.day}</span><span class="menu__day-short">${d.day.slice(0, 3)}</span>${i === todayIdx ? '<i>Today</i>' : ''}`;
    b.addEventListener('click', () => show(i));
    daysEl.appendChild(b);
  });

  function show(i) {
    const d = MENU[i];
    [...daysEl.children].forEach((b, k) => {
      b.classList.toggle('is-active', k === i);
      b.setAttribute('aria-selected', String(k === i));
    });
    panel.innerHTML = meals.map((m) => {
      const tag = d.tags && d.tags[m.key];
      return `<article class="meal">
        <header><svg class="icon"><use href="#${m.icon}"/></svg><div><h4>${m.label}</h4><span>${m.time}</span></div></header>
        <ul>${d[m.key].map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
        ${tag ? `<em class="meal__tag meal__tag--${tag}">${tagLabel[tag]}</em>` : ''}
      </article>`;
    }).join('');
    panel.classList.remove('is-anim'); void panel.offsetWidth; panel.classList.add('is-anim');
  }
  show(todayIdx);
})();

// ---- Reviews (approved in /admin, served by api/reviews.php) ----
(async () => {
  const grid = document.getElementById('reviewsGrid');
  if (!grid) return;
  let list = [...REVIEWS];
  try {
    const res = await fetch('api/reviews.php', { headers: { Accept: 'application/json' } });
    if (res.ok && (res.headers.get('content-type') || '').includes('application/json')) {
      const data = await res.json();
      if (Array.isArray(data.reviews)) list = list.concat(data.reviews);
    }
  } catch (_) { /* API unavailable: show only static REVIEWS */ }
  if (!list.length) return;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeUrl = (u) => (/^https:\/\//i.test(u || '') ? esc(u) : '');
  const star = '<svg class="icon"><use href="#i-star"/></svg>';
  grid.innerHTML = list.slice(0, 6).map((r) => {
    const n = Math.max(1, Math.min(5, Number(r.stars) || 5));
    const photo = safeUrl(r.photo);
    const link = safeUrl(r.author_url);
    const avatar = photo
      ? `<img class="review__avatar" src="${photo}" alt="" loading="lazy" referrerpolicy="no-referrer">`
      : `<span class="review__avatar">${esc(String(r.name || '?').charAt(0))}</span>`;
    const name = link ? `<a href="${link}" target="_blank" rel="noopener nofollow">${esc(r.name)}</a>` : esc(r.name);
    return `<figure class="review">
      <div class="review__top"><div class="review__stars">${star.repeat(n)}</div>${r.source === 'google' ? '<span class="review__src">Google review</span>' : ''}</div>
      <blockquote>"${esc(r.text)}"</blockquote>
      <figcaption>${avatar}<span>${name}</span></figcaption>
    </figure>`;
  }).join('');
  grid.hidden = false;
})();
document.getElementById('year').textContent = new Date().getFullYear();

// ---- Header: scrolled state ----
const header = document.querySelector('.header');
const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 40);
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

// ---- Mobile menu ----
const burger = document.getElementById('burger');
const nav = document.getElementById('nav');
const setMenu = (open) => {
  nav.classList.toggle('is-open', open);
  header.classList.toggle('menu-open', open);
  burger.setAttribute('aria-expanded', String(open));
};
burger.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));

// ---- Reveal on scroll ----
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

// ---- Room sliders ----
document.querySelectorAll('[data-slider]').forEach((slider) => {
  const imgs = [...slider.querySelectorAll('img')];
  if (!imgs.length) return;
  let i = 0;
  const dots = document.createElement('div');
  dots.className = 'room__dots';
  imgs.forEach(() => dots.appendChild(document.createElement('span')));
  slider.appendChild(dots);
  const show = (n) => {
    i = (n + imgs.length) % imgs.length;
    imgs.forEach((img, k) => img.classList.toggle('is-active', k === i));
    [...dots.children].forEach((d, k) => d.classList.toggle('is-active', k === i));
  };
  show(0);
  slider.querySelector('.room__nav--prev').addEventListener('click', () => show(i - 1));
  slider.querySelector('.room__nav--next').addEventListener('click', () => show(i + 1));
  let timer = setInterval(() => show(i + 1), 4500);
  slider.addEventListener('mouseenter', () => clearInterval(timer));
  slider.addEventListener('mouseleave', () => { timer = setInterval(() => show(i + 1), 4500); });
  // swipe
  let x0 = null;
  slider.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  slider.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40) show(i + (dx < 0 ? 1 : -1));
    x0 = null;
  });
});

// ---- "Enquire Now" on a room pre-selects it in the form ----
const roomSelect = document.querySelector('#enquiry select[name="room"]');
document.querySelectorAll('[data-room]').forEach((btn) => {
  btn.addEventListener('click', () => { roomSelect.value = btn.dataset.room; });
});

// ---- Gallery filter ----
const items = [...document.querySelectorAll('.m-item')];
const masonry = document.getElementById('masonry');
const moreWrap = document.getElementById('galleryMore');
const moreBtn = moreWrap.querySelector('button');
const PREVIEW_COUNT = 8;
let currentCat = 'all';
let expanded = false;
const updateGallery = () => {
  const matching = items.filter((it) => currentCat === 'all' || it.dataset.cat === currentCat);
  items.forEach((it) => {
    it.classList.toggle('is-hidden', !matching.includes(it));
    it.classList.toggle('is-extra', matching.indexOf(it) >= PREVIEW_COUNT);
  });
  const hiddenCount = Math.max(0, matching.length - PREVIEW_COUNT);
  masonry.classList.toggle('is-collapsed', !expanded);
  moreWrap.hidden = expanded || hiddenCount === 0;
  moreBtn.textContent = `View all ${matching.length} photos`;
};
moreBtn.addEventListener('click', () => { expanded = true; updateGallery(); });
document.querySelectorAll('.filter').forEach((f) => {
  f.addEventListener('click', () => {
    document.querySelectorAll('.filter').forEach((x) => x.classList.toggle('is-active', x === f));
    currentCat = f.dataset.filter;
    updateGallery();
  });
});
updateGallery();

// ---- Lightbox ----
const lb = document.getElementById('lightbox');
const lbImg = lb.querySelector('img');
let lbIndex = 0;
const visibleItems = () => items.filter((it) => !it.classList.contains('is-hidden'));
const openLb = (idx) => {
  const list = visibleItems();
  lbIndex = (idx + list.length) % list.length;
  const img = list[lbIndex].querySelector('img');
  lbImg.src = list[lbIndex].href;
  lbImg.alt = img.alt;
  lb.classList.add('is-open');
  lb.setAttribute('aria-hidden', 'false');
};
const closeLb = () => { lb.classList.remove('is-open'); lb.setAttribute('aria-hidden', 'true'); };
items.forEach((it) => it.addEventListener('click', (e) => {
  e.preventDefault();
  openLb(visibleItems().indexOf(it));
}));
lb.querySelector('.lightbox__close').addEventListener('click', closeLb);
lb.querySelector('.lightbox__nav--prev').addEventListener('click', () => openLb(lbIndex - 1));
lb.querySelector('.lightbox__nav--next').addEventListener('click', () => openLb(lbIndex + 1));
lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
document.addEventListener('keydown', (e) => {
  if (!lb.classList.contains('is-open')) return;
  if (e.key === 'Escape') closeLb();
  if (e.key === 'ArrowLeft') openLb(lbIndex - 1);
  if (e.key === 'ArrowRight') openLb(lbIndex + 1);
});

// ---- Enquiry form → WhatsApp ----
const form = document.getElementById('enquiry');
const errorEl = document.getElementById('formError');
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(form));
  const nameEl = form.elements.name;
  const phoneEl = form.elements.phone;
  const digits = (d.phone || '').replace(/\D/g, '');
  nameEl.classList.toggle('is-invalid', !d.name.trim());
  phoneEl.classList.toggle('is-invalid', digits.length < 10);
  if (!d.name.trim() || digits.length < 10) {
    errorEl.textContent = 'Please enter your name and a valid 10-digit phone number.';
    return;
  }
  errorEl.textContent = '';
  const lines = [
    'Hi AB Luxury CoLiving PG! I would like to book a visit.',
    '',
    `Name: ${d.name.trim()}`,
    `Phone: ${d.phone.trim()}`,
    `Room type: ${d.room}`,
    d.date ? `Move-in date: ${d.date}` : '',
    d.message.trim() ? `Message: ${d.message.trim()}` : ''
  ].filter((l, k) => l !== '' || k === 1);
  window.open(waLink(lines.join('\n')), '_blank', 'noopener');
});
