(() => {
  const STORAGE_KEYS = {
    certificates: 'utkode_certificates',
    skills: 'utkode_skills',
    services: 'utkode_services'
  };
  const projectAdminStatus = document.getElementById('project-admin-status');
  const manageButton = document.getElementById('manage-projects');
  const certificateGrid = document.getElementById('certificate-grid');
  const certificateAddButton = document.getElementById('add-certificate-trigger');
  const skillsGrid = document.getElementById('skills-grid');
  const servicesList = document.getElementById('services-list');

  function isAdminMode() {
    return document.documentElement.dataset.adminMode === 'true';
  }

  function createId(prefix) {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function isWebUrl(value) {
    if (!value) return true;
    if (/^data:(image\/(?:png|jpeg|gif|webp)|application\/pdf);base64,[a-z\d+/]+=*$/i.test(value)) return true;
    try {
      const protocol = new URL(value, document.baseURI).protocol;
      return protocol === 'https:' || protocol === 'http:'
        || (!/^[a-z][a-z\d+.-]*:/i.test(value) && !value.startsWith('//'));
    } catch (error) {
      if (!(error instanceof TypeError)) throw error;
      return false;
    }
  }

  function loadCollection(key, defaults, isValid) {
    const stored = localStorage.getItem(key);
    if (stored === null) return defaults();

    let parsed;
    try {
      parsed = JSON.parse(stored);
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      console.error(`Saved data for ${key} could not be parsed.`, error);
      return defaults();
    }
    if (!Array.isArray(parsed) || !parsed.every(isValid)) {
      console.error(`Saved data for ${key} has an invalid format and was not loaded.`);
      return defaults();
    }
    return parsed;
  }

  function saveCollection(key, records, statusElement) {
    try {
      localStorage.setItem(key, JSON.stringify(records));
    } catch (error) {
      console.error(`Data for ${key} could not be saved to local storage.`, error);
      statusElement.textContent = 'Could not save changes in this browser. Check storage availability and try again.';
      return false;
    }
    statusElement.textContent = '';
    return true;
  }

  function isValidCertificate(item) {
    return item !== null && typeof item === 'object'
      && typeof item.id === 'string'
      && typeof item.name === 'string'
      && typeof item.badge === 'string'
      && typeof item.issuer === 'string'
      && typeof item.credentialUrl === 'string'
      && isWebUrl(item.credentialUrl)
      && typeof item.imageUrl === 'string'
      && isWebUrl(item.imageUrl);
  }

  function isValidSkill(item) {
    return item !== null && typeof item === 'object'
      && typeof item.id === 'string'
      && typeof item.name === 'string'
      && typeof item.category === 'string'
      && typeof item.level === 'string';
  }

  function isValidService(item) {
    return item !== null && typeof item === 'object'
      && typeof item.id === 'string'
      && typeof item.title === 'string'
      && typeof item.description === 'string'
      && typeof item.iconTag === 'string';
  }

  function defaultCertificates() {
    return Array.from(certificateGrid.querySelectorAll('.cert-card'), (card, index) => ({
      id: `certificate-${index}`,
      name: card.querySelector('h4').textContent.trim(),
      badge: card.querySelector('.cert-icon').textContent.trim(),
      issuer: '',
      credentialUrl: card.querySelector('a')?.getAttribute('href') || '',
      imageUrl: ''
    }));
  }

  function defaultSkills() {
    const records = [];
    skillsGrid.querySelectorAll('.skill-cat').forEach(group => {
      const category = group.querySelector('h3').textContent.trim();
      group.querySelectorAll('li').forEach((item, index) => {
        records.push({
          id: `skill-${records.length}-${index}`,
          name: item.textContent.trim(),
          category,
          level: ''
        });
      });
    });
    return records;
  }

  function defaultServices() {
    return Array.from(servicesList.querySelectorAll('.service-row'), (row, index) => ({
      id: `service-${index}`,
      title: row.querySelector('h3').textContent.trim(),
      description: row.querySelector('p').textContent.trim(),
      iconTag: row.querySelector('.tech').textContent.trim()
    }));
  }

  let certificates = loadCollection(STORAGE_KEYS.certificates, defaultCertificates, isValidCertificate);
  let skills = loadCollection(STORAGE_KEYS.skills, defaultSkills, isValidSkill);
  let services = loadCollection(STORAGE_KEYS.services, defaultServices, isValidService);

  function removeButton(label, action, extraClass) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `admin-remove ${extraClass || ''}`.trim();
    button.textContent = '\u00d7';
    button.setAttribute('aria-label', `Remove ${label}`);
    button.addEventListener('click', action);
    return button;
  }

  function removeRecord(records, key, record, label, update) {
    if (!window.confirm(`Remove "${label}"?`)) return;
    const updated = records.filter(item => item.id !== record.id);
    if (!saveCollection(key, updated, projectAdminStatus)) return;
    update(updated);
    projectAdminStatus.textContent = `${label} removed.`;
    manageButton.focus();
  }

  function createCertificateCard(certificate) {
    const card = document.createElement('article');
    card.className = 'cert-card';

    if (certificate.imageUrl) {
      const image = document.createElement('img');
      image.className = 'cert-image';
      image.src = certificate.imageUrl;
      image.alt = `${certificate.name} certificate`;
      card.append(image);
    }

    const badge = document.createElement('div');
    badge.className = 'cert-icon';
    badge.textContent = certificate.badge;
    const title = document.createElement('h4');
    title.textContent = certificate.name;
    card.append(badge, title);

    if (certificate.issuer) {
      const issuer = document.createElement('p');
      issuer.className = 'cert-issuer';
      issuer.textContent = certificate.issuer;
      card.append(issuer);
    }
    if (certificate.credentialUrl) {
      const link = document.createElement('a');
      link.href = certificate.credentialUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'View certificate \u2197';
      card.append(link);
    }
    if (isAdminMode()) {
      card.append(removeButton(`certificate ${certificate.name}`, () => {
        removeRecord(certificates, STORAGE_KEYS.certificates, certificate, certificate.name, updated => {
          certificates = updated;
          renderCertificates();
        });
      }, 'cert-remove'));
    }
    return card;
  }

  function renderCertificates() {
    certificateGrid.replaceChildren();
    certificates.forEach(certificate => certificateGrid.append(createCertificateCard(certificate)));
    certificateGrid.append(certificateAddButton);
  }

  function renderSkills(includeReveal = false) {
    skillsGrid.replaceChildren();
    const categories = new Map();
    skills.forEach(skill => {
      if (!categories.has(skill.category)) categories.set(skill.category, []);
      categories.get(skill.category).push(skill);
    });

    categories.forEach((items, category) => {
      const group = document.createElement('div');
      group.className = includeReveal ? 'skill-cat reveal' : 'skill-cat';
      const heading = document.createElement('h3');
      heading.textContent = category;
      const list = document.createElement('ul');
      items.forEach(skill => {
        const item = document.createElement('li');
        const text = document.createElement('span');
        text.className = 'skill-item-text';
        text.append(document.createTextNode(skill.name));
        if (skill.level) {
          const level = document.createElement('span');
          level.className = 'skill-level';
          level.textContent = skill.level;
          text.append(level);
        }
        item.append(text);
        if (isAdminMode()) {
          item.append(removeButton(`skill ${skill.name}`, () => {
            removeRecord(skills, STORAGE_KEYS.skills, skill, skill.name, updated => {
              skills = updated;
              renderSkills();
            });
          }, 'skill-remove'));
        }
        list.append(item);
      });
      group.append(heading, list);
      skillsGrid.append(group);
    });
  }

  function createServiceRow(service) {
    const row = document.createElement('div');
    row.className = 'service-row';
    const title = document.createElement('h3');
    title.textContent = service.title;
    const tag = document.createElement('div');
    tag.className = 'tech';
    tag.textContent = service.iconTag;
    const description = document.createElement('p');
    description.textContent = service.description;
    row.append(title, tag, description);
    if (isAdminMode()) {
      row.append(removeButton(`service ${service.title}`, () => {
        removeRecord(services, STORAGE_KEYS.services, service, service.title, updated => {
          services = updated;
          renderServices();
        });
      }, 'service-remove'));
    }
    return row;
  }

  function renderServices() {
    servicesList.replaceChildren();
    services.forEach(service => servicesList.append(createServiceRow(service)));
  }

  renderCertificates();
  renderSkills(true);
  renderServices();

  window.addEventListener('portfolio-admin-mode-change', event => {
    const unlocked = event.detail.unlocked;
    document.querySelectorAll('[data-admin-add]').forEach(button => {
      button.hidden = !unlocked;
    });
    renderCertificates();
    renderSkills();
    renderServices();
  });

  function bindAddDialog(triggerId, dialogId, formId, focusId, errorId) {
    const trigger = document.getElementById(triggerId);
    const dialog = document.getElementById(dialogId);
    const form = document.getElementById(formId);
    const error = document.getElementById(errorId);
    trigger.addEventListener('click', () => {
      if (!isAdminMode()) return;
      form.reset();
      error.textContent = '';
      dialog.showModal();
      document.getElementById(focusId).focus();
    });
    return { dialog, form, error };
  }

  const certificateForm = bindAddDialog(
    'add-certificate-trigger', 'add-certificate-dialog', 'add-certificate-form',
    'certificate-name', 'add-certificate-error'
  );
  const skillForm = bindAddDialog(
    'add-skill-trigger', 'add-skill-dialog', 'add-skill-form',
    'skill-name', 'add-skill-error'
  );
  const serviceForm = bindAddDialog(
    'add-service-trigger', 'add-service-dialog', 'add-service-form',
    'service-title', 'add-service-error'
  );

  function normalizeWebUrl(value, optional) {
    const trimmed = value.trim();
    if (!trimmed && optional) return '';
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.href;
    } catch (error) {
      if (!(error instanceof TypeError)) throw error;
    }
    return null;
  }

  function readUpload(file, maxBytes) {
    return new Promise((resolve, reject) => {
      if (file.size > maxBytes) {
        reject(new Error('The selected file is too large.'));
        return;
      }
      const reader = new FileReader();
      reader.addEventListener('load', () => resolve(String(reader.result)));
      reader.addEventListener('error', () => reject(new Error('The selected file could not be read.')));
      reader.readAsDataURL(file);
    });
  }

  certificateForm.form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!certificateForm.form.reportValidity()) return;
    const formData = new FormData(certificateForm.form);
    const name = String(formData.get('name')).trim();
    const badge = String(formData.get('badge')).trim();
    const issuer = String(formData.get('issuer')).trim();
    const credentialInput = normalizeWebUrl(String(formData.get('credentialUrl')), true);
    const imageInput = normalizeWebUrl(String(formData.get('imageUrl')), true);
    const credentialFile = formData.get('credentialFile');
    const imageFile = formData.get('imageFile');
    if (!name || !badge || !issuer || credentialInput === null || imageInput === null
      || (!credentialInput && !(credentialFile instanceof File && credentialFile.size))) {
      certificateForm.error.textContent = 'Enter the certificate details and provide a credential URL or file.';
      return;
    }

    let credentialUrl = credentialInput;
    let imageUrl = imageInput;
    try {
      if (credentialFile instanceof File && credentialFile.size) {
        if (!/^application\/pdf$|^image\/(?:png|jpeg|gif|webp)$/i.test(credentialFile.type)) {
          throw new Error('Upload a PDF or image for the credential.');
        }
        credentialUrl = await readUpload(credentialFile, 2 * 1024 * 1024);
      }
      if (imageFile instanceof File && imageFile.size) {
        if (!/^image\/(?:png|jpeg|gif|webp)$/i.test(imageFile.type)) {
          throw new Error('Upload a PNG, JPEG, GIF, or WebP certificate image.');
        }
        imageUrl = await readUpload(imageFile, 1 * 1024 * 1024);
      }
    } catch (error) {
      certificateForm.error.textContent = error.message;
      return;
    }

    const certificate = { id: createId('certificate'), name, badge, issuer, credentialUrl, imageUrl };
    const updated = [...certificates, certificate];
    if (!saveCollection(STORAGE_KEYS.certificates, updated, certificateForm.error)) return;
    certificates = updated;
    renderCertificates();
    certificateForm.form.reset();
    certificateForm.dialog.close();
    projectAdminStatus.textContent = 'Certificate added.';
  });

  skillForm.form.addEventListener('submit', event => {
    event.preventDefault();
    if (!skillForm.form.reportValidity()) return;
    const formData = new FormData(skillForm.form);
    const name = String(formData.get('name')).trim();
    const category = String(formData.get('category')).trim();
    if (!name || !category) {
      skillForm.error.textContent = 'Skill name and category are required.';
      return;
    }

    const skill = {
      id: createId('skill'),
      name,
      category,
      level: String(formData.get('level'))
    };
    const updated = [...skills, skill];
    if (!saveCollection(STORAGE_KEYS.skills, updated, skillForm.error)) return;
    skills = updated;
    renderSkills();
    skillForm.form.reset();
    skillForm.dialog.close();
    projectAdminStatus.textContent = 'Skill added.';
  });

  serviceForm.form.addEventListener('submit', event => {
    event.preventDefault();
    if (!serviceForm.form.reportValidity()) return;
    const formData = new FormData(serviceForm.form);
    const title = String(formData.get('title')).trim();
    const description = String(formData.get('description')).trim();
    if (!title || !description) {
      serviceForm.error.textContent = 'Service title and description are required.';
      return;
    }

    const service = {
      id: createId('service'),
      title,
      description,
      iconTag: String(formData.get('iconTag')).trim()
    };
    const updated = [...services, service];
    if (!saveCollection(STORAGE_KEYS.services, updated, serviceForm.error)) return;
    services = updated;
    renderServices();
    serviceForm.form.reset();
    serviceForm.dialog.close();
    projectAdminStatus.textContent = 'Service added.';
  });

  [
    document.getElementById('admin-pin-dialog'),
    document.getElementById('add-project-dialog'),
    certificateForm.dialog,
    skillForm.dialog,
    serviceForm.dialog
  ].forEach(dialog => {
    dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
    dialog.querySelector('.dialog-cancel').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });
  });

  [certificateForm, skillForm, serviceForm].forEach(form => {
    form.dialog.addEventListener('close', () => {
      form.form.reset();
      form.error.textContent = '';
    });
  });
})();
