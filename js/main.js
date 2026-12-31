  /* ==========================================================================
     EmailJS config — REPLACE THESE THREE VALUES to activate the contact form.
     Get them from https://www.emailjs.com after creating an Email Service and
     a Template with fields: from_name, reply_to, project_type, message.
     (See README.md → "Contact form setup" and .env.example for a checklist.)
     ========================================================================== */
  const EMAILJS_PUBLIC_KEY  = 'YOUR_PUBLIC_KEY';
  const EMAILJS_SERVICE_ID  = 'YOUR_SERVICE_ID';
  const EMAILJS_TEMPLATE_ID = 'YOUR_TEMPLATE_ID';

  if (window.emailjs) { emailjs.init(EMAILJS_PUBLIC_KEY); }

  const themeToggle = document.getElementById('theme-toggle');
  function setTheme(theme) {
    const isDark = theme === 'dark';
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
    themeToggle.setAttribute('aria-pressed', String(isDark));
    themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
  }
  setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
  themeToggle.addEventListener('click', () => {
    const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    localStorage.setItem('portfolio-theme', nextTheme);
  });

  /* ========== LOADER (real preload progress, tied to hero frames) ========== */
  const loaderBar = document.getElementById('loader-bar');
  const loaderStatus = document.getElementById('loader-status');
  const loader = document.getElementById('loader');

  const TOTAL_FRAMES = 23;
  const framePaths = Array.from({length: TOTAL_FRAMES}, (_, i) =>
    `assets/hero/f_${String(i+1).padStart(3,'0')}.webp`
  );
  const heroImages = [];
  let loadedCount = 0;

  function updateLoader(){
    const pct = Math.round((loadedCount / TOTAL_FRAMES) * 100);
    loaderBar.style.width = pct + '%';
    if (pct >= 100) {
      loaderStatus.textContent = 'Welcome';
      setTimeout(() => loader.classList.add('done'), 300);
    }
  }

  framePaths.forEach((src, i) => {
    const img = new Image();
    img.onload = () => { loadedCount++; updateLoader(); };
    img.onerror = () => { loadedCount++; updateLoader(); };
    img.src = src;
    heroImages[i] = img;
  });
  // safety timeout so the loader never gets stuck
  setTimeout(() => loader.classList.add('done'), 4000);

  /* ========== LENIS SMOOTH SCROLL ========== */
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lenis;
  if (!reduceMotion && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  }
  gsap.registerPlugin(ScrollTrigger);
  if (lenis) {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time)=>{ lenis.raf(time*1000); });
    gsap.ticker.lagSmoothing(0);
  }

  /* ========== NAVBAR ========== */
  const header = document.getElementById('site-header');
  ScrollTrigger.create({
    start: 60, end: 99999,
    onUpdate: (self) => header.classList.toggle('scrolled', self.scroll() > 60)
  });

  /* mobile menu */
  const burger = document.getElementById('burger');
  const mobileMenu = document.getElementById('mobile-menu');
  burger.addEventListener('click', () => {
    const open = mobileMenu.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
    const spans = burger.querySelectorAll('span');
    spans[0].style.transform = open ? 'translateY(7px) rotate(45deg)' : '';
    spans[1].style.opacity = open ? '0' : '1';
    spans[2].style.transform = open ? 'translateY(-7px) rotate(-45deg)' : '';
  });
  mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => mobileMenu.classList.remove('open')));

  /* ========== CUSTOM CURSOR ========== */
  const cursor = document.getElementById('cursor');
  const cursorLabel = cursor.querySelector('.label');
  if (window.matchMedia('(hover:hover)').matches) {
    window.addEventListener('mousemove', (e) => {
      cursor.style.left = e.clientX + 'px';
      cursor.style.top = e.clientY + 'px';
    });
    document.querySelectorAll('a, button, [data-hover]').forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursor.classList.add('hover');
        cursorLabel.textContent = el.dataset.hover || (el.closest('.project') ? 'View' : '');
      });
      el.addEventListener('mouseleave', () => { cursor.classList.remove('hover'); cursorLabel.textContent=''; });
    });
  }

  /* ========== HERO — REAL 360 PHOTO TURNTABLE ========== */
  const canvas = document.getElementById('hero-canvas');
  const ctx = canvas.getContext('2d');

  function drawFrame(index){
    const img = heroImages[index];
    if (!img || !img.complete || img.naturalWidth === 0) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  }
  drawFrame(0);
  heroImages[0].onload = () => drawFrame(0);

  let heroSpinActive = true;
  function finishHeroSpin() {
    if (!heroSpinActive) return;
    heroSpinActive = false;
    canvas.classList.add('hero-spin-stopped');
    window.removeEventListener('scroll', finishHeroSpin);
  }
  window.addEventListener('scroll', finishHeroSpin, { passive: true });
  canvas.addEventListener('animationend', (event) => {
    if (event.animationName === 'spinOnce') {
      heroSpinActive = false;
      window.removeEventListener('scroll', finishHeroSpin);
    }
  }, { once: true });

  /* ========== SCROLL REVEALS ========== */
  gsap.utils.toArray('.reveal').forEach((el) => {
    gsap.to(el, { opacity: 1, y: 0, duration: 1, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%' } });
  });

  gsap.set('.hero-eyebrow, .hero-title, .hero-ctas', { opacity:0, y: 20 });
  gsap.to('.hero-eyebrow', { opacity:1, y:0, duration:1, delay:0.4, ease:'power3.out' });
  gsap.to('.hero-title', { opacity:1, y:0, duration:1.1, delay:0.55, ease:'power3.out' });
  gsap.to('.hero-ctas', { opacity:1, y:0, duration:1, delay:0.9, ease:'power3.out' });

  /* ========== CONTACT FORM — EmailJS ========== */
  const form = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');
  form.addEventListener('submit', function(e){
    e.preventDefault();
    const btn = form.querySelector('.submit-btn');
    if (!window.emailjs || EMAILJS_PUBLIC_KEY === 'YOUR_PUBLIC_KEY') {
      formStatus.textContent = 'Form is ready — add your EmailJS keys in the code to activate sending.';
      return;
    }
    btn.textContent = 'Sending...';
    emailjs.sendForm(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, form)
      .then(() => { btn.textContent = 'Sent'; formStatus.textContent = 'Thanks — I\'ll get back to you soon.'; form.reset(); })
      .catch(() => { btn.textContent = 'Let\'s Build'; formStatus.textContent = 'Something went wrong — email me directly instead.'; });
  });
