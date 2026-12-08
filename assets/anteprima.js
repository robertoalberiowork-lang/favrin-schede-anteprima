/* FAVRIN · Libreria del sito · anteprime locali (FAVRIN_72)
   Piccolo script senza dipendenze:
   1. menu su telefono (bottone .menu-toggle apre #main-nav);
   2. link inerti: ogni <a data-inert> o href="#" non va da nessuna parte e mostra un avviso;
   3. link alle pagine "in preparazione" (data-pending): stesso avviso;
   4. moduli: nessun invio, avviso;
   5. sommario (.toc): la voce della sezione visibile prende aria-current="true". */
(function () {
  'use strict';

  /* avviso a comparsa */
  var toast = null, toastTimer = null;
  function avvisa(testo) {
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = testo;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2600);
  }

  /* 1. menu su telefono */
  var btn = document.querySelector('.menu-toggle');
  var nav = document.getElementById('main-nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var aperto = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', aperto ? 'true' : 'false');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
        btn.focus();
      }
    });
  }

  /* 2 e 3. link inerti e pagine in preparazione */
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (a.hasAttribute('data-inert') || href === '#' || href === '') {
      e.preventDefault();
      avvisa(a.getAttribute('data-msg') || 'Voce del sito attuale: inattiva in questa anteprima.');
      return;
    }
    if (a.hasAttribute('data-pending')) {
      e.preventDefault();
      avvisa(a.getAttribute('data-msg') || 'Pagina in preparazione: non esiste ancora in questa anteprima.');
    }
  });
  var inerti = document.querySelectorAll('a[data-inert], a[href="#"]');
  for (var i = 0; i < inerti.length; i++) {
    if (!inerti[i].title) inerti[i].title = 'Voce del sito attuale: inattiva in questa anteprima';
  }
  var pendenti = document.querySelectorAll('a[data-pending]');
  for (var p = 0; p < pendenti.length; p++) {
    if (!pendenti[p].title) pendenti[p].title = 'Pagina in preparazione';
  }

  /* 4. moduli bloccati */
  var moduli = document.querySelectorAll('form');
  for (var m = 0; m < moduli.length; m++) {
    moduli[m].addEventListener('submit', function (e) {
      e.preventDefault();
      avvisa('Modulo dimostrativo: in questa anteprima non invia nessun dato.');
    });
  }

  /* 5. evidenza della voce del sommario */
  var toc = document.querySelector('.toc');
  if (toc && 'IntersectionObserver' in window) {
    var voci = toc.querySelectorAll('a[href^="#"]');
    var mappa = {};
    var bersagli = [];
    for (var v = 0; v < voci.length; v++) {
      var id = voci[v].getAttribute('href').slice(1);
      var el = document.getElementById(id);
      if (el) { mappa[id] = voci[v]; bersagli.push(el); }
    }
    var attiva = null;
    function evidenzia(id) {
      if (attiva === id) return;
      attiva = id;
      for (var k in mappa) {
        if (k === id) {
          mappa[k].setAttribute('aria-current', 'true');
          /* sommario orizzontale: porta la voce in vista */
          if (window.innerWidth <= 1100 && mappa[k].scrollIntoView) {
            try { mappa[k].scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); } catch (err) { /* vecchi browser */ }
          }
        } else {
          mappa[k].removeAttribute('aria-current');
        }
      }
    }
    var visibili = {};
    var oss = new IntersectionObserver(function (voci) {
      for (var j = 0; j < voci.length; j++) {
        visibili[voci[j].target.id] = voci[j].isIntersecting ? voci[j].boundingClientRect.top : null;
      }
      /* la prima sezione visibile dall'alto */
      var migliore = null, top = Infinity;
      for (var id2 in visibili) {
        if (visibili[id2] !== null && visibili[id2] < top) { top = visibili[id2]; migliore = id2; }
      }
      if (migliore) evidenzia(migliore);
    }, { rootMargin: '-20% 0px -60% 0px', threshold: [0, 0.1] });
    for (var b = 0; b < bersagli.length; b++) oss.observe(bersagli[b]);
    if (bersagli.length) evidenzia(bersagli[0].id);
  }
})();
