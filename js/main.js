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

  const PROJECTS_STORAGE_KEY = 'utkode_projects';
  const LEGACY_PROJECTS_STORAGE_KEY = 'portfolio-custom-projects';
  // Change this PIN as needed. This client-side gate is only a convenience, not secure authorization.
  const ADMIN_PIN = "1234";
  const projectList = document.getElementById('project-list');
  const projectInvite = projectList.querySelector('.project-invite');
  const manageProjectsButton = document.getElementById('manage-projects');
  const projectAdminStatus = document.getElementById('project-admin-status');
  const pinDialog = document.getElementById('admin-pin-dialog');
  const pinForm = document.getElementById('admin-pin-form');
  const pinInput = document.getElementById('admin-pin');
  const pinError = document.getElementById('admin-pin-error');
  const addProjectDialog = document.getElementById('add-project-dialog');
  const addProjectForm = document.getElementById('add-project-form');
  const addProjectError = document.getElementById('add-project-error');
  const addProjectTrigger = document.getElementById('add-project-trigger');

  function isAdminMode() {
    return document.documentElement.dataset.adminMode === 'true';
  }

  function isStoredProject(project) {
    return project !== null && typeof project === 'object'
      && typeof project.id === 'string'
      && typeof project.type === 'string'
      && typeof project.name === 'string'
      && typeof project.description === 'string'
      && Array.isArray(project.skills)
      && project.skills.every(skill => typeof skill === 'string')
      && typeof project.imageUrl === 'string'
      && isSafeProjectImage(project.imageUrl);
  }

  function isSafeProjectImage(value) {
    if (!value) return true;
    if (/^data:image\/(?:png|jpeg|gif|webp);base64,[a-z\d+/]+=*$/i.test(value)) return true;
    try {
      const protocol = new URL(value, document.baseURI).protocol;
      return protocol === 'https:' || protocol === 'http:'
        || (!/^[a-z][a-z\d+.-]*:/i.test(value) && !value.startsWith('//'));
    } catch (error) {
      if (!(error instanceof TypeError)) throw error;
      return false;
    }
  }

  function loadCustomProjects() {
    let storedProjects = localStorage.getItem(PROJECTS_STORAGE_KEY);
    let migratingLegacyProjects = false;
    if (storedProjects === null) {
      storedProjects = localStorage.getItem(LEGACY_PROJECTS_STORAGE_KEY);
      migratingLegacyProjects = storedProjects !== null;
    }
    if (storedProjects === null) return [];

    let parsedProjects;
    try {
      parsedProjects = JSON.parse(storedProjects);
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      console.error('Saved projects could not be parsed.', error);
      return [];
    }
    if (!Array.isArray(parsedProjects) || !parsedProjects.every(isStoredProject)) {
      console.error('Saved projects have an invalid format and were not loaded.');
      return [];
    }
    if (migratingLegacyProjects) {
      try {
        localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(parsedProjects));
        localStorage.removeItem(LEGACY_PROJECTS_STORAGE_KEY);
      } catch (error) {
        console.error('Existing projects could not be migrated to the new storage key.', error);
        projectAdminStatus.textContent = 'Existing projects loaded, but could not be migrated to the new storage key.';
      }
    }
    return parsedProjects;
  }

  let customProjects = loadCustomProjects();

  function saveCustomProjects(projects, statusElement) {
    try {
      localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(projects));
    } catch (error) {
      console.error('Projects could not be saved to local storage.', error);
      statusElement.textContent = 'Could not save projects in this browser. Check storage availability and try again.';
      return false;
    }
    statusElement.textContent = '';
    return true;
  }

  function createCustomProjectCard(project) {
    const card = document.createElement('article');
    card.className = 'project custom-project';

    const visual = document.createElement('div');
    visual.className = 'project-visual custom-project-visual';
    if (project.imageUrl) {
      const image = document.createElement('img');
      image.src = project.imageUrl;
      image.alt = `${project.name} project preview`;
      visual.append(image);
    } else {
      visual.classList.add('project-visual-placeholder');
      const mark = document.createElement('span');
      mark.className = 'project-placeholder-mark';
      mark.textContent = project.name.charAt(0).toUpperCase();
      visual.append(mark);
    }

    const details = document.createElement('div');
    details.className = 'custom-project-details';
    const category = document.createElement('div');
    category.className = 'project-cat';
    category.textContent = project.type;
    const title = document.createElement('h3');
    title.className = 'project-title display';
    title.textContent = project.name;
    const description = document.createElement('p');
    description.className = 'project-desc';
    description.textContent = project.description;
    details.append(category, title, description);

    if (project.skills.length) {
      const skills = document.createElement('div');
      skills.className = 'project-tech';
      project.skills.forEach(skill => {
        const tag = document.createElement('span');
        tag.textContent = skill;
        skills.append(tag);
      });
      details.append(skills);
    }

    if (isAdminMode()) {
      const deleteButton = document.createElement('button');
      deleteButton.className = 'admin-remove project-remove';
      deleteButton.type = 'button';
      deleteButton.textContent = '\u00d7';
      deleteButton.setAttribute('aria-label', `Remove project ${project.name}`);
      deleteButton.addEventListener('click', () => {
        if (!window.confirm(`Delete "${project.name}"?`)) return;
        const remainingProjects = customProjects.filter(item => item.id !== project.id);
        if (!saveCustomProjects(remainingProjects, projectAdminStatus)) return;
        customProjects = remainingProjects;
        card.remove();
        manageProjectsButton.focus();
        projectAdminStatus.textContent = 'Project deleted.';
      });
      details.append(deleteButton);
    }

    card.append(visual, details);
    return card;
  }

  function renderCustomProjects() {
    projectList.querySelectorAll('.custom-project').forEach(card => card.remove());
    customProjects.forEach(project => {
      projectList.insertBefore(createCustomProjectCard(project), projectInvite);
    });
  }

  function setAdminMode(unlocked) {
    document.documentElement.dataset.adminMode = String(unlocked);
    addProjectTrigger.hidden = !unlocked;
    manageProjectsButton.setAttribute('aria-pressed', String(unlocked));
    manageProjectsButton.setAttribute('aria-label', unlocked ? 'Lock admin mode' : 'Unlock admin mode');
    manageProjectsButton.querySelector('span').textContent = unlocked ? 'Lock' : 'Admin';
    renderCustomProjects();
    window.dispatchEvent(new CustomEvent('portfolio-admin-mode-change', {
      detail: { unlocked }
    }));
  }

  renderCustomProjects();

  manageProjectsButton.addEventListener('click', () => {
    if (isAdminMode()) {
      setAdminMode(false);
      return;
    }
    pinForm.reset();
    pinError.textContent = '';
    pinDialog.showModal();
    pinInput.focus();
  });

  pinForm.addEventListener('submit', event => {
    event.preventDefault();
    if (pinInput.value !== ADMIN_PIN) {
      pinError.textContent = 'That PIN is not correct. Please try again.';
      pinInput.value = '';
      pinInput.focus();
      return;
    }

    pinDialog.close();
    pinForm.reset();
    pinError.textContent = '';
    setAdminMode(true);
  });

  addProjectTrigger.addEventListener('click', () => {
    if (!isAdminMode()) return;
    addProjectForm.reset();
    addProjectError.textContent = '';
    addProjectDialog.showModal();
    document.getElementById('project-name').focus();
  });

  function readProjectImage(file) {
    return new Promise((resolve, reject) => {
      if (file.size > 1 * 1024 * 1024) {
        reject(new Error('Project images must be 1 MB or smaller.'));
        return;
      }
      if (!/^image\/(?:png|jpeg|gif|webp)$/i.test(file.type)) {
        reject(new Error('Upload a PNG, JPEG, GIF, or WebP project image.'));
        return;
      }
      const reader = new FileReader();
      reader.addEventListener('load', () => resolve(String(reader.result)));
      reader.addEventListener('error', () => reject(new Error('The project image could not be read.')));
      reader.readAsDataURL(file);
    });
  }

  addProjectForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (!addProjectForm.reportValidity()) return;

    const formData = new FormData(addProjectForm);
    const name = String(formData.get('name')).trim();
    const description = String(formData.get('description')).trim();
    const imageValue = String(formData.get('image')).trim();
    const imageFile = formData.get('imageFile');
    if (!name || !description) {
      addProjectError.textContent = 'Project name and description are required.';
      return;
    }

    let imageUrl = '';
    if (imageValue) {
      let parsedUrl;
      try {
        parsedUrl = new URL(imageValue);
      } catch (error) {
        if (!(error instanceof TypeError)) throw error;
        addProjectError.textContent = 'Enter a valid image URL.';
        return;
      }
      if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
        addProjectError.textContent = 'Use an HTTP or HTTPS image URL.';
        return;
      }
      imageUrl = parsedUrl.href;
    }
    if (imageFile instanceof File && imageFile.size) {
      try {
        imageUrl = await readProjectImage(imageFile);
      } catch (error) {
        addProjectError.textContent = error.message;
        return;
      }
    }

    const project = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      type: String(formData.get('type')),
      name,
      skills: String(formData.get('skills')).split(',').map(skill => skill.trim()).filter(Boolean),
      description,
      imageUrl
    };
    const updatedProjects = [...customProjects, project];
    if (!saveCustomProjects(updatedProjects, addProjectError)) return;

    customProjects = updatedProjects;
    projectList.insertBefore(createCustomProjectCard(project), projectInvite);
    addProjectForm.reset();
    addProjectDialog.close();
    projectAdminStatus.textContent = 'Project added.';
  });

  [pinDialog, addProjectDialog].forEach(dialog => {
    dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
    dialog.querySelector('.dialog-cancel').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });
  });
  pinDialog.addEventListener('close', () => {
    pinForm.reset();
    pinError.textContent = '';
  });
  addProjectDialog.addEventListener('close', () => {
    addProjectForm.reset();
    addProjectError.textContent = '';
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
  document.querySelector('.project-invite .project-link').addEventListener('click', event => {
    const contactSection = document.getElementById('contact');
    if (!contactSection) return;
    event.preventDefault();
    if (lenis) {
      lenis.scrollTo(contactSection);
    } else {
      contactSection.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  });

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
