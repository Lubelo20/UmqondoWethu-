const EMAILJS_SERVICE_ID  = 'YOUR_SERVICE_ID';
const EMAILJS_TEMPLATE_ID = 'YOUR_TEMPLATE_ID';
const EMAILJS_PUBLIC_KEY  = 'YOUR_PUBLIC_KEY';

// Nav scroll shadow
const nav = document.getElementById('mainNav');
window.addEventListener('scroll', () =>
  nav.classList.toggle('scrolled', scrollY > 60));

// Mobile menu
document.getElementById('hamburger').addEventListener('click', () =>
  document.getElementById('mobileMenu').classList.add('open'));
document.getElementById('mobileClose').addEventListener('click', () =>
  document.getElementById('mobileMenu').classList.remove('open'));

// Active nav link — matches data-page on <body> to data-page on nav anchors
const page = document.body.dataset.page;
if (page) {
  const activeLink = document.querySelector(`.nav__links a[data-page="${page}"]`);
  if (activeLink) activeLink.classList.add('active');
}

// Hero video — keep it playing even if the browser blocks autoplay on load
// (e.g. Safari "Never Auto-Play", iOS/Mac Low Power Mode). Without this the
// poster image stays visible instead of the video.
const heroVideo = document.querySelector('.hero__video');
if (heroVideo) {
  const playHero = () => heroVideo.play().catch(() => {});
  playHero();
  ['pointerdown', 'touchstart', 'scroll', 'keydown'].forEach(evt =>
    window.addEventListener(evt, playHero, { once: true, passive: true }));
}

// Scroll reveal
const obs = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('in'); });
}, { threshold: 0.1 });
document.querySelectorAll('.reveal').forEach(el => obs.observe(el));

// Contact form: each request goes to the UmqondoWethu Ops app (Quotes inbox) and, once the
// EmailJS keys above are filled in, by email too. Success when either one gets it.
const OPS_QUOTE_URL = 'https://umqondowethu-ops.vercel.app/api/quote-requests';
const EMAILJS_READY = !EMAILJS_PUBLIC_KEY.startsWith('YOUR_');
const SEND_LABEL = 'Send Request <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg>';

function sendToOps(fields) {
  return fetch(OPS_QUOTE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(fields),
  })
    .then(res => res.json().catch(() => ({})).then(body => ({ ok: res.ok, body })))
    .catch(() => ({ ok: false, body: {} }));
}

function sendEmail(fields) {
  if (!EMAILJS_READY || typeof emailjs === 'undefined') return Promise.resolve(false);
  return emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
    from_name:  `${fields.firstName} ${fields.lastName}`,
    from_email: fields.email,
    phone:      fields.phone,
    service:    fields.service,
    message:    fields.message,
  }, EMAILJS_PUBLIC_KEY).then(() => true, () => false);
}

function showButton(btn, text, colour, again) {
  btn.textContent = text;
  btn.style.background = colour;
  btn.style.pointerEvents = again ? 'auto' : 'none';
  if (again) setTimeout(() => { btn.innerHTML = SEND_LABEL; btn.style.background = ''; }, 5000);
}

function submitForm(btn) {
  const form = btn.closest('.contact__form');
  const value = sel => (form.querySelector(sel)?.value ?? '').trim();
  const fields = {
    firstName: value('input[name="firstName"]'),
    lastName:  value('input[name="lastName"]'),
    email:     value('input[name="email"]'),
    phone:     value('input[name="phone"]'),
    service:   value('select[name="service"]'),
    message:   value('textarea[name="message"]'),
    website:   value('input[name="website"]'), // hidden trap: only bots fill it
  };

  if (!fields.firstName || !fields.lastName || !fields.email || !fields.phone || !fields.service || !fields.message) {
    showButton(btn, 'Please fill in all fields.', '#EF4444', true);
    return;
  }

  btn.textContent = 'Sending…';
  btn.style.pointerEvents = 'none';

  Promise.all([sendToOps(fields), fields.website ? false : sendEmail(fields)]).then(([ops, emailed]) => {
    if (ops.ok || emailed) {
      showButton(btn, "✓ Request received — we'll be in touch within 30 minutes.", '#22C55E', false);
      return;
    }
    const errors = ops.body && ops.body.errors;
    const first = errors && Object.values(errors)[0];
    const reason = (first && first[0]) || (ops.body && ops.body.error);
    showButton(btn, reason ? `${reason}.`.replace(/\.\.$/, '.') : 'Something went wrong — please call us directly.', '#EF4444', true);
  });
}
