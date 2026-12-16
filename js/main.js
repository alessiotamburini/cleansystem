(() => {
  'use strict';
  const WHATSAPP = '393343021685';
  const EMAIL = 'battagliagiusy74@yahoo.it';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- barra, menu, avanzamento lettura ---------- */
  const menu = $('#menu'), apri = $('#apri'), lettura = $('#lettura'), barra = $('#barra');
  const chiudi = () => { menu.classList.remove('aperto'); apri.setAttribute('aria-expanded', 'false'); };
  apri.addEventListener('click', () => apri.setAttribute('aria-expanded', menu.classList.toggle('aperto')));
  document.addEventListener('click', e => { if (!apri.contains(e.target)) chiudi(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') chiudi(); });

  let moduloInVista = false;
  function scorri() {
    const max = document.documentElement.scrollHeight - innerHeight;
    lettura.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    barra.classList.toggle('visibile', scrollY > 520 && !moduloInVista);
  }
  addEventListener('scroll', scorri, { passive: true });
  new IntersectionObserver(([e]) => { moduloInVista = e.isIntersecting; scorri(); }).observe($('.modulo'));

  const corrente = new IntersectionObserver(voci => voci.forEach(({ isIntersecting, target }) => {
    $(`a[href="#${target.id}"]`, menu)?.classList.toggle('qui', isIntersecting);
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => corrente.observe(s));

  /* ---------- la lista da spuntare ---------- */
  const LISTE = {
    condominio: ['Scale e pianerottoli', 'Corrimano e ringhiere', 'Vetri del portone', 'Androne e angoli'],
    bnb: ['Bagno e sanitari', 'Letti', 'Cucina', 'Pavimenti e sotto i mobili'],
    ufficio: ['Bagni', 'Zona caffè', 'Scrivanie', 'Pavimenti e cestini'],
  };
  const registro = $('#registro'), voci = $('#voci');
  function conta() {
    const tutte = $$('input', voci), fatte = tutte.filter(i => i.checked).length;
    $('#riempi').style.width = `${fatte / tutte.length * 100}%`;
    const finito = fatte === tutte.length;
    registro.classList.toggle('completa', finito);
    $('#stato').textContent = finito ? 'Così lo lasciamo noi.' : fatte ? `${fatte} di ${tutte.length}` : 'Tocca le voci per spuntarle';
  }
  voci.addEventListener('change', conta);
  $$('[data-lista]').forEach(b => b.addEventListener('click', () => {
    $$('[data-lista]').forEach(x => x.setAttribute('aria-pressed', x === b));
    voci.replaceChildren(...LISTE[b.dataset.lista].map(testo => {
      const li = document.createElement('li');
      li.innerHTML = '<label><input type="checkbox"><span></span></label>';
      $('span', li).textContent = testo;
      return li;
    }));
    conta();
  }));

  /* ---------- modulo in due passi ---------- */
  const modulo = $('#modulo'), esito = $('#esito'), invia = $('#invia'), errore = $('#errore');
  const campi = modulo.elements;
  const passo1 = $('#passo1'), passo2 = $('#passo2');
  let passo = 1;

  function vai(n, focus) {
    passo = n;
    passo1.hidden = n !== 1;
    passo2.hidden = n !== 2;
    $('#passo-n').textContent = `Passo ${n} di 2`;
    $('#linea').style.width = n === 1 ? '50%' : '100%';
    errore.textContent = '';
    if (focus) $('input', n === 1 ? passo1 : passo2).focus({ preventScroll: true });
  }
  const scelta = () => modulo.querySelector('input[name="Cosa pulire"]:checked');
  function avanti() {
    if (!scelta()) { errore.textContent = 'Scegli cosa c\'è da pulire.'; return; }
    vai(2, true);
  }
  vai(1);
  $('#vai').addEventListener('click', avanti);
  $('#indietro').addEventListener('click', () => vai(1, true));
  // con il dito o il mouse si passa avanti da soli; da tastiera si usa il pulsante
  passo1.addEventListener('click', e => {
    if (e.target.name === 'Cosa pulire' && e.detail > 0) setTimeout(() => vai(2), 180);
  });

  // dai casi qui sopra si arriva al modulo già compilato
  $$('[data-cosa]').forEach(a => a.addEventListener('click', () => {
    esito.hidden = true; modulo.hidden = false;
    modulo.querySelector(`input[name="Cosa pulire"][value="${a.dataset.cosa}"]`).checked = true;
    vai(2);
  }));

  function messaggio() {
    const righe = [
      scelta() && `Cosa pulire: ${scelta().value}`,
      campi.Paese.value && `Paese: ${campi.Paese.value}`,
      campi.Messaggio.value.trim() && `Note: ${campi.Messaggio.value.trim()}`,
      [campi.Nome.value.trim(), campi.Telefono.value.trim()].filter(Boolean).join(', '),
    ];
    return ['Ciao Giusy, vorrei un preventivo.', ...righe.filter(Boolean)].join('\n');
  }

  function mostra(titolo, testo, links = []) {
    const h = document.createElement('h3'), p = document.createElement('p');
    h.textContent = titolo;
    p.textContent = testo;
    esito.replaceChildren(h, p);
    links.forEach(([nome, href, classe]) => {
      const a = document.createElement('a');
      a.className = `btn ${classe}`; a.href = href; a.textContent = nome; a.target = '_blank'; a.rel = 'noopener';
      esito.append(a);
    });
    const torna = document.createElement('button');
    torna.type = 'button'; torna.className = 'indietro'; torna.textContent = 'Torna al modulo';
    torna.addEventListener('click', () => { esito.hidden = true; modulo.hidden = false; });
    esito.append(torna);
    modulo.hidden = true;
    esito.hidden = false;
    esito.focus({ preventScroll: true });
  }

  modulo.addEventListener('submit', async e => {
    e.preventDefault();
    if (passo === 1) return avanti();
    if (campi._honey.value) return;
    const dati = Object.fromEntries(new FormData(modulo));
    dati._subject = `Richiesta dal sito: ${dati['Cosa pulire']} a ${dati.Paese} (${dati.Nome})`;
    invia.disabled = true;
    invia.textContent = 'Invio in corso…';
    try {
      const r = await fetch(`https://formsubmit.co/ajax/${EMAIL}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(dati),
        signal: AbortSignal.timeout(15000),
      });
      const risposta = await r.json();
      if (!r.ok || String(risposta.success) !== 'true') throw new Error(risposta.message);
      mostra('Richiesta inviata', `Grazie ${dati.Nome.trim()}. Ti richiamo al ${dati.Telefono.trim()} entro 24 ore.`);
      modulo.reset();
      vai(1);
    } catch {
      mostra('La richiesta non è partita', 'Mandala in un altro modo, è già scritta. Oppure chiamami al 334 302 1685.', [
        ['Manda con la tua email', `mailto:${EMAIL}?subject=${encodeURIComponent(dati._subject)}&body=${encodeURIComponent(messaggio())}`, 'btn-primo'],
        ['Manda su WhatsApp', `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(messaggio())}`, 'btn-vuoto'],
      ]);
    } finally {
      invia.disabled = false;
      invia.textContent = 'Invia la richiesta';
    }
  });
  scorri();
})();
