/* Site behaviour for haziqbuilds.com, loaded with `defer`. Kept as an external
   file so the Content-Security-Policy can use `script-src 'self'`. */
(function () {
  'use strict';

  var navbar = document.getElementById('navbar');
  if (navbar) {
    window.addEventListener('scroll', function () {
      navbar.classList.toggle('scrolled', window.scrollY > 24);
    }, { passive: true });
  }

  // THE CREW: press one and it jumps; their eyes follow the pointer, or the
  // form field being filled in.
  document.querySelectorAll('.pal').forEach(function (pal) {
    pal.addEventListener('click', function () {
      pal.classList.remove('hop');
      void pal.offsetWidth;
      pal.classList.add('hop');
    });
  });
  var crew = [].slice.call(document.querySelectorAll('.m'));
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var target = null;
  var queued = false;
  function look() {
    queued = false;
    crew.forEach(function (m) {
      var r = m.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight || !r.width) return;
      var dx = target.x - (r.left + r.width / 2);
      var dy = target.y - (r.top + r.height * 0.45);
      var d = Math.max(Math.hypot(dx, dy), 1);
      var reach = Math.min(d / 260, 1);
      m.style.setProperty('--x', (dx / d * 20 * reach).toFixed(1) + 'px');
      m.style.setProperty('--y', (dy / d * 13 * reach).toFixed(1) + 'px');
    });
  }
  function lookAt(x, y) {
    if (still) return;
    target = { x: x, y: y };
    if (!queued) { queued = true; requestAnimationFrame(look); }
  }
  window.addEventListener('pointermove', function (e) { lookAt(e.clientX, e.clientY); }, { passive: true });
  window.addEventListener('pointerdown', function (e) { lookAt(e.clientX, e.clientY); }, { passive: true });
  document.addEventListener('focusin', function (e) {
    if (!e.target.closest('form')) return;
    var r = e.target.getBoundingClientRect();
    lookAt(r.left + r.width / 2, r.top + r.height / 2);
  });

  // DEMO STAGE: one tab per business. The stage takes the colour of that demo.
  var tabs = document.getElementById('tabs');
  var stage = document.getElementById('stage');
  if (tabs && stage) {
    tabs.addEventListener('click', function (e) {
      var tab = e.target.closest('button');
      if (!tab || tab.getAttribute('aria-pressed') === 'true') return;
      var d = tab.dataset;
      [].forEach.call(tabs.children, function (b) { b.setAttribute('aria-pressed', b === tab ? 'true' : 'false'); });
      var img = stage.querySelector('.view img');
      stage.querySelector('.view source').srcset = 'assets/images/demos/' + d.s + '-phone.webp';
      img.src = 'assets/images/demos/' + d.s + '.webp';
      img.alt = d.n + ' website';
      stage.style.setProperty('--c', d.c);
      document.getElementById('sName').textContent = d.n;
      document.getElementById('sLine').textContent = d.l;
      document.getElementById('sOpen').href = document.getElementById('viewLink').href = 'demos/' + d.s + '/';
      document.getElementById('viewLink').setAttribute('aria-label', 'Open ' + d.n);
      stage.querySelectorAll('.seat .m').forEach(function (m) { m.classList.toggle('on', m.classList.contains(d.m)); });
      stage.classList.remove('go');
      void stage.offsetWidth;
      stage.classList.add('go');
      tab.scrollIntoView({ block: 'nearest', inline: 'center' });
    });
  }

  // MOBILE NAV
  var navToggle = document.getElementById('navToggle');
  var mobileMenu = document.getElementById('mobileMenu');

  if (navToggle && mobileMenu) {
    var isMenuOpen = function () {
      return navToggle.getAttribute('aria-expanded') === 'true';
    };

    var openMobileMenu = function () {
      mobileMenu.classList.add('is-open');
      navToggle.setAttribute('aria-expanded', 'true');
      navToggle.setAttribute('aria-label', 'Close menu');
      mobileMenu.removeAttribute('inert');
    };

    var closeMobileMenu = function (opts) {
      mobileMenu.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.setAttribute('aria-label', 'Open menu');
      mobileMenu.setAttribute('inert', '');
      if (opts && opts.returnFocus) navToggle.focus();
    };

    closeMobileMenu();

    navToggle.addEventListener('click', function () {
      if (isMenuOpen()) closeMobileMenu(); else openMobileMenu();
    });

    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { closeMobileMenu(); });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isMenuOpen()) closeMobileMenu({ returnFocus: true });
    });

    document.addEventListener('click', function (e) {
      if (!isMenuOpen()) return;
      if (mobileMenu.contains(e.target) || navToggle.contains(e.target)) return;
      closeMobileMenu();
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 900 && isMenuOpen()) closeMobileMenu();
    });
  }

  // Package buttons preselect the matching project type in the quote form.
  var PACKAGE_TYPES = {
    'Starter': 'Starter (one page)',
    'Business': 'Business (up to three pages)',
    'Custom website': 'Custom website',
    'Custom web system': 'Custom web system (quotation)'
  };
  document.querySelectorAll('[data-package]').forEach(function (link) {
    link.addEventListener('click', function () {
      var select = document.getElementById('type');
      var wanted = PACKAGE_TYPES[link.getAttribute('data-package')];
      if (select && wanted) select.value = wanted;
    });
  });

  // CONTACT EMAIL + QUOTE FORM
  var CONTACT_EMAIL = 'syhaziqdev@gmail.com';

  var emailLink = document.getElementById('contactEmailLink');
  var emailText = document.getElementById('contactEmailText');
  if (emailLink && emailText) {
    emailLink.href = 'mailto:' + CONTACT_EMAIL;
    emailText.textContent = CONTACT_EMAIL;
  }

  var WHATSAPP_NUMBER = '60129536858';

  function buildMessage(data) {
    return 'Hi Haziq,\n\n' +
      'I found your portfolio and I am interested in discussing a website project.\n\n' +
      'Name: ' + data.name + '\n' +
      'Business / Organisation: ' + (data.business || '-') + '\n' +
      'Project type: ' + data.type + '\n' +
      'Approximate budget: ' + data.budget + '\n\n' +
      'Project details:\n' + data.details + '\n\n' +
      'Thank you.';
  }

  function buildMailtoHref(data) {
    var subject = 'Website enquiry - ' + (data.business || data.name);
    var body = buildMessage(data);

    return 'mailto:' + CONTACT_EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  }

  var quoteForm = document.getElementById('quoteForm');
  var formError = document.getElementById('formError');
  var nameField = document.getElementById('name');
  var businessField = document.getElementById('business');
  var typeField = document.getElementById('type');
  var budgetField = document.getElementById('budget');
  var detailsField = document.getElementById('details');

  if (quoteForm && formError && nameField && businessField && typeField && budgetField && detailsField) {
    quoteForm.addEventListener('submit', function (e) {
      e.preventDefault();

      var payload = {
        name: nameField.value.trim(),
        business: businessField.value.trim(),
        type: typeField.value,
        budget: budgetField.value,
        details: detailsField.value.trim()
      };

      var missing = [];
      [
        [nameField, payload.name, 'your name'],
        [typeField, payload.type, 'what you need'],
        [budgetField, payload.budget, 'an approximate budget'],
        [detailsField, payload.details, 'a few project details']
      ].forEach(function (entry) {
        var field = entry[0], value = entry[1], label = entry[2];
        var invalid = !value;
        field.setAttribute('aria-invalid', invalid ? 'true' : 'false');
        field.classList.toggle('field-invalid', invalid);
        if (invalid) missing.push(label);
      });

      if (missing.length) {
        formError.textContent = 'Please add ' + missing.join(' and ') + ' before sending - or email ' + CONTACT_EMAIL + ' directly.';
        formError.classList.remove('hidden');
        var firstInvalid = quoteForm.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      formError.classList.add('hidden');
      formError.textContent = '';

      // mailto: does nothing when no mail app is configured, so always show a
      // fallback (copy text / WhatsApp). The message is built in the browser
      // only and is never sent or stored by this page.
      var message = buildMessage(payload);
      var fallback = document.getElementById('formFallback');
      var waLink = document.getElementById('waEnquiry');
      var copyBtn = document.getElementById('copyEnquiry');
      var copyStatus = document.getElementById('copyStatus');
      if (waLink) waLink.href = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(message);
      if (copyStatus) copyStatus.textContent = '';
      if (copyBtn) {
        copyBtn.onclick = function () {
          var done = function (ok) {
            if (copyStatus) copyStatus.textContent = ok ? 'Copied. Paste it into any email or chat.' : 'Could not copy automatically. Please select and copy your details manually.';
          };
          var legacyCopy = function () {
            var ta = document.createElement('textarea');
            ta.value = message;
            ta.setAttribute('readonly', '');
            ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
            document.body.appendChild(ta);
            ta.select();
            var ok = false;
            try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
            document.body.removeChild(ta);
            done(ok);
          };
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(message).then(function () { done(true); }, legacyCopy);
          } else { legacyCopy(); }
        };
      }
      if (fallback) fallback.classList.remove('hidden');

      window.location.href = buildMailtoHref(payload);
    });
  }
})();
