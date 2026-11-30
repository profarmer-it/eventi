// Quiz dal vivo, proiettore (30/11/2026). Legge la domanda ?d=<id> ogni 1,5 secondi e muove le barre.
// Spazio o Invio = mostra la risposta (nel sondaggio: la più votata) · ← → = domanda prima/dopo · F = schermo intero.
(function () {
  'use strict';
  var FUNZ = 'https://gmhmxybqmkcmnbjdnslz.supabase.co/functions/v1/quiz';
  var $ = function (id) { return document.getElementById(id); };
  var d = new URLSearchParams(location.search).get('d') || '';
  var rivelata = false, ultimo = null, totPrima = -1, timer = null, righe = [];

  function numero(id) { var m = /-(\d+)$/.exec(id); return m ? Number(m[1]) : null; }
  function vai(delta) {
    var n = numero(d); if (n === null) return;
    var nuovo = d.replace(/-(\d+)$/, '-' + Math.max(1, n + delta));
    if (nuovo === d) return;
    history.replaceState(null, '', '?d=' + nuovo); d = nuovo; rivelata = false; ultimo = null; totPrima = -1; avvia();
  }

  function costruisci(q) {
    var n = numero(d);
    $('num').textContent = (q.sondaggio ? 'Sondaggio' : 'Domanda') + (n ? ' ' + n : '');
    $('domanda').textContent = q.testo;
    $('qr').src = 'qr/' + d + '.png';
    var box = $('barre'); box.textContent = ''; box.classList.remove('rivelata');
    righe = q.opzioni.map(function (o, i) {
      var r = document.createElement('div'); r.className = 'riga';
      r.innerHTML = '<span class="fondo"></span><span class="l"></span><span class="t"></span><span class="n"></span>';
      r.querySelector('.l').textContent = 'ABCD'[i]; r.querySelector('.t').textContent = o;
      box.appendChild(r); return r;
    });
  }
  function disegna(q) {
    var tot = q.totale, max = Math.max.apply(null, q.voti);
    q.voti.forEach(function (v, i) {
      var r = righe[i]; if (!r) return;
      var pc = tot ? Math.round(v * 100 / tot) : 0;
      r.querySelector('.fondo').style.width = (tot ? Math.max(v * 100 / tot, v ? 3 : 0) : 0) + '%';
      var n = r.querySelector('.n'); n.textContent = v;
      var s = document.createElement('small'); s.textContent = pc + '%'; n.appendChild(s);
      var giusta = q.sondaggio ? (max > 0 && v === max) : i === q.giusta;
      r.classList.toggle('giusta', giusta);
    });
    $('barre').classList.toggle('rivelata', rivelata);
    $('totale').textContent = tot;
    if (totPrima >= 0 && tot > totPrima) { var c = $('conta'); c.classList.remove('salta'); void c.offsetWidth; c.classList.add('salta'); }
    totPrima = tot;
    $('vivo').classList.toggle('ferma', !q.aperta);
    $('vivo-t').textContent = q.aperta ? 'Risposte in diretta' : 'Risposte chiuse';
    $('b-rivela').textContent = rivelata ? 'Nascondi la risposta' : (q.sondaggio ? 'Evidenzia la più votata' : 'Mostra la risposta');
  }
  function leggi() {
    fetch(FUNZ + '?schermo=1&d=' + encodeURIComponent(d), { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (q) {
        $('errore').textContent = '';
        if (!q.ok) { $('domanda').textContent = 'Domanda non trovata (' + d + ')'; return; }
        if (!ultimo || ultimo.id !== q.id) costruisci(q);
        ultimo = q; disegna(q);
      })
      .catch(function () { $('errore').textContent = 'Connessione assente, riprovo…'; });
  }
  function avvia() { clearInterval(timer); leggi(); timer = setInterval(leggi, 1500); }
  function rivela() { rivelata = !rivelata; if (ultimo) disegna(ultimo); }
  function intero() {
    if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); rivela(); }
    else if (e.key === 'ArrowRight' || e.key === 'PageDown') vai(1);
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') vai(-1);
    else if (e.key === 'f' || e.key === 'F') intero();
  });
  $('b-rivela').addEventListener('click', rivela);
  $('b-prima').addEventListener('click', function () { vai(-1); });
  $('b-dopo').addEventListener('click', function () { vai(1); });
  $('b-intero').addEventListener('click', intero);
  var nascondi;
  document.addEventListener('mousemove', function () { document.body.classList.add('mouse'); clearTimeout(nascondi); nascondi = setTimeout(function () { document.body.classList.remove('mouse'); }, 2500); });

  if (!/^[a-z0-9-]{3,40}$/.test(d)) { $('domanda').textContent = 'Manca la domanda: aggiungi ?d=… all\'indirizzo'; return; }
  avvia();
})();
