// Quiz dal vivo, telefono (30/11/2026). ?d=<domanda> → domanda e opzioni; un tocco = un voto.
// Rivotando si cambia la risposta. Il codice del telefono è a caso e resta solo qui.
(function () {
  'use strict';
  var FUNZ = 'https://gmhmxybqmkcmnbjdnslz.supabase.co/functions/v1/quiz';
  var app = document.getElementById('app');
  var d = new URLSearchParams(location.search).get('d') || '';

  function codice() {
    var k = 'pf-quiz-dispositivo', c = null;
    try { c = localStorage.getItem(k); } catch (e) {}
    if (!c || !/^[a-z0-9]{16,40}$/.test(c)) {
      var a = new Uint8Array(12); crypto.getRandomValues(a);
      c = Array.prototype.map.call(a, function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
      try { localStorage.setItem(k, c); } catch (e) {}
    }
    return c;
  }
  var DISP = codice();
  function memoria(v) {
    var k = 'pf-quiz-' + d;
    try { if (v === undefined) { var s = localStorage.getItem(k); return s === null ? null : Number(s); } localStorage.setItem(k, String(v)); } catch (e) {}
    return null;
  }
  function el(t, cls, txt) { var e = document.createElement(t); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function avviso(t) { app.textContent = ''; app.appendChild(el('p', 'avviso', t)); }

  if (!/^[a-z0-9-]{3,40}$/.test(d)) { avviso('Inquadra il QR proiettato sullo schermo per rispondere.'); return; }

  var scelta = memoria(), invio = false, stato, bottoni = [];

  function disegna(q) {
    app.textContent = '';
    app.appendChild(el('h1', null, q.testo));
    var box = el('div', 'opzioni');
    bottoni = q.opzioni.map(function (o, i) {
      var b = el('button', 'op'); b.type = 'button';
      b.appendChild(el('span', 'l', 'ABCD'[i])); b.appendChild(el('span', null, o));
      b.addEventListener('click', function () { vota(i); });
      box.appendChild(b); return b;
    });
    app.appendChild(box);
    stato = el('div', 'stato'); app.appendChild(stato);
    aggiorna();
    if (!q.aperta) { bottoni.forEach(function (b) { b.disabled = true; }); stato.textContent = 'Il quiz si apre durante la serata: inquadra il QR quando compare sullo schermo.'; }
  }
  function aggiorna() {
    bottoni.forEach(function (b, i) { b.classList.toggle('scelta', i === scelta); b.setAttribute('aria-pressed', i === scelta ? 'true' : 'false'); });
    if (scelta !== null && stato) {
      stato.textContent = '';
      var ok = el('div', 'ok'); ok.appendChild(el('i', null, '✓')); ok.appendChild(el('span', null, 'Risposta inviata. Guarda lo schermo!'));
      stato.appendChild(ok);
      stato.appendChild(el('p', null, 'Puoi cambiarla toccando un\'altra risposta. Alla prossima domanda inquadra di nuovo il QR.'));
    }
  }
  function vota(i) {
    if (invio) return; invio = true;
    var prima = scelta; scelta = i; aggiorna();
    fetch(FUNZ, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ d: d, dispositivo: DISP, opzione: i }) })
      .then(function (r) { return r.json(); })
      .then(function (r) {
        invio = false;
        if (r.ok) { memoria(i); return; }
        scelta = prima; aggiorna();
        stato.textContent = r.motivo === 'chiusa' ? 'Le risposte a questa domanda sono chiuse.' : 'Non è arrivata: riprova tra un attimo.';
      })
      .catch(function () { invio = false; scelta = prima; aggiorna(); stato.textContent = 'Non c\'è campo: riprova tra un attimo.'; });
  }

  fetch(FUNZ + '?d=' + encodeURIComponent(d)).then(function (r) { return r.json(); }).then(function (q) {
    if (!q.ok) { avviso('Questa domanda non esiste più. Inquadra il QR sullo schermo.'); return; }
    disegna(q);
  }).catch(function () { avviso('Non riesco a caricare la domanda: controlla la connessione e riprova.'); });
})();
