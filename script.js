// Mobile menu
(function () {
  var btn = document.querySelector('.menu-btn');
  if (!btn) return;
  btn.addEventListener('click', function () {
    var open = document.body.classList.toggle('nav-open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  document.querySelectorAll('.nav a').forEach(function (a) {
    a.addEventListener('click', function () { document.body.classList.remove('nav-open'); });
  });
})();

// Contact form
(function () {
  var form = document.getElementById('contactForm');
  if (!form) return;
  var msg = form.querySelector('.form-msg');
  var btn = form.querySelector('button');
  // Where the form service sends the visitor back after a normal (non-JS) submit.
  if (form.redirect) form.redirect.value = location.origin + location.pathname + '?sent=1';

  function say(text, ok) {
    msg.textContent = text;
    msg.style.color = ok ? '#0b3d1f' : '#8a1c1c';
  }

  if (/[?&]sent=1/.test(location.search)) {
    msg.textContent = 'Success! Message received.'; msg.style.color = '#0b3d1f';
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = form.name.value.trim();
    var email = form.email.value.trim();
    if (!name || !email) { say('Please fill in your name and email.', false); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { say('Please enter a valid email address.', false); return; }

    var endpoint = form.getAttribute('data-endpoint');
    if (!endpoint) {
      // Preview build: the form is not connected to an inbox yet.
      say('Preview only - this form will be connected before the site goes live.', true);
      return;
    }

    var data = new FormData(form);
    if (!form.subject.value.trim()) data.set('subject', 'Website message from ' + name);
    data.set('replyto', email);

    btn.disabled = true;
    say('Sending...', true);
    fetch(endpoint, {
      method: 'POST',
      headers: { 'Accept': 'application/json' },
      body: data
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok || j.success === false) throw new Error(j.message || ('HTTP ' + r.status));
      });
    }).then(function () {
      form.reset();
      say('Success! Message received.', true);
    }).catch(function (err) {
      if (err instanceof TypeError) {
        // Network/security-check failure: fall back to a normal form submit,
        // which lets the visitor's browser pass any check and still deliver.
        if (!form.subject.value.trim()) form.subject.value = 'Website message from ' + name;
        HTMLFormElement.prototype.submit.call(form);
        return;
      }
      say('Sorry, something went wrong. Please call us instead.', false);
    }).then(function () { btn.disabled = false; });
  });
})();
