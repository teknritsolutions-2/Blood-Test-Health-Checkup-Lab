(() => {
  'use strict';

  const root = document.documentElement;
  const site = new URL('../../', document.currentScript.src);
  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
  const getPreference = (key) => {
    try {
      return localStorage.getItem(`vitala-${key}`);
    } catch {
      return null;
    }
  };
  const savePreference = (key, value) => {
    try {
      localStorage.setItem(`vitala-${key}`, value);
    } catch {
      // The controls still work when browser storage is unavailable.
    }
  };

  let theme = getPreference('theme');
  root.dataset.theme = theme || (systemTheme.matches ? 'dark' : 'light');
  root.dir = getPreference('direction') === 'rtl' ? 'rtl' : 'ltr';

  const navigation = [
    { label: 'Home', links: [['Home Page 1', 'index.html'], ['Home Page 2', 'pages/homepage2.html']] },
    { label: 'About Us', path: 'pages/about.html' },
    { label: 'Tests & Packages', links: [
      ['All Tests', 'pages/test.html'],
      ['Health Packages', 'pages/test.html#packages'],
      ['Test Details', 'pages/test.html#test-details']
    ] },
    { label: 'Home Collection', path: 'pages/homecollection.html' },
    { label: 'Reports', links: [
      ['Track Report', 'pages/report.html#track-report'],
      ['Download Report', 'pages/report.html#download-report']
    ] },
    { label: 'Contact Us', path: 'pages/contact.html' },
    { label: 'Dashboard', links: [
      ['Admin Dashboard', 'pages/admindashboard.html'],
      ['Patient Dashboard', 'pages/patientdashboard.html']
    ] }
  ];

  const url = (path) => new URL(path, site).href.replaceAll('&', '&amp;');
  const icon = (name) => `<span class="icon icon--${name}" aria-hidden="true"></span>`;
  const navLink = (label, path, className) => `<a class="${className}" href="${url(path)}">${label}</a>`;
  const brand = `<a class="site-brand" href="${url('index.html')}" aria-label="Vitala Lab home">
    <img src="${url('assests/images/vitala-mark.png')}" width="44" height="44" alt="">
    <span>Vitala<span class="site-brand-accent">Lab</span></span>
  </a>`;
  const preferences = `<div class="header-preferences">
    <button class="icon-button" type="button" data-theme-toggle aria-label="Dark mode" aria-pressed="false">
      ${icon('theme')}
    </button>
    <button class="icon-button" type="button" data-direction-toggle aria-label="Right-to-left layout" aria-pressed="false">
      <span class="direction-label" aria-hidden="true" data-direction-label>LTR</span>
    </button>
  </div>`;

  function renderHeader(header) {
    const items = navigation.map(({ label, path, links }, index) => {
      if (path) return `<li>${navLink(label, path, 'nav-link')}</li>`;
      const panelId = `primary-dropdown-${index + 1}`;
      return `<li class="nav-group">
        <button type="button" class="nav-link dropdown-toggle" aria-expanded="false" aria-controls="${panelId}">
          ${label} ${icon('chevron')}
        </button>
        <ul class="nav-dropdown" id="${panelId}" hidden>
          ${links.map(([name, target]) => `<li>${navLink(name, target, 'dropdown-link')}</li>`).join('')}
        </ul>
      </li>`;
    }).join('');

    header.innerHTML = `<div class="header-inner">
      ${brand}
      <button type="button" class="icon-button menu-toggle" aria-label="Open navigation" aria-expanded="false" aria-controls="site-menu">
        ${icon('menu')}
      </button>
      <div class="site-menu" id="site-menu">
        <nav aria-label="Main navigation"><ul class="nav-list">${items}</ul></nav>
        <div class="header-actions">
          ${preferences}
          ${navLink('Book a Test', 'pages/homecollection.html', 'btn btn-primary header-booking')}
        </div>
      </div>
    </div>`;
  }

  function wirePreferences() {
    const themeButton = document.querySelector('[data-theme-toggle]');
    const directionButton = document.querySelector('[data-direction-toggle]');
    const directionLabel = document.querySelector('[data-direction-label]');

    function updateTheme() {
      root.dataset.theme = theme || (systemTheme.matches ? 'dark' : 'light');
      themeButton?.setAttribute('aria-pressed', root.dataset.theme === 'dark');
    }

    function updateDirection() {
      const isRtl = root.dir === 'rtl';
      directionButton?.setAttribute('aria-pressed', isRtl);
      if (directionLabel) directionLabel.textContent = isRtl ? 'RTL' : 'LTR';
    }

    themeButton?.addEventListener('click', () => {
      theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      savePreference('theme', theme);
      updateTheme();
    });
    directionButton?.addEventListener('click', () => {
      root.dir = root.dir === 'rtl' ? 'ltr' : 'rtl';
      savePreference('direction', root.dir);
      updateDirection();
      document.dispatchEvent(new Event('site:directionchange'));
    });
    systemTheme.addEventListener('change', updateTheme);
    updateTheme();
    updateDirection();
  }

  function wireHeader(header) {
    const inner = header.querySelector('.header-inner');
    const brandLink = header.querySelector('.site-brand');
    const toggle = header.querySelector('.menu-toggle');
    const menu = header.querySelector('.site-menu');
    const navList = header.querySelector('.nav-list');
    const actions = header.querySelector('.header-actions');
    const groups = Array.from(header.querySelectorAll('.nav-group'), (item) => ({
      item,
      button: item.querySelector('button'),
      panel: item.querySelector('.nav-dropdown'),
      links: Array.from(item.querySelectorAll('a'))
    }));
    let openGroup = null;

    function positionDropdown() {
      if (!openGroup || header.hasAttribute('data-compact')) return;
      const panel = openGroup.panel;
      panel.style.removeProperty('--dropdown-shift');
      const bounds = panel.getBoundingClientRect();
      const viewportWidth = root.clientWidth;
      const inset = 12;
      const shift = Math.max(inset - bounds.left, Math.min(0, viewportWidth - inset - bounds.right));
      panel.style.setProperty('--dropdown-shift', `${shift}px`);
    }

    function closeDropdown(restoreFocus = false) {
      if (!openGroup) return;
      const { button, panel } = openGroup;
      openGroup = null;
      button.setAttribute('aria-expanded', 'false');
      panel.hidden = true;
      if (restoreFocus) button.focus();
    }

    function showDropdown(group) {
      closeDropdown();
      openGroup = group;
      group.button.setAttribute('aria-expanded', 'true');
      group.panel.hidden = false;
      positionDropdown();
    }

    function setMenu(open, restoreFocus = false) {
      if (!open) closeDropdown();
      header.toggleAttribute('data-menu-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
      if (restoreFocus) toggle.focus();
    }

    function updateLayout() {
      const isCompact = header.hasAttribute('data-compact');
      // Measure the unwrapped controls with desktop styles, even when the menu is collapsed.
      header.setAttribute('data-measuring', '');
      const gap = (element) => parseFloat(getComputedStyle(element).columnGap) || 0;
      const width = (element) => element.getBoundingClientRect().width;
      const required = width(brandLink) + width(navList) + width(actions) + gap(inner) + gap(menu);
      header.removeAttribute('data-measuring');

      const compact = required > width(inner) + 0.5;
      if (compact !== isCompact) {
        const focused = document.activeElement;
        const focusWasInMenu = menu.contains(focused);
        const focusWasOnToggle = focused === toggle;
        const focusedDropdown = openGroup?.panel.contains(focused) ? openGroup : null;
        header.toggleAttribute('data-compact', compact);
        setMenu(false);
        if (compact && focusWasInMenu) toggle.focus();
        else if (!compact && focusWasOnToggle) navList.querySelector('.nav-link').focus();
        else if (!compact && focusedDropdown) focusedDropdown.button.focus();
      }
      positionDropdown();
    }

    for (const group of groups) {
      group.button.addEventListener('click', () => {
        if (openGroup === group) closeDropdown();
        else showDropdown(group);
      });
      group.button.addEventListener('keydown', (event) => {
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
        event.preventDefault();
        if (openGroup !== group) showDropdown(group);
        group.links.at(event.key === 'ArrowDown' ? 0 : -1).focus();
      });
      group.panel.addEventListener('keydown', (event) => {
        const index = group.links.indexOf(document.activeElement);
        let nextIndex;
        switch (event.key) {
          case 'ArrowDown': nextIndex = (index + 1) % group.links.length; break;
          case 'ArrowUp': nextIndex = (index + group.links.length - 1) % group.links.length; break;
          case 'Home': nextIndex = 0; break;
          case 'End': nextIndex = group.links.length - 1; break;
          default: return;
        }
        event.preventDefault();
        group.links[nextIndex].focus();
      });
    }

    toggle.addEventListener('click', () => setMenu(!header.hasAttribute('data-menu-open')));
    document.addEventListener('click', (event) => {
      if (!header.contains(event.target)) setMenu(false);
      else if (openGroup && !openGroup.item.contains(event.target)) closeDropdown();
    });
    document.addEventListener('focusin', (event) => {
      if (!header.contains(event.target)) setMenu(false);
      else if (openGroup && !openGroup.item.contains(event.target)) closeDropdown();
    });
    header.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      if (openGroup) closeDropdown(true);
      else if (header.hasAttribute('data-menu-open')) setMenu(false, true);
      else return;
      event.preventDefault();
    });
    menu.addEventListener('click', (event) => {
      const link = event.target.closest('a[href]');
      if (!link || !link.hash || link.pathname !== location.pathname || event.defaultPrevented ||
          event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const section = document.getElementById(decodeURIComponent(link.hash.slice(1)));
      if (!section) return;
      setMenu(false);
      section.focus({ preventScroll: true });
    });

    function updateActiveLinks() {
      const current = new URL(location.href);
      const normalizedPath = (pathname) => pathname.replace(/\/$/, '/index.html');
      const matchesPage = (link) => normalizedPath(link.pathname) === normalizedPath(current.pathname);
      for (const link of menu.querySelectorAll('a')) {
        link.removeAttribute('aria-current');
        if (link.classList.contains('header-booking') || !matchesPage(link)) continue;
        if (link.hash && link.hash === current.hash) link.setAttribute('aria-current', 'location');
        if (!link.hash && (!link.classList.contains('dropdown-link') || !current.hash)) {
          link.setAttribute('aria-current', 'page');
        }
      }
      for (const group of groups) {
        group.button.classList.toggle('is-current', group.links.some(matchesPage));
      }
    }

    const observer = new ResizeObserver(updateLayout);
    observer.observe(inner);
    document.fonts.ready.then(updateLayout);
    document.addEventListener('site:directionchange', positionDropdown);
    window.addEventListener('hashchange', updateActiveLinks);
    updateActiveLinks();
    updateLayout();
  }

  // Set these values to the laboratory's published details for the footer and Contact Us.
  const contactDetails = {
    address: '',
    city: '',
    state: '',
    mapUrl: '',
    phone: '',
    email: '',
    hours: '',
    schedule: { weekdays: '', saturday: '', sunday: '', holidays: '' }
  };

  function renderFooter(footer) {
    const socialProfiles = [
      ['Facebook', 'f39e', ''],
      ['Instagram', 'f16d', ''],
      ['LinkedIn', 'f0e1', ''],
      ['YouTube', 'f167', '']
    ];
    const exploreLinks = [
      ['Home', 'index.html'],
      ['About Us', 'pages/about.html'],
      ['Tests &amp; Packages', 'pages/test.html'],
      ['Home Collection', 'pages/homecollection.html'],
      ['Contact Us', 'pages/contact.html']
    ];
    const patientLinks = [
      ['Book a Test', 'pages/homecollection.html'],
      ['Health Packages', 'pages/test.html#packages'],
      ['Track Your Report', 'pages/report.html#track-report'],
      ['Download Reports', 'pages/report.html#download-report'],
      ['Patient Login', 'pages/login.html'],
      ['Patient Dashboard', 'pages/patientdashboard.html']
    ];
    const footerIcon = (glyph, classes = '') => `<span class="stackly-footer-icon ${classes}" aria-hidden="true">&#x${glyph};</span>`;
    const list = (links) => links.map(([label, path]) => `<li>${navLink(label, path, 'stackly-footer-link')}</li>`).join('');
    const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
    const escapeText = (value) => value.replace(/[&<>"]/g, (character) => entities[character]);

    const socialItems = socialProfiles.map(([label, glyph, profile]) => {
      const symbol = footerIcon(glyph, 'stackly-footer-icon--brand');
      if (profile) {
        return `<li><a class="stackly-footer-social-icon" href="${url(profile)}" aria-label="${label}">${symbol}</a></li>`;
      }
      return `<li><span class="stackly-footer-social-icon" role="img" aria-label="${label} profile placeholder" title="${label} profile placeholder">${symbol}</span></li>`;
    }).join('');
    const contactItems = [
      ['Address', 'f3c5', contactDetails.address || 'Laboratory Address — Add Your Location'],
      ['Phone', 'f095', contactDetails.phone || 'Add phone number', contactDetails.phone && `tel:${contactDetails.phone.replace(/[^\d+]/g, '')}`],
      ['Email', 'f0e0', contactDetails.email || 'Add email address', contactDetails.email && `mailto:${contactDetails.email}`],
      ['Working Hours', 'f017', contactDetails.hours || 'Add working hours']
    ].map(([label, glyph, value, href]) => {
      const text = href ? `<a class="stackly-footer-contact-link" href="${url(href)}"><bdi dir="ltr">${escapeText(value)}</bdi></a>` : escapeText(value);
      return `<li class="stackly-footer-contact-item">
        <span class="stackly-footer-contact-icon">${footerIcon(glyph)}</span>
        <div><span class="stackly-footer-contact-label">${label}</span><span class="stackly-footer-contact-value">${text}</span></div>
      </li>`;
    }).join('');

    footer.innerHTML = `<div class="container stackly-footer-container">
      <section class="stackly-footer-newsletter" aria-labelledby="stackly-footer-newsletter-heading">
        <div class="stackly-footer-newsletter-copy">
          <p class="stackly-footer-eyebrow">Stay Informed</p>
          <h2 class="stackly-footer-newsletter-title" id="stackly-footer-newsletter-heading">Better Health Begins With Better Awareness.</h2>
          <p class="stackly-footer-newsletter-description">Receive helpful wellness insights, preventive health information, and updates about our diagnostic services.</p>
        </div>
        <form class="stackly-footer-form" method="post" novalidate aria-labelledby="stackly-footer-newsletter-heading" aria-describedby="stackly-footer-disclosure">
          <label class="stackly-footer-field-label" for="stackly-footer-email">Email address</label>
          <div class="stackly-footer-subscribe-row">
            <input class="stackly-footer-input" id="stackly-footer-email" name="email" type="email" dir="ltr" autocomplete="email" placeholder="you@example.com" required>
            <button class="btn stackly-footer-subscribe" type="submit">Subscribe ${footerIcon('f061', 'stackly-footer-icon--arrow')}</button>
          </div>
          <p class="stackly-footer-disclosure" id="stackly-footer-disclosure">Demo signup. Your address stays in this preview.</p>
          <p class="stackly-footer-feedback stackly-footer-error" id="stackly-footer-email-error" role="alert"></p>
          <p class="stackly-footer-feedback stackly-footer-success" role="status"></p>
        </form>
      </section>

      <div class="stackly-footer-grid">
        <section class="stackly-footer-column" aria-label="About Vitala Lab">
          <a class="stackly-footer-brand" href="${url('index.html')}" aria-label="Vitala Lab home">
            <img class="stackly-footer-logo" src="${url('assests/images/vitala-mark.png')}" width="48" height="48" alt="" loading="lazy">
            <span class="stackly-footer-brand-name" dir="ltr">Vitala <span class="stackly-footer-brand-accent">Lab</span></span>
          </a>
          <p class="stackly-footer-intro">Making diagnostic healthcare more accessible through modern laboratory services, convenient sample collection, and thoughtful patient support.</p>
          <div class="stackly-footer-socials">
            <ul class="stackly-footer-social-list" aria-label="Social media profiles" role="list">${socialItems}</ul>
            ${socialProfiles.some(([, , profile]) => !profile) ? '<p class="stackly-footer-social-note">Social profile placeholders</p>' : ''}
          </div>
        </section>
        <nav class="stackly-footer-column" aria-labelledby="stackly-footer-explore">
          <h2 class="stackly-footer-title" id="stackly-footer-explore">Explore</h2>
          <ul class="stackly-footer-links" role="list">${list(exploreLinks)}</ul>
        </nav>
        <nav class="stackly-footer-column" aria-labelledby="stackly-footer-patient">
          <h2 class="stackly-footer-title" id="stackly-footer-patient">Patient Services</h2>
          <ul class="stackly-footer-links" role="list">${list(patientLinks)}</ul>
        </nav>
        <section class="stackly-footer-column" aria-labelledby="stackly-footer-contact">
          <h2 class="stackly-footer-title" id="stackly-footer-contact">Get in Touch</h2>
          <ul class="stackly-footer-contact-list" role="list">${contactItems}</ul>
        </section>
      </div>

      <div class="stackly-footer-bottom">
        <p class="stackly-footer-copyright">© ${new Date().getFullYear()} Vitala Lab. All Rights Reserved.</p>
        <p class="stackly-footer-tagline">Precision in Every Test. Care in Every Step.</p>
      </div>
    </div>`;

    const form = footer.querySelector('.stackly-footer-form');
    const email = form.elements.namedItem('email');
    const error = form.querySelector('[role="alert"]');
    const success = form.querySelector('[role="status"]');

    function clearFeedback() {
      email.removeAttribute('aria-invalid');
      email.removeAttribute('aria-errormessage');
      error.textContent = '';
      success.textContent = '';
    }

    email.addEventListener('input', clearFeedback);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      clearFeedback();
      email.value = email.value.trim();
      if (!email.validity.valid) {
        error.textContent = email.value ? 'Enter a valid email address.' : 'Enter your email address.';
        email.setAttribute('aria-invalid', 'true');
        email.setAttribute('aria-errormessage', error.id);
        email.focus();
        return;
      }
      form.reset();
      success.textContent = 'Demo complete. Your email passed validation.';
    });
  }

  function localCalendarDate(date = new Date()) {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return date.getFullYear() + '-' + month + '-' + day;
  }

  function wireHomeBooking(form) {
    const fields = Array.from(form.querySelectorAll('input, select'));
    const name = form.elements.namedItem('fullName');
    const mobile = form.elements.namedItem('mobile');
    const area = form.elements.namedItem('area');
    const date = form.elements.namedItem('collectionDate');
    const error = form.querySelector('.home1-booking-error');
    const status = form.querySelector('.home1-booking-status');
    let invalidField = null;

    function updateDateLimit() {
      date.min = localCalendarDate();
    }

    function clearError() {
      invalidField?.removeAttribute('aria-invalid');
      invalidField?.removeAttribute('aria-errormessage');
      invalidField = null;
      error.textContent = '';
    }

    form.addEventListener('input', (event) => {
      event.target.setCustomValidity('');
      if (event.target === invalidField) clearError();
      status.textContent = '';
    });
    date.addEventListener('focus', updateDateLimit);

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      clearError();
      status.textContent = '';
      updateDateLimit();

      name.setCustomValidity(name.value.trim() ? '' : 'Enter a full name.');
      area.setCustomValidity(area.value.trim() ? '' : 'Enter a city or area.');
      const mobileNumber = mobile.value.replace(/[\s()-]/g, '');
      const validNumber = /^(?:\+91)?[6-9]\d{9}$/.test(mobileNumber);
      mobile.setCustomValidity(validNumber ? '' : 'Enter a 10-digit Indian mobile number, with +91 if needed.');
      date.setCustomValidity(date.validity.rangeUnderflow ? 'Choose today or a future date.' : '');

      invalidField = fields.find((field) => !field.validity.valid);
      if (invalidField) {
        error.textContent = invalidField.labels[0].textContent + ' — ' + invalidField.validationMessage;
        invalidField.setAttribute('aria-invalid', 'true');
        invalidField.setAttribute('aria-errormessage', error.id);
        invalidField.focus();
        return;
      }

      form.reset();
      status.textContent = 'Demo complete. This was a sample request.';
    });

    updateDateLimit();
    form.noValidate = true;
    form.querySelector('button[type="submit"]').disabled = false;
  }

  function wireHomeCarousel(carousel) {
    const track = carousel.querySelector('.home1-carousel-track');
    const slides = Array.from(track.children);
    const previous = carousel.querySelector('[data-home1-previous]');
    const next = carousel.querySelector('[data-home1-next]');
    const status = carousel.querySelector('[data-home1-carousel-status]');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let scrollFrame = 0;

    const isRtl = () => root.dir === 'rtl';
    const visibleSlides = () => Number(getComputedStyle(track).getPropertyValue('--home1-visible-reviews'));
    const lastIndex = () => slides.length - visibleSlides();
    const leadingEdge = (element) => {
      const bounds = element.getBoundingClientRect();
      return isRtl() ? bounds.right : bounds.left;
    };

    function firstVisibleSlide() {
      const edge = leadingEdge(track);
      const offsets = slides.map((slide) => Math.abs(leadingEdge(slide) - edge));
      return Math.min(offsets.indexOf(Math.min(...offsets)), lastIndex());
    }

    function updateControls() {
      const leadingIndex = firstVisibleSlide();
      previous.setAttribute('aria-disabled', String(leadingIndex === 0));
      next.setAttribute('aria-disabled', String(leadingIndex === lastIndex()));
      const position = 'Showing testimonials ' + (leadingIndex + 1) + ' to ' +
        (leadingIndex + visibleSlides()) + ' of ' + slides.length + '.';
      if (status.textContent !== position) status.textContent = position;
    }

    function goTo(index) {
      const target = slides[Math.max(0, Math.min(index, lastIndex()))];
      track.scrollBy({
        left: leadingEdge(target) - leadingEdge(track),
        behavior: reducedMotion.matches ? 'instant' : 'smooth'
      });
    }

    previous.addEventListener('click', () => goTo(firstVisibleSlide() - 1));
    next.addEventListener('click', () => goTo(firstVisibleSlide() + 1));
    track.addEventListener('keydown', (event) => {
      const forward = isRtl() ? 'ArrowLeft' : 'ArrowRight';
      const backward = isRtl() ? 'ArrowRight' : 'ArrowLeft';
      let index;
      if (event.key === forward) index = firstVisibleSlide() + 1;
      else if (event.key === backward) index = firstVisibleSlide() - 1;
      else if (event.key === 'Home') index = 0;
      else if (event.key === 'End') index = lastIndex();
      else return;
      event.preventDefault();
      goTo(index);
    });
    track.addEventListener('scroll', () => {
      if (scrollFrame) return;
      scrollFrame = requestAnimationFrame(() => {
        scrollFrame = 0;
        updateControls();
      });
    }, { passive: true });
    const observer = new ResizeObserver(updateControls);
    observer.observe(track);
    document.addEventListener('site:directionchange', updateControls);
    updateControls();
  }

  function wireHome2Services(section) {
    const list = section.querySelector('[role="tablist"]');
    const tabs = Array.from(list.querySelectorAll('[role="tab"]'));
    const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));

    function selectTab(index) {
      tabs.forEach((tab, tabIndex) => {
        const selected = tabIndex === index;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
        panels[tabIndex].hidden = !selected;
      });
    }

    tabs.forEach((tab, index) => tab.addEventListener('click', () => selectTab(index)));
    list.addEventListener('keydown', (event) => {
      const current = tabs.indexOf(event.target);
      let next;
      if (event.key === 'ArrowDown') next = (current + 1) % tabs.length;
      else if (event.key === 'ArrowUp') next = (current + tabs.length - 1) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;

      event.preventDefault();
      selectTab(next);
      tabs[next].focus();
    });
  }


  const diagnosticCategories = [
    ['blood', 'Blood Tests'],
    ['diabetes', 'Diabetes'],
    ['thyroid', 'Thyroid'],
    ['heart', 'Heart Health'],
    ['vitamins', 'Vitamins'],
    ['liver-kidney', 'Liver & Kidney']
  ];

  const diagnosticItems = [
    {
      id: 'cbc', category: 'blood', glyph: 'f492', title: 'Complete Blood Count (CBC)',
      description: 'Measures blood cells, platelets, and haemoglobin.',
      parameters: ['Red blood cell count', 'White blood cell count', 'Platelets', 'Haemoglobin'],
      keywords: 'hemoglobin full blood count fbc', price: 399, turnaround: '1 business day'
    },
    {
      id: 'fbs', category: 'diabetes', glyph: 'f043', title: 'Fasting Blood Sugar (FBS)',
      description: 'Measures blood glucose as part of a fasting test.',
      parameters: ['Fasting blood glucose'], keywords: 'fasting plasma glucose fpg',
      preparation: 'Confirm fasting instructions', price: 249, turnaround: '1 business day'
    },
    {
      id: 'hba1c', category: 'diabetes', glyph: 'f21e', title: 'HbA1c',
      description: 'Measures glycated haemoglobin to reflect average blood glucose over time.',
      parameters: ['Haemoglobin A1c'], keywords: 'a1c hb a1c hemoglobin glucose',
      price: 549, turnaround: '1–2 business days'
    },
    {
      id: 'thyroid', category: 'thyroid', glyph: 'f0c3', title: 'Thyroid Profile (T3, T4, TSH)',
      description: 'Measures selected hormones used to assess thyroid function.',
      parameters: ['T3', 'T4', 'TSH'], keywords: 'thyroid panel hormone',
      price: 699, turnaround: '1–2 business days'
    },
    {
      id: 'lipid', category: 'heart', glyph: 'f004', title: 'Lipid Profile',
      description: 'Measures cholesterol and triglycerides in a blood sample.',
      parameters: ['Total cholesterol', 'HDL cholesterol', 'LDL cholesterol', 'Triglycerides'],
      preparation: 'Confirm fasting requirements', price: 599, turnaround: '1–2 business days'
    },
    {
      id: 'lft', category: 'liver-kidney', glyph: 'f48e', title: 'Liver Function Test (LFT)',
      description: 'Checks selected proteins, enzymes, and other markers associated with the liver.',
      parameters: ['ALT', 'AST', 'Bilirubin', 'Albumin'], price: 799, turnaround: '1–2 business days'
    },
    {
      id: 'kft', category: 'liver-kidney', glyph: 'f0f1', title: 'Kidney Function Test (KFT)',
      description: 'Reviews blood markers commonly used when assessing kidney function.',
      parameters: ['Creatinine', 'Blood urea nitrogen'], keywords: 'renal function',
      price: 749, turnaround: '1–2 business days'
    },
    {
      id: 'vitamin-d', category: 'vitamins', glyph: 'f185', title: 'Vitamin D Test',
      description: 'Measures a form of vitamin D used to assess vitamin D status.',
      parameters: ['25-hydroxyvitamin D'], price: 999, turnaround: '2–3 business days'
    },
    {
      id: 'vitamin-b12', category: 'vitamins', glyph: 'f484', title: 'Vitamin B12 Test',
      description: 'Measures vitamin B12 in a blood sample.',
      parameters: ['Vitamin B12'], keywords: 'cobalamin vitamin b 12',
      price: 899, turnaround: '2–3 business days'
    },
    {
      id: 'iron', category: 'blood', glyph: 'f469', title: 'Iron Profile',
      description: 'Reviews selected markers associated with iron levels and stores.',
      parameters: ['Serum iron', 'Ferritin', 'Transferrin saturation'], price: 949, turnaround: '1–2 business days'
    },
    {
      id: 'urine-routine', category: 'liver-kidney', glyph: 'f043', title: 'Urine Routine Examination',
      description: 'Examines selected physical and chemical features of a urine sample.',
      sample: 'Urine', keywords: 'urinalysis', parameters: ['Appearance', 'Protein', 'Glucose'],
      preparation: 'Confirm collection instructions', price: 299, turnaround: '1 business day'
    },
    {
      id: 'electrolyte', category: 'liver-kidney', glyph: 'f0e7', title: 'Electrolyte Panel',
      description: 'Measures selected electrolytes that help regulate fluid balance.',
      parameters: ['Sodium', 'Potassium', 'Chloride', 'Bicarbonate'],
      price: 649, turnaround: '1–2 business days'
    },
    {
      id: 'comprehensive-wellness', glyph: 'f46d', title: 'Comprehensive Wellness Package',
      description: 'A broad sample checkup covering blood counts, glucose, cholesterol, and thyroid markers.',
      tests: ['cbc', 'hba1c', 'lipid', 'thyroid'], price: 1999, turnaround: '2–3 business days'
    },
    {
      id: 'essential-health', glyph: 'f46d', title: 'Essential Health Check',
      description: 'Example routine screening with blood count and glucose measurements.',
      tests: ['cbc', 'fbs'], price: 599, turnaround: '1–2 business days'
    },
    {
      id: 'advanced-heart', glyph: 'f21e', title: 'Advanced Heart Health Package',
      description: 'An illustrative grouping of cholesterol, blood glucose, and electrolyte tests.',
      tests: ['lipid', 'hba1c', 'electrolyte'], price: 1599, turnaround: '2–3 business days'
    },
    {
      id: 'executive-screening', glyph: 'f46d', title: 'Executive Preventive Screening',
      description: 'A sample package with a wider selection of screening tests and sample types.',
      tests: ['cbc', 'lipid', 'lft', 'kft', 'urine-routine', 'vitamin-d'],
      price: 3299, turnaround: '3–4 business days'
    },
    {
      id: 'vitamin-iron-check', glyph: 'f469', title: 'Vitamin & Iron Check',
      description: 'A combined blood test package with one home collection request.',
      tests: ['vitamin-d', 'vitamin-b12', 'iron'], price: 2299, turnaround: '2–3 business days'
    }
  ];

  const diagnosticById = new Map(diagnosticItems.map((item) => [item.id, item]));
  const diagnosticType = (item) => item.tests ? 'package' : 'test';
  const diagnosticTestsFor = (item) => item.tests ? item.tests.map((id) => diagnosticById.get(id)) : [item];
  const diagnosticQuery = (item) => new URLSearchParams({ [diagnosticType(item)]: item.id }).toString();
  const diagnosticSample = (item) => [...new Set(diagnosticTestsFor(item).map((test) => test.sample || 'Blood'))].join(' and ');
  const diagnosticPreparation = (item) => item.preparation || (item.tests ? 'Confirm preparation for each test' : 'Confirm with the laboratory');

  if (location.pathname.endsWith('/patientdashboard.html')) {
    window.VitalaDiagnostics = Object.freeze({
      categories: diagnosticCategories,
      items: diagnosticItems,
      sample: diagnosticSample,
      preparation: diagnosticPreparation,
      bookingQuery: diagnosticQuery
    });
  }

  function diagnosticFromUrl() {
    const params = new URLSearchParams(location.search);
    for (const type of ['test', 'package']) {
      const item = diagnosticById.get(params.get(type));
      if (item && diagnosticType(item) === type) return item;
    }
    return null;
  }

  function populateDiagnosticPicker(select) {
    for (const [type, label] of [['test', 'Diagnostic tests'], ['package', 'Health packages']]) {
      const group = document.createElement('optgroup');
      group.label = label;
      for (const item of diagnosticItems) {
        if (diagnosticType(item) === type) group.append(new Option(item.title, item.id));
      }
      select.append(group);
    }
  }

  function wireTestsPage(page) {
    const form = page.querySelector('[data-tests-search]');
    const query = form.elements.namedItem('q');
    const category = form.elements.namedItem('category');
    const categoryStrip = page.querySelector('[data-tests-categories]');
    const testGrid = page.querySelector('[data-tests-grid]');
    const packages = page.querySelector('[data-tests-packages]');
    const resultCount = page.querySelector('[data-tests-count]');
    const noTests = page.querySelector('[data-tests-empty="test"]');
    const noPackages = page.querySelector('[data-tests-empty="package"]');
    const details = page.querySelector('#test-details');
    const featured = page.querySelector('[data-tests-featured]');
    const detailPicker = page.querySelector('#tests-detail-select');
    const detailName = page.querySelector('[data-tests-detail-name]');
    const detailBody = page.querySelector('[data-tests-detail-body]');
    const defaultItem = diagnosticById.get('cbc');
    const formatPrice = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
    const glyph = (code) => '<span class="tests-icon" aria-hidden="true">&#x' + code + ';</span>';
    const price = (item) => '<div class="tests-price"><span>Demo price</span><strong><bdi>' + formatPrice.format(item.price) + '</bdi></strong></div>';
    const book = (item, label) => '<a class="btn btn-primary" href="homecollection.html?' + diagnosticQuery(item) + '" aria-label="' + label + ': ' + item.title + '">' + label + '</a>';
    const detail = (item, label) => '<a class="btn btn-outline" href="?' + diagnosticQuery(item) + '#test-details" data-tests-detail="' + item.id + '" aria-label="' + label + ': ' + item.title + '">' + label + '</a>';
    const normalize = (value) => value.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

    for (const [value, label] of diagnosticCategories) category.append(new Option(label, value));
    categoryStrip.innerHTML = [['', 'All Tests'], ...diagnosticCategories].map(([value, label]) =>
      '<button type="button" data-tests-category="' + value + '" aria-pressed="false" aria-controls="all-tests packages">' + label + '</button>'
    ).join('');
    const categoryButtons = Array.from(categoryStrip.querySelectorAll('button'));

    const searchIndex = diagnosticItems.map((item) => {
      const tests = diagnosticTestsFor(item);
      const categories = new Set(tests.flatMap((test) => test.sample === 'Urine' ? [test.category] : ['blood', test.category]));
      const names = diagnosticCategories.filter(([id]) => categories.has(id)).map(([, name]) => name);
      const searchable = normalize([
        item.title, item.description, ...names,
        ...tests.flatMap((test) => [test.title, test.sample || 'Blood', test.keywords || '', ...test.parameters])
      ].join(' '));
      return { item, categories, searchable };
    });

    function renderTest(item) {
      return '<article class="tests-card" data-tests-card="' + item.id + '">' +
        '<span class="tests-symbol">' + glyph(item.glyph) + '</span>' +
        '<h3>' + item.title + '</h3><p>' + item.description + '</p>' +
        '<dl class="tests-card-facts"><div><dt>Sample type</dt><dd>' + diagnosticSample(item) + '</dd></div>' +
        '<div><dt>Illustrative prep</dt><dd>' + diagnosticPreparation(item) + '</dd></div></dl>' +
        price(item) + '<div class="tests-card-actions">' + detail(item, 'View Details') + book(item, 'Book Test') + '</div></article>';
    }

    function renderPackage(item, layout = 'summary') {
      const image = layout === 'featured' ? '<figure class="tests-package-media"><img src="' + url('assests/images/tests-package.webp') +
        '" width="1000" height="563" alt="A teal stethoscope and capped sample tubes beside a cream folder" loading="lazy"></figure>' : '';
      const isCompanion = layout === 'companion';
      const heading = isCompanion ? '<h3 class="tests-package-companion-heading"><span class="tests-symbol">' +
        glyph(item.glyph) + '</span><span>' + item.title + '</span></h3>' : '<h3>' + item.title + '</h3>';
      const booking = price(item) + '<div class="tests-card-actions">' +
        detail(item, 'View Details') + book(item, 'Book Package') + '</div>';
      const included = diagnosticTestsFor(item).map((test) => test.title).join(', ');
      return '<article class="tests-package-' + layout + '" data-tests-card="' + item.id + '">' +
        image + '<div class="tests-package-copy">' + heading + '<p>' + item.description + '</p>' +
        '<p class="tests-package-included"><strong>Example tests</strong> ' + included + '</p>' +
        (isCompanion ? '<div class="tests-package-companion-footer">' + booking + '</div>' : booking) + '</div></article>';
    }

    const testItems = diagnosticItems.filter((item) => !item.tests);
    const packageItems = diagnosticItems.filter((item) => item.tests);
    const showcased = ['comprehensive-wellness', 'vitamin-iron-check'];
    testGrid.innerHTML = testItems.map(renderTest).join('');
    packages.innerHTML = '<div class="tests-package-stack">' +
      renderPackage(diagnosticById.get(showcased[0]), 'featured') +
      renderPackage(diagnosticById.get(showcased[1]), 'companion') + '</div>' +
      '<div class="tests-package-list">' + packageItems.filter((item) => !showcased.includes(item.id))
        .map((item) => renderPackage(item)).join('') + '</div>';
    const packageGroups = Array.from(packages.children);
    const cards = new Map(Array.from(page.querySelectorAll('[data-tests-card]'), (card) => [card.dataset.testsCard, card]));
    const featuredIds = ['cbc', 'thyroid', 'lipid', 'hba1c', 'vitamin-d'];
    for (const id of featuredIds) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = diagnosticById.get(id).title;
      button.setAttribute('aria-controls', 'tests-detail-content');
      button.dataset.testsFeaturedItem = id;
      featured.append(button);
    }
    const featuredButtons = Array.from(featured.querySelectorAll('button'));
    populateDiagnosticPicker(detailPicker);

    function applyFilters() {
      const terms = normalize(query.value).split(' ').filter(Boolean);
      const selected = category.value;
      const counts = { test: 0, package: 0 };
      for (const { item, categories, searchable } of searchIndex) {
        const matches = (!selected || categories.has(selected)) && terms.every((term) => searchable.includes(term));
        cards.get(item.id).hidden = !matches;
        if (matches) counts[diagnosticType(item)] += 1;
      }
      for (const button of categoryButtons) {
        button.setAttribute('aria-pressed', String(button.dataset.testsCategory === selected));
      }
      noTests.hidden = counts.test > 0;
      noPackages.hidden = counts.package > 0;
      packages.hidden = counts.package === 0;
      for (const group of packageGroups) group.hidden = Array.from(group.children).every((card) => card.hidden);
      resultCount.textContent = counts.test + (counts.test === 1 ? ' test' : ' tests') +
        ' and ' + counts.package + (counts.package === 1 ? ' package' : ' packages');
      return counts;
    }

    function clearFilters() {
      form.reset();
      applyFilters();
    }

    function showDetail(item) {
      const parameters = item.tests ? diagnosticTestsFor(item).map((test) => test.title) : item.parameters;
      detailName.textContent = item.title;
      detailPicker.value = item.id;
      for (const button of featuredButtons) {
        button.setAttribute('aria-pressed', String(button.dataset.testsFeaturedItem === item.id));
      }
      detailBody.innerHTML =
        '<p class="tests-detail-overview">' + item.description + '</p>' +
        '<dl class="tests-detail-facts"><div><dt>Sample type</dt><dd>' + diagnosticSample(item) + '</dd></div>' +
        '<div><dt>Illustrative preparation</dt><dd>' + diagnosticPreparation(item) + '</dd></div>' +
        '<div><dt>Demo turnaround</dt><dd><bdi>' + item.turnaround + '</bdi></dd></div>' +
        '<div><dt>Demo price</dt><dd><bdi>' + formatPrice.format(item.price) + '</bdi></dd></div></dl>' +
        '<h4>' + (item.tests ? 'Example tests included' : 'Example parameters') + '</h4>' +
        '<ul class="tests-detail-parameters" role="list">' + parameters.map((parameter) => '<li>' + parameter + '</li>').join('') + '</ul>' +
        '<p class="tests-note">Confirm preparation and report timing with your laboratory or clinician.</p>' +
        '<div class="tests-detail-action">' + book(item, item.tests ? 'Book This Package' : 'Book This Test') + '</div>';
    }

    function selectDetail(item, scroll = false) {
      showDetail(item);
      if (location.protocol !== 'file:') {
        const previousUrl = location.href;
        const previousHash = location.hash;
        const nextUrl = new URL('?' + diagnosticQuery(item) + '#test-details', location);
        if (nextUrl.href !== previousUrl) {
          history.pushState(null, '', nextUrl);
          if (location.hash !== previousHash) {
            window.dispatchEvent(new HashChangeEvent('hashchange', { oldURL: previousUrl, newURL: nextUrl.href }));
          }
        }
      }
      if (scroll) {
        details.focus({ preventScroll: true });
        details.scrollIntoView({ block: 'start' });
      }
    }

    function handleArrows(event, buttons, previous, next) {
      const index = buttons.indexOf(event.target);
      if (index < 0) return;
      let target;
      if (event.key === previous) target = (index + buttons.length - 1) % buttons.length;
      else if (event.key === next) target = (index + 1) % buttons.length;
      else if (event.key === 'Home') target = 0;
      else if (event.key === 'End') target = buttons.length - 1;
      else return;
      event.preventDefault();
      buttons[target].focus();
      buttons[target].click();
    }

    query.addEventListener('input', applyFilters);
    category.addEventListener('change', applyFilters);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const counts = applyFilters();
      const target = page.querySelector(counts.test === 0 && counts.package > 0 ? '#packages' : '#all-tests');
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: 'start' });
    });
    categoryStrip.addEventListener('keydown', (event) => {
      const rtl = root.dir === 'rtl';
      handleArrows(event, categoryButtons, rtl ? 'ArrowRight' : 'ArrowLeft', rtl ? 'ArrowLeft' : 'ArrowRight');
    });
    featured.addEventListener('keydown', (event) => handleArrows(event, featuredButtons, 'ArrowUp', 'ArrowDown'));
    detailPicker.addEventListener('change', () => selectDetail(diagnosticById.get(detailPicker.value)));
    page.addEventListener('click', (event) => {
      const button = event.target.closest('[data-tests-category], [data-tests-clear], [data-tests-featured-item]');
      if (button?.hasAttribute('data-tests-category')) {
        category.value = button.dataset.testsCategory;
        applyFilters();
      } else if (button?.hasAttribute('data-tests-clear')) {
        clearFilters();
        if (button.closest('[data-tests-empty]')) button.closest('section').focus({ preventScroll: true });
      } else if (button?.hasAttribute('data-tests-featured-item')) {
        selectDetail(diagnosticById.get(button.dataset.testsFeaturedItem));
      }

      const link = event.target.closest('a[data-tests-detail], a[data-tests-show-all]');
      if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.defaultPrevented) return;
      if (link.hasAttribute('data-tests-show-all')) {
        clearFilters();
        return;
      }
      event.preventDefault();
      selectDetail(diagnosticById.get(link.dataset.testsDetail), true);
    });
    window.addEventListener('popstate', () => showDetail(diagnosticFromUrl() || defaultItem));
    applyFilters();
    showDetail(diagnosticFromUrl() || defaultItem);
  }

  function showFieldError(field, message = '', errorClass = 'form-error') {
    const errorId = field.id + '-error';
    let error = document.getElementById(errorId);
    if (!error && message) {
      error = document.createElement('p');
      error.id = errorId;
      error.className = errorClass;
      field.closest('.form-field, .homecollection-consent').append(error);
      const hint = field.getAttribute('aria-describedby');
      field.setAttribute('aria-describedby', hint ? hint + ' ' + errorId : errorId);
    }
    if (error) {
      error.textContent = message;
      error.hidden = !message;
    }
    if (message) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
  }

  const collectionPinIsValid = (value) => /^\d{6}$/.test(value);

  function wireCollectionBooking(form) {
    const wizard = form.querySelector('[data-homecollection-wizard]');
    const steps = [...wizard.querySelectorAll('[data-homecollection-step]')];
    const progress = [...wizard.querySelectorAll('.homecollection-progress li')];
    const caption = wizard.querySelector('[data-homecollection-caption]');
    const previous = wizard.querySelector('[data-homecollection-previous]');
    const submit = wizard.querySelector('[type="submit"]');
    const submitLabel = submit.querySelector('[data-homecollection-submit-label]');
    const fill = wizard.querySelector('[data-homecollection-fill]');
    const status = wizard.querySelector('[data-homecollection-form-status]');
    const alert = wizard.querySelector('[data-homecollection-alert]');
    const complete = form.querySelector('[data-homecollection-complete]');
    const editButtons = [...wizard.querySelectorAll('[data-homecollection-edit]')];
    const reviewFields = [...wizard.querySelectorAll('[data-homecollection-review]')];
    const controls = Object.fromEntries([...wizard.querySelectorAll('input[id], select[id], textarea[id]')]
      .map(field => [field.id.slice('homecollection-'.length), field]));
    const requiredByStep = steps.map(step => [...step.querySelectorAll('[required]')]);
    const reviewStep = steps.length - 1;
    const extras = wizard.querySelector('[data-homecollection-options]');
    const extrasDisclosure = extras.closest('details');
    const requested = diagnosticFromUrl();
    const requestedExtras = new Set(new URLSearchParams(location.search).getAll('extra'));
    const demoMobile = '+91 00000 00000';
    const demoEmail = 'patient@example.test';
    const dateFormat = new Intl.DateTimeFormat('en-IN', { dateStyle: 'long', timeZone: 'UTC' });
    let current = 0;
    let editing = false;
    let submitting = false;

    populateDiagnosticPicker(controls.test);
    for (const item of diagnosticItems.filter(entry => diagnosticType(entry) === 'test')) {
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.value = item.id;
      label.append(input, document.createTextNode(item.title));
      extras.append(label);
    }
    const extraTests = [...extras.querySelectorAll('input')];

    function syncExtras() {
      const item = diagnosticById.get(controls.test.value);
      const included = new Set(item ? diagnosticTestsFor(item).map(test => test.id) : []);
      for (const input of extraTests) {
        input.disabled = included.has(input.value);
        input.parentElement.hidden = input.disabled;
        if (input.disabled) input.checked = false;
      }
    }

    function renderReview() {
      const primary = diagnosticById.get(controls.test.value);
      const tests = [primary.title, ...extraTests.filter(input => input.checked && !input.disabled)
        .map(input => diagnosticById.get(input.value).title)];
      const address = ['address', 'address-extra', 'landmark', 'city', 'state', 'pin']
        .map(key => controls[key].value.trim()).filter(Boolean);
      const values = {
        name: controls.name.value.trim(),
        mobile: controls.mobile.value.trim(),
        tests: tests.join(', '),
        patients: controls.patients.value,
        address: address.join(', '),
        date: dateFormat.format(new Date(controls.date.value + 'T00:00:00Z')),
        time: controls.time.selectedOptions[0].textContent
      };
      for (const element of reviewFields) element.textContent = values[element.dataset.homecollectionReview];
    }

    function goTo(index, focus = true) {
      current = index;
      for (const [stepIndex, step] of steps.entries()) {
        step.hidden = stepIndex !== current;
        if (stepIndex === current) progress[stepIndex].setAttribute('aria-current', 'step');
        else progress[stepIndex].removeAttribute('aria-current');
        progress[stepIndex].classList.toggle('homecollection-progress-done', stepIndex < current);
      }
      alert.textContent = '';
      caption.textContent = 'Step ' + (current + 1) + ' of ' + steps.length;
      previous.hidden = current === 0;
      if (current === reviewStep) {
        renderReview();
        submitLabel.textContent = 'Submit Collection Request';
      } else {
        submitLabel.textContent = editing ? 'Back to Review' : 'Next';
      }
      if (focus) steps[current].querySelector('h3').focus();
    }

    function fieldMessage(field) {
      const key = field.id.slice('homecollection-'.length);
      if (field.validity.badInput) return 'Enter a valid value.';
      if (key === 'consent') return field.checked ? '' : 'Confirm that you’ve read the demo privacy notice.';
      if (!field.value.trim()) {
        const label = field.labels[0].textContent.toLowerCase();
        return (field.tagName === 'SELECT' ? 'Choose a value for ' : 'Enter a value for ') + label + '.';
      }
      switch (key) {
        case 'mobile':
          return /^(?:\+91)?0{10}$/.test(field.value.replace(/[\s()-]/g, '')) ? '' : 'Use the fictional demo number +91 00000 00000.';
        case 'email':
          return !field.validity.typeMismatch && /@example\.test$/i.test(field.value)
            ? '' : 'Use an email address ending in @example.test.';
        case 'age':
          return field.validity.valid ? '' : 'Enter an age from 0 to 120 in whole years.';
        case 'patients':
          return field.validity.valid && Number.isSafeInteger(field.valueAsNumber) ? '' : 'Enter a whole number of patients greater than zero.';
        case 'test':
          return diagnosticById.has(field.value) ? '' : 'Choose a test or package from the catalogue.';
        case 'pin':
          return collectionPinIsValid(field.value.trim()) ? '' : 'Enter a six-digit PIN code.';
        case 'date':
          return field.validity.valid ? '' : 'Choose today or a future date.';
        default:
          return field.validity.valid ? '' : 'Choose one of the listed options.';
      }
    }

    function validateStep(index) {
      controls.date.min = localCalendarDate();
      return requiredByStep[index].map(field => [field, fieldMessage(field)]);
    }

    function showErrors(errors) {
      for (const [field, message] of errors) showFieldError(field, message, 'homecollection-error');
      const invalid = errors.find(([, message]) => message);
      if (!invalid) return false;
      alert.textContent = 'Check the highlighted fields before continuing.';
      invalid[0].focus();
      return true;
    }

    function prepareForm() {
      controls.test.value = requested?.id || '';
      controls.date.min = localCalendarDate();
      for (const input of extraTests) input.checked = Boolean(requested) && requestedExtras.has(input.value);
      syncExtras();
      extrasDisclosure.open = extraTests.some(input => input.checked);
      status.textContent = requested ? 'From the catalogue: ' + requested.title + '.' : '';
    }

    fill.addEventListener('click', () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const sample = {
        name: 'Demo Patient', mobile: demoMobile, email: demoEmail, age: '35', contact: 'mobile',
        patients: '1', address: 'Flat 0, Example House', 'address-extra': 'Sample Lane', city: 'Chennai',
        state: 'Tamil Nadu', pin: '600001', landmark: 'Demo Park', date: localCalendarDate(tomorrow), time: 'early'
      };
      for (const [key, value] of Object.entries(sample)) controls[key].value = value;
      controls.test.value ||= 'cbc';
      controls.consent.checked = false;
      syncExtras();
      for (const field of Object.values(controls)) showFieldError(field);
      alert.textContent = '';
      if (current === reviewStep) renderReview();
      status.textContent = 'Fictional patient and appointment details filled in.';
    });

    wizard.addEventListener('input', event => {
      if (event.target.hasAttribute('aria-invalid')) showFieldError(event.target);
      if (!steps[current].querySelector('[aria-invalid]')) alert.textContent = '';
    });
    controls.test.addEventListener('change', () => {
      syncExtras();
      status.textContent = '';
    });
    controls.date.addEventListener('focus', () => { controls.date.min = localCalendarDate(); });
    previous.addEventListener('click', () => {
      editing = false;
      goTo(current - 1);
    });
    for (const button of editButtons) {
      button.addEventListener('click', () => {
        editing = true;
        goTo(Number(button.dataset.homecollectionEdit));
      });
    }

    form.addEventListener('submit', event => {
      event.preventDefault();
      if (submitting || wizard.hidden) return;
      if (showErrors(validateStep(current))) return;
      if (current < reviewStep) {
        const next = editing ? reviewStep : current + 1;
        editing = false;
        goTo(next);
        return;
      }
      for (let index = 0; index < reviewStep; index++) {
        const errors = validateStep(index);
        if (errors.some(([, message]) => message)) {
          controls.consent.checked = false;
          goTo(index, false);
          showErrors(errors);
          return;
        }
      }

      submitting = true;
      submit.setAttribute('aria-disabled', 'true');
      submitLabel.textContent = 'Completing Demo…';
      fill.disabled = true;
      previous.disabled = true;
      for (const button of editButtons) button.disabled = true;
      status.textContent = 'Completing the demo request…';
      window.setTimeout(() => {
        form.reset();
        for (const element of reviewFields) element.textContent = '';
        status.textContent = '';
        wizard.hidden = true;
        complete.hidden = false;
        complete.querySelector('h3').focus();
        submitting = false;
        submit.removeAttribute('aria-disabled');
        fill.disabled = false;
        previous.disabled = false;
        for (const button of editButtons) button.disabled = false;
      }, 450);
    });

    complete.querySelector('[data-homecollection-restart]').addEventListener('click', () => {
      complete.hidden = true;
      wizard.hidden = false;
      prepareForm();
      goTo(0);
    });
    prepareForm();
    goTo(0, false);
    wizard.hidden = false;
    submit.disabled = false;
  }

  function wireCollectionCoverage(form) {
    const areas = new Map([
      ['Chennai', new Set(['600001', '600017'])],
      ['Bengaluru', new Set(['560001', '560038'])],
      ['Mumbai', new Set(['400001', '400050'])]
    ]);
    const city = form.querySelector('select');
    const pin = form.querySelector('input');
    const result = form.querySelector('[data-homecollection-coverage-result]');
    const initialMessage = result.textContent;
    for (const name of areas.keys()) city.add(new Option(name, name));
    city.add(new Option('Other city', 'other'));

    form.addEventListener('input', event => {
      showFieldError(event.target);
      result.textContent = initialMessage;
      delete result.dataset.state;
    });
    form.addEventListener('submit', event => {
      event.preventDefault();
      const code = pin.value.trim();
      const cityError = city.value ? '' : 'Choose a city.';
      const pinError = collectionPinIsValid(code) ? '' : 'Enter a six-digit PIN code.';
      showFieldError(city, cityError, 'homecollection-error');
      showFieldError(pin, pinError, 'homecollection-error');
      if (cityError || pinError) {
        result.textContent = 'Check the highlighted fields and try again.';
        result.dataset.state = 'error';
        (cityError ? city : pin).focus();
        return;
      }
      const match = areas.get(city.value)?.has(code);
      result.dataset.state = match ? 'match' : 'miss';
      result.textContent = match
        ? 'Demo result: this city and PIN match the example coverage list. Confirm actual availability with the laboratory.'
        : 'Demo result: this city and PIN are outside the example coverage list. Contact the laboratory to check actual availability.';
    });
    form.querySelector('[type="submit"]').disabled = false;
  }

  function contactDirectionsUrl(address, mapUrl) {
    if (!address) return '';
    if (mapUrl) {
      try {
        const configuredUrl = new URL(mapUrl);
        if (['https:', 'http:'].includes(configuredUrl.protocol)) return configuredUrl.href;
      } catch {
        // Fall back to directions built from the published address.
      }
    }
    const directions = new URL('https://www.google.com/maps/dir/');
    directions.searchParams.set('api', '1');
    directions.searchParams.set('destination', address);
    return directions.href;
  }

  function renderContactDetails(page) {
    function fillDetails(selector, value, href = '') {
      if (!value) return;
      for (const node of page.querySelectorAll(selector)) {
        if (!href) {
          node.textContent = value;
          continue;
        }
        const link = document.createElement('a');
        link.href = href;
        const text = document.createElement('bdi');
        text.textContent = value;
        link.append(text);
        node.replaceChildren(link);
      }
    }

    const address = contactDetails.address.trim();
    const cityState = [contactDetails.city, contactDetails.state].map(part => part.trim()).filter(Boolean).join(', ');
    const fullAddress = address ? [address, cityState].filter(Boolean).join(', ') : '';
    const directions = contactDirectionsUrl(fullAddress, contactDetails.mapUrl.trim());
    const phone = contactDetails.phone.trim();
    const dial = phone.replace(/[^\d+]/g, '');
    const email = contactDetails.email.trim();
    const hours = contactDetails.hours.trim();
    const directionsButton = page.querySelector('[data-contact-directions]');
    fillDetails('[data-contact-phone]', phone, /^\+?\d{7,15}$/.test(dial) ? 'tel:' + dial : '');
    fillDetails('[data-contact-email]', email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
      ? 'mailto:' + encodeURIComponent(email).replace('%40', '@') : '');
    fillDetails('.contact-directory [data-contact-address]', fullAddress, directions);
    fillDetails('.contact-location [data-contact-address]', address);
    fillDetails('[data-contact-city-state]', cityState);
    const publishedRows = Object.entries(contactDetails.schedule);
    fillDetails('[data-contact-hours]', hours || (publishedRows.some(([, time]) => time.trim()) ? 'View published hours' : ''));
    for (const [day, time] of publishedRows) {
      fillDetails('[data-contact-schedule="' + day + '"]', time.trim());
    }
    if (address) {
      if (!cityState) page.querySelector('[data-contact-city-state]').hidden = true;
      page.querySelector('[data-contact-map-label]').textContent = 'Location & Directions';
      page.querySelector('[data-contact-map-description]').textContent = 'Open the published address in Maps.';
      directionsButton.href = directions;
      directionsButton.hidden = false;
      page.querySelector('[data-contact-location-fallback]').hidden = true;
    }
  }

  function contactMobileIsValid(value) {
    if (!/^\+?[\d(). -]+$/.test(value)) return false;
    const number = value.replace(/[(). -]/g, '');
    if (number.startsWith('+91')) return /^\+91[6-9]\d{9}$/.test(number);
    if (number.startsWith('+')) return /^\+[1-9]\d{6,14}$/.test(number);
    return /^0?[6-9]\d{9}$/.test(number);
  }

  function wireContactForm(form) {
    const fieldset = form.querySelector('fieldset');
    const fields = [...fieldset.querySelectorAll('[required]')];
    const alert = form.querySelector('[data-contact-form-alert]');
    const status = form.querySelector('[data-contact-form-status]');
    const submit = form.querySelector('[type="submit"]');
    const submitLabel = submit.querySelector('[data-contact-submit-label]');
    let submitting = false;

    function validationMessage(field) {
      const value = field.value.trim();
      switch (field.id) {
        case 'contact-name':
          return value ? '' : 'Enter a full name.';
        case 'contact-email':
          return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && !field.validity.typeMismatch ? '' : 'Enter a valid email address.';
        case 'contact-mobile':
          return contactMobileIsValid(value) ? '' : 'Enter a 10-digit Indian mobile or a number with its country code.';
        case 'contact-topic':
          return value ? '' : 'Choose an enquiry type.';
        case 'contact-subject':
          return value.length >= 3 ? '' : 'Enter a subject of at least 3 characters.';
        case 'contact-message':
          return value.length >= 10 ? '' : 'Enter a sample message of at least 10 characters.';
        case 'contact-consent':
          return field.checked ? '' : 'Confirm that you’ve read the demo privacy notice.';
        default:
          return '';
      }
    }

    form.addEventListener('input', event => {
      if (event.target.hasAttribute('aria-invalid')) showFieldError(event.target);
      if (!fieldset.querySelector('[aria-invalid="true"]')) alert.textContent = '';
      status.textContent = '';
      delete status.dataset.state;
    });

    form.addEventListener('submit', event => {
      event.preventDefault();
      if (submitting) return;
      status.textContent = '';
      delete status.dataset.state;
      const errors = fields.map(field => [field, validationMessage(field)]);
      for (const [field, message] of errors) showFieldError(field, message, 'contact-error');
      const invalid = errors.find(([, message]) => message);
      if (invalid) {
        alert.textContent = 'Check the highlighted fields and try again.';
        invalid[0].focus();
        return;
      }

      alert.textContent = '';
      submitting = true;
      fieldset.disabled = true;
      submit.setAttribute('aria-disabled', 'true');
      submitLabel.textContent = 'Completing Demo…';
      status.textContent = 'Checking your sample enquiry…';
      window.setTimeout(() => {
        form.reset();
        fieldset.disabled = false;
        submitting = false;
        submit.removeAttribute('aria-disabled');
        submitLabel.textContent = 'Send Enquiry';
        status.dataset.state = 'complete';
        status.textContent = 'Demo complete. Your sample enquiry passed validation. The form cleared your entries.';
      }, 450);
    });
    fieldset.disabled = false;
    submit.disabled = false;
  }

  function wireReportsPage(page) {
    const form = page.querySelector('[data-reports-lookup]');
    const demo = form.querySelector('[data-reports-demo]');
    const reference = form.querySelector('#reports-reference');
    const contact = form.querySelector('#reports-contact');
    const submit = form.querySelector('[type="submit"]');
    const message = page.querySelector('[data-reports-message]');
    const spinner = page.querySelector('[data-reports-spinner]');
    const output = page.querySelector('[data-reports-output]');
    const facts = page.querySelector('[data-reports-facts]');
    const next = page.querySelector('[data-reports-next]');
    const readyLink = next.querySelector('[data-reports-ready-link]');
    const stages = [...page.querySelectorAll('[data-reports-progress] li')];
    const values = Object.fromEntries(
      [...output.querySelectorAll('[data-reports-value]')].map(node => [node.dataset.reportsValue, node])
    );
    const demoEmail = 'demo@example.test';
    const demoNumbers = ['2025550145', '12025550145'];
    const records = {
      'DEMO-1001': {
        stage: 3, category: 'Demo Wellness Panel', collected: '14 Oct 2026', updated: '14 Oct 2026, 11:45 AM',
        next: 'In a live tracker, the next update would follow testing and review.'
      },
      'DEMO-1002': {
        stage: 4, category: 'Demo Diagnostic Panel', collected: '12 Oct 2026', updated: '13 Oct 2026, 2:10 PM',
        next: 'See how a released report may be organized in the fictional sample.'
      },
      'DEMO-1003': {
        stage: 1, category: 'Demo Routine Panel', collected: '15 Oct 2026', updated: '15 Oct 2026, 9:20 AM',
        next: 'The next update would show when the lab receives the sample.'
      },
      'DEMO-1004': {
        stage: 2, category: 'Demo Lab Screening', collected: '15 Oct 2026', updated: '15 Oct 2026, 10:35 AM',
        next: 'The next update would show when testing begins.'
      },
      'DEMO-1005': {
        stage: 0, category: 'Demo Health Check', collected: 'Awaiting collection', updated: '15 Oct 2026, 8:05 AM',
        next: 'Follow the collection instructions provided with the appointment.'
      }
    };
    const initialMessage = message.textContent;
    let lookupTimer;

    function setError(field, text = '') {
      const error = document.getElementById(field.getAttribute('aria-describedby'));
      error.textContent = text;
      error.hidden = !text;
      if (text) field.setAttribute('aria-invalid', 'true');
      else field.removeAttribute('aria-invalid');
    }

    function setLoading(loading) {
      spinner.hidden = !loading;
      output.setAttribute('aria-busy', String(loading));
      if (loading) submit.setAttribute('aria-disabled', 'true');
      else submit.removeAttribute('aria-disabled');
    }

    function clearResult(text = initialMessage) {
      window.clearTimeout(lookupTimer);
      lookupTimer = undefined;
      setLoading(false);
      message.textContent = text;
      facts.hidden = true;
      next.hidden = true;
      readyLink.hidden = true;
      Object.values(values).forEach(node => { node.textContent = ''; });
      stages.forEach(stage => {
        stage.removeAttribute('aria-current');
        stage.removeAttribute('data-stage');
      });
    }

    form.addEventListener('submit', event => {
      event.preventDefault();
      if (lookupTimer !== undefined) return;
      clearResult();
      const referenceValue = reference.value.trim().toUpperCase();
      const contactValue = contact.value.trim();
      const digits = contactValue.replace(/\D/g, '');
      const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactValue);
      const validMobile = /^\+?[\d().\s-]+$/.test(contactValue) && /^\d{7,15}$/.test(digits);
      const referenceError = !referenceValue
        ? 'Enter a demo reference ID.'
        : /^DEMO-\d{4}$/.test(referenceValue) ? '' : 'Use a demo reference in the format DEMO-1001.';
      const contactError = !contactValue
        ? 'Enter the demo email address or mobile number.'
        : validEmail || validMobile ? '' : 'Enter an email address or mobile number in a valid format.';
      setError(reference, referenceError);
      setError(contact, contactError);
      if (referenceError || contactError) {
        message.textContent = 'Check the highlighted fields and try again.';
        (referenceError ? reference : contact).focus();
        return;
      }

      const demoContact = contactValue.toLowerCase() === demoEmail || (validMobile && demoNumbers.includes(digits));
      const record = demoContact ? records[referenceValue] : undefined;
      setLoading(true);
      message.textContent = 'Looking up the demo report…';
      lookupTimer = window.setTimeout(() => {
        lookupTimer = undefined;
        setLoading(false);
        if (!record) {
          message.textContent = 'No demo report matches those details. Choose a demo record or check both fields.';
          return;
        }
        const status = stages[record.stage].lastElementChild.textContent;
        values.reference.textContent = referenceValue;
        values.status.textContent = status;
        for (const key of ['category', 'collected', 'updated', 'next']) values[key].textContent = record[key];
        stages.forEach((stage, index) => {
          if (index < record.stage) stage.dataset.stage = 'complete';
          if (index === record.stage) stage.setAttribute('aria-current', 'step');
        });
        facts.hidden = false;
        next.hidden = false;
        readyLink.hidden = record.stage !== stages.length - 1;
        message.textContent = `Demo report found. Current status is ${status}.`;
      }, 400);
    });

    demo.addEventListener('change', () => {
      reference.value = demo.value;
      contact.value = demo.value ? demoEmail : '';
      setError(reference);
      setError(contact);
      clearResult();
    });
    for (const field of [reference, contact]) {
      field.addEventListener('input', () => {
        if (demo.value && (reference.value !== demo.value || contact.value !== demoEmail)) demo.value = '';
        setError(field);
        if (message.textContent !== initialMessage) clearResult();
      });
    }
    form.addEventListener('reset', () => {
      setError(reference);
      setError(contact);
      clearResult('Search cleared. Choose a demo record to start again.');
      reference.focus();
    });
    submit.disabled = false;

    const preview = page.querySelector('[data-reports-preview]');
    const dialog = page.querySelector('[data-reports-dialog]');
    if (typeof dialog.showModal === 'function') {
      const dialogBody = dialog.querySelector('[data-reports-dialog-body]');
      preview.setAttribute('aria-haspopup', 'dialog');
      preview.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        if (!dialogBody.firstElementChild) {
          dialogBody.append(page.querySelector('[data-reports-document]').cloneNode(true));
        }
        dialog.showModal();
      });
      dialog.addEventListener('close', () => preview.focus({ preventScroll: true }));
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const header = document.querySelector('[data-site-header]');
    if (header) {
      renderHeader(header);
      wireHeader(header);
    }
    const footer = document.querySelector('[data-site-footer]');
    if (footer) renderFooter(footer);

    const dashboardPreferences = document.querySelector('[data-dashboard-preferences]');
    if (dashboardPreferences) dashboardPreferences.innerHTML = preferences;
    wirePreferences();

    const homeBooking = document.querySelector('[data-home1-booking]');
    if (homeBooking) wireHomeBooking(homeBooking);
    const homeCarousel = document.querySelector('[data-home1-carousel]');
    if (homeCarousel) wireHomeCarousel(homeCarousel);
    const home2Services = document.querySelector('[data-home2-services]');
    if (home2Services) wireHome2Services(home2Services);
    const testsPage = document.querySelector('[data-tests-page]');
    if (testsPage) wireTestsPage(testsPage);
    const reportsPage = document.querySelector('[data-reports-page]');
    if (reportsPage) wireReportsPage(reportsPage);
    const collectionPage = document.querySelector('[data-homecollection-page]');
    if (collectionPage) {
      wireCollectionBooking(collectionPage.querySelector('[data-homecollection-form]'));
      wireCollectionCoverage(collectionPage.querySelector('[data-homecollection-coverage]'));
    }
    const contactPage = document.querySelector('[data-contact-page]');
    if (contactPage) {
      renderContactDetails(contactPage);
      wireContactForm(contactPage.querySelector('[data-contact-form]'));
    }

    for (const form of document.querySelectorAll('[data-preview-form]')) {
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        form.querySelector('[role="status"]').textContent = form.dataset.previewForm;
      });
    }
  });
})();
