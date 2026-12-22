/* ==========================================================================
   MENTIS — Neuro Remedial Education
   Lightweight Interactive Behaviors
   ========================================================================== */

(function () {
  'use strict';

  const header = document.getElementById('site-header');
  const navToggle = document.getElementById('nav-toggle');
  const primaryNav = document.getElementById('primary-nav');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = Array.from(document.querySelectorAll('main section[id]'));

  /* ------------------------------------------------------------------------
     1. Sticky header shadow on scroll
     ------------------------------------------------------------------------ */
  function updateHeaderState() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  }
  window.addEventListener('scroll', updateHeaderState, { passive: true });
  updateHeaderState();

  /* ------------------------------------------------------------------------
     2. Mobile hamburger menu
     ------------------------------------------------------------------------ */
  function closeMenu() {
    if (!navToggle || !primaryNav) return;
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open navigation menu');
    primaryNav.classList.remove('is-open');
  }

  if (navToggle && primaryNav) {
    navToggle.addEventListener('click', function () {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!isOpen));
      navToggle.setAttribute('aria-label', isOpen ? 'Open navigation menu' : 'Close navigation menu');
      primaryNav.classList.toggle('is-open', !isOpen);
    });

    navLinks.forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('click', function (e) {
      if (
        primaryNav.classList.contains('is-open') &&
        !primaryNav.contains(e.target) &&
        !navToggle.contains(e.target)
      ) {
        closeMenu();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 769) {
        closeMenu();
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Active navigation link highlighting on scroll
     ------------------------------------------------------------------------ */
  if (sections.length && 'IntersectionObserver' in window) {
    const activeObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navLinks.forEach(function (link) {
              link.classList.toggle('is-active', link.getAttribute('href') === '#' + id);
            });
          }
        });
      },
      { rootMargin: '-30% 0px -58% 0px', threshold: 0 }
    );
    sections.forEach(function (sec) {
      activeObserver.observe(sec);
    });
  }

  /* ------------------------------------------------------------------------
     4. Scroll reveal animation
     ------------------------------------------------------------------------ */
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) {
      el.classList.add('is-visible');
    });
  } else {
    document.documentElement.classList.add('js-reveal-ready');
    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -20px 0px' }
    );
    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* ------------------------------------------------------------------------
     5. Program card pre-fill into enquiry form
     ------------------------------------------------------------------------ */
  const programmeLinks = Array.from(document.querySelectorAll('[data-programme]'));
  const messageInput = document.getElementById('enquiry-message');
  programmeLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      const programme = link.getAttribute('data-programme');
      if (messageInput && programme) {
        messageInput.value = 'I would like to know more about ' + programme + '.';
      }
    });
  });

  /* ------------------------------------------------------------------------
     6. Gallery Lightbox
     ------------------------------------------------------------------------ */
  const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxDesc = document.getElementById('lightbox-desc');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');

  let currentIndex = 0;
  let lastTrigger = null;

  function renderLightbox(index) {
    if (!galleryItems.length || !lightboxImg) return;
    currentIndex = (index + galleryItems.length) % galleryItems.length;
    const item = galleryItems[currentIndex];
    const src = item.getAttribute('data-full') || '';
    const alt = item.getAttribute('data-alt') || '';
    const title = item.getAttribute('data-title') || '';
    const desc = item.getAttribute('data-desc') || '';

    lightboxImg.src = src;
    lightboxImg.alt = alt;
    if (lightboxTitle) lightboxTitle.textContent = title;
    if (lightboxDesc) lightboxDesc.textContent = desc;
  }

  function openLightbox(index, triggerEl) {
    if (!lightbox) return;
    lastTrigger = triggerEl || null;
    renderLightbox(index);
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastTrigger) {
      lastTrigger.focus();
      lastTrigger = null;
    }
  }

  galleryItems.forEach(function (item, idx) {
    item.addEventListener('click', function () {
      openLightbox(idx, item);
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxPrev) {
    lightboxPrev.addEventListener('click', function () {
      renderLightbox(currentIndex - 1);
    });
  }
  if (lightboxNext) {
    lightboxNext.addEventListener('click', function () {
      renderLightbox(currentIndex + 1);
    });
  }

  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) {
        closeLightbox();
      }
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (lightbox && lightbox.classList.contains('is-open')) {
        closeLightbox();
      } else {
        closeMenu();
      }
    } else if (lightbox && lightbox.classList.contains('is-open')) {
      if (e.key === 'ArrowLeft') renderLightbox(currentIndex - 1);
      if (e.key === 'ArrowRight') renderLightbox(currentIndex + 1);
    }
  });

  /* ------------------------------------------------------------------------
     7. Enquiry Form Validation & WhatsApp Handoff
     ------------------------------------------------------------------------ */
  const form = document.getElementById('enquiry-form');
  const formStatus = document.getElementById('form-status');

  function setFieldError(inputEl, hasError) {
    if (!inputEl) return;
    const group = inputEl.closest('.form-group');
    inputEl.classList.toggle('is-invalid', hasError);
    if (group) group.classList.toggle('has-error', hasError);
  }

  if (form) {
    const nameInput = document.getElementById('enquiry-name');
    const phoneInput = document.getElementById('enquiry-phone');
    const msgInput = document.getElementById('enquiry-message');

    [nameInput, phoneInput, msgInput].forEach(function (el) {
      if (!el) return;
      el.addEventListener('input', function () {
        setFieldError(el, false);
        if (formStatus) formStatus.classList.remove('is-visible');
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      const name = (nameInput ? nameInput.value : '').trim();
      const phone = (phoneInput ? phoneInput.value : '').trim();
      const message = (msgInput ? msgInput.value : '').trim();
      const phoneDigits = phone.replace(/\D/g, '');

      let valid = true;
      if (name.length < 2) {
        setFieldError(nameInput, true);
        valid = false;
      }
      if (phoneDigits.length < 10) {
        setFieldError(phoneInput, true);
        valid = false;
      }
      if (message.length < 6) {
        setFieldError(msgInput, true);
        valid = false;
      }

      if (!valid) return;

      const waText = encodeURIComponent(
        'Hello Mentis Neuro Remedial Education,\n' +
        'Name: ' + name + '\n' +
        'Phone: ' + phone + '\n' +
        'Message: ' + message
      );
      const waUrl = 'https://wa.me/919747277100?text=' + waText;

      if (formStatus) {
        formStatus.innerHTML =
          'Thank you, ' + escapeHtml(name) + '! Your enquiry is ready. ' +
          '<a href="' + waUrl + '" target="_blank" rel="noopener noreferrer">Send it directly on WhatsApp</a> ' +
          'or call us at <a href="tel:+919747277100">+91 9747277100</a>.';
        formStatus.classList.add('is-visible');
      }

      form.reset();
    });
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
})();
