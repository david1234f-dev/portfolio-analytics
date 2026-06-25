/* ==========================================================================
   Carolina Ruiz — Digital Marketing & Analytics Specialist
   script.js — navegación, validación de formulario, demo de analítica
   ========================================================================== */

(function () {
  'use strict';

  /* Ensure a global dataLayer exists (GTM normally creates this) */
  window.dataLayer = window.dataLayer || [];

  /**
   * Pushes a tracking event to the dataLayer (for GTM) and logs it
   * to the on-screen demo console so visitors can see how events fire.
   */
  function trackEvent(eventName, params) {
    var payload = Object.assign({ event: eventName }, params || {});
    window.dataLayer.push(payload);
    // eslint-disable-next-line no-console
    console.log('[dataLayer push]', payload);
    renderEventLog(payload);
  }

  /* ============================ NAVIGATION ============================ */

  var header = document.getElementById('site-header');
  var navToggle = document.getElementById('navToggle');
  var navMenu = document.getElementById('navMenu');
  var backToTopBtn = document.getElementById('backToTopBtn');

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', function () {
      var isOpen = navMenu.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
      navToggle.classList.toggle('is-active', isOpen);
    });

    navMenu.querySelectorAll('.nav-link, .nav-cta').forEach(function (link) {
      link.addEventListener('click', function () {
        navMenu.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  window.addEventListener('scroll', function () {
    if (window.scrollY > 400) {
      backToTopBtn.classList.add('is-visible');
    } else {
      backToTopBtn.classList.remove('is-visible');
    }
  });

  /* ============================ HERO METRICS ============================ */
  /* Lightweight count-up animation for the dashboard mock in the hero. */

  function animateValue(el, end, duration, suffix) {
    if (!el) return;
    var start = 0;
    var startTime = null;

    function step(timestamp) {
      if (startTime === null) startTime = timestamp;
      var progress = Math.min((timestamp - startTime) / duration, 1);
      var current = Math.floor(progress * (end - start) + start);
      el.textContent = current.toLocaleString('es-ES') + (suffix || '');
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    }
    window.requestAnimationFrame(step);
  }

  var heroObserver = new IntersectionObserver(function (entries, observer) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        animateValue(document.getElementById('metricUsers'), 1284, 1400, '');
        animateValue(document.getElementById('metricConversions'), 96, 1400, '');
        animateValue(document.getElementById('metricCtr'), 7, 1400, '%');
        observer.disconnect();
      }
    });
  }, { threshold: 0.4 });

  var heroVisual = document.querySelector('.hero-visual');
  if (heroVisual) heroObserver.observe(heroVisual);

  /* ============================ EVENT LOG (DEMO) ============================ */

  var eventLogList = document.getElementById('eventLogList');

  function renderEventLog(payload) {
    if (!eventLogList) return;

    var emptyState = eventLogList.querySelector('.event-log-empty');
    if (emptyState) emptyState.remove();

    var item = document.createElement('li');
    var time = new Date().toLocaleTimeString('es-ES', { hour12: false });
    var details = Object.keys(payload)
      .filter(function (key) { return key !== 'event'; })
      .map(function (key) { return key + '="' + payload[key] + '"'; })
      .join(' ');

    item.textContent = '[' + time + '] dataLayer.push({ event: "' + payload.event + '"' +
      (details ? ', ' + details : '') + ' })';
    eventLogList.prepend(item);

    /* Keep the log from growing indefinitely */
    var items = eventLogList.querySelectorAll('li');
    if (items.length > 8) {
      items[items.length - 1].remove();
    }
  }

  /* ============================ BUTTON TRACKING ============================ */
  /* Any element with a data-event attribute is automatically tracked on click. */

  document.querySelectorAll('[data-event]').forEach(function (el) {
    el.addEventListener('click', function () {
      trackEvent(el.getAttribute('data-event'), {
        event_category: el.getAttribute('data-event-category') || 'engagement',
        event_label: el.getAttribute('data-event-label') || el.id || 'untitled',
        element_id: el.id || null
      });
    });
  });

  /* ============================ SCROLL DEPTH TRACKING ============================ */
  /* Fires scroll_depth events as the user reaches each major section. */

  var trackedSections = {};
  var scrollSections = document.querySelectorAll('[data-scroll-section]');

  if (scrollSections.length) {
    var scrollObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var sectionName = entry.target.getAttribute('data-scroll-section');
        if (entry.isIntersecting && !trackedSections[sectionName]) {
          trackedSections[sectionName] = true;
          trackEvent('scroll_depth', {
            event_category: 'scroll',
            event_label: sectionName,
            section: sectionName
          });
        }
      });
    }, { threshold: 0.3 });

    scrollSections.forEach(function (section) {
      scrollObserver.observe(section);
    });
  }

  /* ============================ CONTACT FORM VALIDATION ============================ */

  var form = document.getElementById('contactForm');
  var formSuccess = document.getElementById('formSuccess');

  var validators = {
    name: function (value) {
      if (!value.trim()) return 'Por favor ingresa tu nombre.';
      if (value.trim().length < 2) return 'El nombre debe tener al menos 2 caracteres.';
      return '';
    },
    email: function (value) {
      var pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!value.trim()) return 'Por favor ingresa tu email.';
      if (!pattern.test(value.trim())) return 'Ingresa un email válido.';
      return '';
    },
    company: function () {
      return ''; // optional field
    },
    message: function (value) {
      if (!value.trim()) return 'Por favor escribe un mensaje.';
      if (value.trim().length < 10) return 'Tu mensaje debe tener al menos 10 caracteres.';
      return '';
    }
  };

  function showFieldError(fieldName, message) {
    var input = document.getElementById(fieldName);
    var errorEl = document.getElementById(fieldName + 'Error');
    if (!input || !errorEl) return;

    var group = input.closest('.form-group');
    if (message) {
      group.classList.add('has-error');
      errorEl.textContent = message;
    } else {
      group.classList.remove('has-error');
      errorEl.textContent = '';
    }
  }

  function validateField(fieldName) {
    var input = document.getElementById(fieldName);
    if (!input) return true;
    var message = validators[fieldName](input.value);
    showFieldError(fieldName, message);
    return !message;
  }

  if (form) {
    ['name', 'email', 'company', 'message'].forEach(function (fieldName) {
      var input = document.getElementById(fieldName);
      if (input) {
        input.addEventListener('blur', function () { validateField(fieldName); });
        input.addEventListener('input', function () {
          if (input.closest('.form-group').classList.contains('has-error')) {
            validateField(fieldName);
          }
        });
      }
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var fields = ['name', 'email', 'company', 'message'];
      var isValid = fields.reduce(function (acc, fieldName) {
        return validateField(fieldName) && acc;
      }, true);

      if (!isValid) {
        formSuccess.textContent = '';
        trackEvent('form_error', { event_category: 'contact', event_label: 'validation_failed' });
        return;
      }

      var formData = {
        name: document.getElementById('name').value.trim(),
        email: document.getElementById('email').value.trim(),
        company: document.getElementById('company').value.trim(),
        message: document.getElementById('message').value.trim()
      };

      /* ----------------------------------------------------------------
         En producción, aquí se debe enviar `formData` a tu backend,
         servicio de formularios (Formspree, Netlify Forms, etc.) o
         endpoint de CRM. Este demo solo simula el envío.
         ---------------------------------------------------------------- */

      trackEvent('form_submit_success', {
        event_category: 'contact',
        event_label: 'contact_form_submit',
        has_company: formData.company.length > 0
      });

      formSuccess.textContent = '¡Gracias, ' + formData.name.split(' ')[0] + '! Tu mensaje fue enviado. Te responderé pronto.';
      form.reset();
      fields.forEach(function (fieldName) { showFieldError(fieldName, ''); });
    });
  }

  /* ============================ FOOTER YEAR ============================ */

  var yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

})();
