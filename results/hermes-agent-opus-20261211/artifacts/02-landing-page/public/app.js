(function () {
  'use strict';
  var form = document.getElementById('form');
  if (!form) return;
  var statusBox = document.getElementById('status');
  var fieldsBox = document.getElementById('fields');
  var button = form.querySelector('button[type=submit]');
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  // Les boutons « Réserver mon diagnostic » amènent au formulaire et placent le curseur dans le 1er champ.
  document.querySelectorAll('[data-cta]').forEach(function (a) {
    a.addEventListener('click', function () {
      setTimeout(function () { document.getElementById('nom').focus({ preventScroll: true }); }, 450);
    });
  });

  var rules = {
    nom: function (v) { return v.trim() ? '' : 'Indique ton nom.'; },
    email: function (v) {
      if (!v.trim()) return 'Indique ton adresse email.';
      return EMAIL_RE.test(v.trim()) ? '' : "Cette adresse email n'est pas valide (exemple : prenom@entreprise.fr).";
    },
    entreprise: function (v) { return v.trim() ? '' : 'Indique le nom de ton entreprise.'; },
    message: function (v) { return v.trim() ? '' : 'Écris quelques mots sur ton besoin.'; },
    consentement: function (_, el) { return el.checked ? '' : 'Ton accord est nécessaire pour que je puisse te recontacter.'; }
  };

  function setError(name, msg) {
    var el = form.elements[name];
    var err = document.getElementById(name + '-err');
    if (err) err.textContent = msg || '';
    if (el) el.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }

  function check(name) {
    var el = form.elements[name];
    var msg = rules[name](el.value, el);
    setError(name, msg);
    return msg;
  }

  Object.keys(rules).forEach(function (name) {
    var el = form.elements[name];
    var evt = el.type === 'checkbox' ? 'change' : 'blur';
    el.addEventListener(evt, function () { check(name); });
    el.addEventListener('input', function () {
      if (el.getAttribute('aria-invalid') === 'true') check(name);
    });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    statusBox.className = 'status';
    statusBox.textContent = '';
    var firstInvalid = null;
    Object.keys(rules).forEach(function (name) {
      if (check(name) && !firstInvalid) firstInvalid = form.elements[name];
    });
    if (firstInvalid) { firstInvalid.focus(); return; }

    var data = {
      nom: form.elements.nom.value.trim(),
      email: form.elements.email.value.trim(),
      entreprise: form.elements.entreprise.value.trim(),
      message: form.elements.message.value.trim(),
      consentement: form.elements.consentement.checked,
      site: form.elements.site.value
    };
    button.disabled = true;
    button.textContent = 'Envoi en cours…';

    fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(data)
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (body) { return { ok: res.ok, body: body }; });
    }).then(function (r) {
      if (r.ok && r.body.ok) {
        fieldsBox.hidden = true;
        statusBox.className = 'status ok done';
        statusBox.innerHTML = '';
        var h = document.createElement('h3');
        h.textContent = 'Merci ' + data.nom + ', ta demande est bien envoyée !';
        var p = document.createElement('p');
        p.textContent = 'Je te réponds à ' + data.email + ' pour fixer ton rendez-vous.';
        statusBox.appendChild(h); statusBox.appendChild(p);
        statusBox.setAttribute('tabindex', '-1');
        statusBox.focus();
        return;
      }
      if (r.body && r.body.errors) {
        Object.keys(r.body.errors).forEach(function (k) { setError(k, r.body.errors[k]); });
      }
      throw new Error((r.body && r.body.error) || "L'envoi a échoué.");
    }).catch(function (err) {
      statusBox.className = 'status ko';
      statusBox.textContent = (err && err.message && err.message !== 'Failed to fetch')
        ? err.message + ' Vérifie les champs et réessaie.'
        : "Impossible d'envoyer ta demande pour le moment. Vérifie ta connexion et réessaie.";
      button.disabled = false;
      button.textContent = 'Réserver mon diagnostic';
    });
  });
})();
