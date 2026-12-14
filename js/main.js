(() => {
  'use strict';
  const WHATSAPP = '393343021685';
  const EMAIL = 'battagliagiusy74@yahoo.it';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- intestazione e barra mobile ---------- */
  const testa = $('#testa');
  addEventListener('scroll', () => testa.classList.toggle('scorsa', scrollY > 8), { passive: true });
  // nel modulo la barra fissa si toglie, per non coprire i pulsanti
  new IntersectionObserver(([e]) => $('#barra-mobile').classList.toggle('via', e.isIntersecting), { rootMargin: '-35% 0px -35% 0px' })
    .observe($('#preventivo'));

  const menu = $('#menu'), apri = $('#apri-menu');
  const chiudiMenu = () => { menu.classList.remove('aperto'); apri.setAttribute('aria-expanded', 'false'); };
  apri.addEventListener('click', () => apri.setAttribute('aria-expanded', menu.classList.toggle('aperto')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) chiudiMenu(); });
  document.addEventListener('click', e => { if (!e.target.closest('#testa')) chiudiMenu(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('aperto')) { chiudiMenu(); apri.focus(); } });
  const corrente = new IntersectionObserver(voci => voci.forEach(({ isIntersecting, target }) => {
    const a = $(`a[href="#${target.id}"]`, menu);
    if (a) a.classList.toggle('qui', isIntersecting);
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => corrente.observe(s));

  /* ---------- vetro da pulire ---------- */
  (() => {
    const finestra = $('#finestra'), tela = $('#appannato'), barra = $('#barra'),
      testo = $('#percento'), risporca = $('#risporca');
    if (calmo || !tela.getContext) { finestra.classList.add('pulito'); return; }
    const c = tela.getContext('2d', { willReadFrequently: true });
    let w = 0, h = 0, ultimo = null, finito = false, conta = 0;

    function appanna() {
      const r = tela.getBoundingClientRect();
      w = tela.width = Math.round(r.width);
      h = tela.height = Math.round(r.height);
      c.globalCompositeOperation = 'source-over';
      const g = c.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#e4f4fa'); g.addColorStop(.5, '#bcd9e2'); g.addColorStop(1, '#d9ece6');
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      // aloni e goccioline
      for (let i = 0; i < 900; i++) {
        const x = Math.random() * w, y = Math.random() * h, big = i < 14;
        const rad = big ? 30 + Math.random() * 70 : Math.random() * 2.2 + .4;
        c.beginPath(); c.arc(x, y, rad, 0, 7);
        c.fillStyle = big ? 'rgba(125,120,95,.09)' : Math.random() > .5 ? 'rgba(255,255,255,.75)' : 'rgba(90,105,100,.28)';
        c.fill();
      }
      c.fillStyle = '#34423b';
      c.textAlign = 'center';
      c.font = `700 ${Math.round(w / 13)}px "Plus Jakarta Sans", sans-serif`;
      c.fillText('Prima della pulizia', w / 2, h * .3);
      c.font = `500 ${Math.round(w / 24)}px "Plus Jakarta Sans", sans-serif`;
      c.fillText('Passa sul vetro e leggi la recensione.', w / 2, h * .3 + w / 10);
      finito = false; ultimo = null;
      finestra.classList.remove('pulito', 'toccato');
      risporca.hidden = true;
      avanzamento(0);
    }
    function avanzamento(p) {
      barra.style.width = p + '%';
      testo.textContent = finito ? 'Vetro pulito' : `Pulito al ${p}%`;
    }
    function misura() {
      const d = c.getImageData(0, 0, w, h).data;
      let via = 0, tot = 0;
      for (let i = 3; i < d.length; i += 4 * 97) { tot++; if (d[i] < 40) via++; }
      const p = Math.round(via / tot * 100);
      if (p >= 55) {
        finito = true; finestra.classList.add('pulito'); risporca.hidden = false; avanzamento(100);
      } else avanzamento(p);
    }
    function passata(x, y) {
      c.globalCompositeOperation = 'destination-out';
      c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = Math.max(64, w / 6);
      c.beginPath();
      c.moveTo(...(ultimo || [x, y]));
      c.lineTo(x + .1, y + .1);
      c.stroke();
      ultimo = [x, y];
      if (++conta % 6 === 0) misura();
    }
    // una passata da sola, per far capire che il vetro si pulisce
    let accenno = 0;
    const giro = [[.14, .5], [.86, .46], [.18, .62], [.84, .58]];
    function mostraAccenno() {
      const inizio = performance.now();
      ultimo = null;
      const passo = ora => {
        if (finito || finestra.classList.contains('toccato')) return;
        const t = Math.max(0, Math.min(1, (ora - inizio) / 1300));
        // va e viene come un panno
        const n = Math.min(giro.length - 2, Math.floor(t * (giro.length - 1))), f = t * (giro.length - 1) - n;
        passata(w * (giro[n][0] + (giro[n + 1][0] - giro[n][0]) * f), h * (giro[n][1] + (giro[n + 1][1] - giro[n][1]) * f));
        if (t < 1) accenno = requestAnimationFrame(passo); else { ultimo = null; misura(); }
      };
      accenno = requestAnimationFrame(passo);
    }
    const guarda = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || !w) return;
      guarda.disconnect();
      setTimeout(mostraAccenno, 900);
    }, { threshold: .7 });
    tela.addEventListener('pointerdown', () => { cancelAnimationFrame(accenno); ultimo = null; });
    tela.addEventListener('pointermove', e => {
      if (finito) return;
      if (!finestra.classList.contains('toccato')) { cancelAnimationFrame(accenno); ultimo = null; }
      finestra.classList.add('toccato');
      const r = tela.getBoundingClientRect();
      passata((e.clientX - r.left) * w / r.width, (e.clientY - r.top) * h / r.height);
    });
    const stacca = () => { ultimo = null; if (!finito) misura(); };
    ['pointerleave', 'pointerup', 'pointercancel'].forEach(t => tela.addEventListener(t, stacca));
    risporca.addEventListener('click', appanna);
    let larghezza = innerWidth;
    addEventListener('resize', () => { if (innerWidth !== larghezza && !finito) { larghezza = innerWidth; appanna(); } });
    // chi usa la tastiera o non capisce il gioco: un clic sull'indicatore pulisce tutto
    $('.metro').addEventListener('click', () => { finito = true; finestra.classList.add('pulito'); risporca.hidden = false; avanzamento(100); });
    // il testo sul vetro va disegnato con il carattere già caricato
    (document.fonts ? document.fonts.load('700 30px "Plus Jakarta Sans"').then(() => document.fonts.ready) : Promise.resolve()).then(appanna, appanna).then(() => guarda.observe(tela));
  })();

  /* ---------- numeri ---------- */
  $$('.quadretti').forEach(q => q.append(...Array.from({ length: +q.dataset.n }, () => document.createElement('b'))));
  const vede = new IntersectionObserver(voci => voci.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    vede.unobserve(target);
    $$('b', target).forEach((b, i) => setTimeout(() => b.classList.add('acceso'), calmo ? 0 : i * 45));
  }), { threshold: .4 });
  $$('.quadretti').forEach(q => vede.observe(q));

  const sale = new IntersectionObserver(voci => voci.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    sale.unobserve(target);
    const fine = +target.dataset.conta, inizio = performance.now();
    const passo = ora => {
      const t = Math.max(0, Math.min(1, (ora - inizio) / 1100));
      target.textContent = Math.round(fine * (1 - (1 - t) ** 3));
      if (t < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  }), { threshold: .6 });
  if (!calmo) $$('[data-conta]').forEach(n => sale.observe(n));

  /* ---------- schede servizi ---------- */
  const schede = $$('[role="tab"]');
  function apriScheda(s) {
    schede.forEach(t => {
      const si = t === s;
      t.setAttribute('aria-selected', si);
      t.tabIndex = si ? 0 : -1;
      $('#' + t.getAttribute('aria-controls')).hidden = !si;
    });
  }
  schede.forEach((s, i) => {
    s.addEventListener('click', () => apriScheda(s));
    s.addEventListener('keydown', e => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      const n = schede[(i + d + schede.length) % schede.length];
      apriScheda(n); n.focus();
    });
  });

  /* ---------- preventivo ---------- */
  const modulo = $('#modulo');
  const TIPI = {
    condominio: { nome: 'Condominio', misura: 'Quante scale e quanti piani?', freq: ['Ogni settimana', 'Ogni 15 giorni', 'Una volta al mese', 'Da decidere'] },
    bnb: { nome: 'B&B o casa vacanze', misura: 'Quante camere e bagni?', freq: ['A ogni check-out', 'Solo nel weekend', 'Al bisogno', 'Da decidere'] },
    ufficio: { nome: 'Ufficio', misura: 'Quanti metri quadri, circa?', freq: ['Più volte a settimana', 'Ogni settimana', 'Ogni 15 giorni', 'Da decidere'] },
    sgrosso: { nome: 'Sgrosso o pulizia grande', misura: 'Quanti metri quadri, circa?', freq: ['Il prima possibile', 'Entro un mese', 'Ho già una data', 'Da decidere'] },
    altro: { nome: 'Altro', misura: 'Di cosa si tratta?', freq: ['Una volta sola', 'Ogni settimana', 'Al bisogno', 'Da decidere'] },
  };
  const passi = $$('fieldset', modulo);
  let passo = 1, tipoMostrato = '';

  const dati = () => Object.fromEntries(new FormData(modulo));
  const punti = () => {
    const t = dati().tipo;
    return t && t !== 'altro' ? $$(`[data-tipo="${t}"] input:checked`).map(i => i.value) : [];
  };

  function preparaDettagli() {
    const t = dati().tipo;
    if (!t || t === tipoMostrato) return;
    tipoMostrato = t;
    $('#l-misura').textContent = TIPI[t].misura;
    $('#frequenze').innerHTML = TIPI[t].freq.map(f => `<label><input type="radio" name="frequenza" value="${f}"><span>${f}</span></label>`).join('');
  }
  function riepilogo() {
    const d = dati();
    $('#r-tipo').textContent = d.tipo ? TIPI[d.tipo].nome : 'da scegliere';
    $('#r-misura').textContent = d.misura.trim() || 'da scrivere';
    $('#r-frequenza').textContent = d.frequenza || 'da scegliere';
    $('#r-comune').textContent = d.comune || 'da scegliere';
    $('#r-punti').textContent = punti().join(', ') || 'spunta la lista in «Cosa pulisco»';
  }
  function vai(n, focus) {
    passo = n;
    passi.forEach((f, i) => f.hidden = i !== n - 1);
    $$('.avanzamento span').forEach((s, i) => s.classList.toggle('fatto', i < n));
    $('#passo-n').textContent = `Passo ${n} di 4`;
    $('#indietro').hidden = n === 1;
    $('#avanti').hidden = n === 4;
    $('#invii').hidden = n !== 4;
    $('#errore').textContent = '';
    if (focus) $('input', passi[n - 1]).focus({ preventScroll: true });
  }
  function controlla() {
    const d = dati();
    if (passo === 1 && !d.tipo) return 'Scegli che cosa c\'è da pulire.';
    if (passo === 3 && !d.comune) return 'Scegli il paese.';
    if (passo === 4) {
      if (!d.nome.trim()) return 'Scrivi il tuo nome.';
      if (d.telefono.replace(/\D/g, '').length < 8) return 'Scrivi un numero di telefono completo.';
      if (!d.privacy) return 'Spunta la casella della privacy per inviare.';
    }
    return '';
  }
  function avanti() {
    const errore = controlla();
    if (errore) { $('#errore').textContent = errore; return; }
    preparaDettagli();
    vai(passo + 1, true);
  }
  function scegli(nome, valore) {
    const i = $(`input[name="${nome}"][value="${valore}"]`, modulo);
    if (i) i.checked = true;
    if (nome === 'tipo') preparaDettagli();
    riepilogo();
  }

  $('#avanti').addEventListener('click', avanti);
  $('#indietro').addEventListener('click', () => vai(passo - 1, true));
  modulo.addEventListener('input', riepilogo);
  modulo.addEventListener('change', () => { preparaDettagli(); riepilogo(); });
  modulo.addEventListener('keydown', e => {
    if (e.key === 'Enter' && passo < 4 && e.target.tagName === 'INPUT') { e.preventDefault(); avanti(); }
  });
  $$('.lista input').forEach(i => i.addEventListener('change', () => {
    if (i.checked) scegli('tipo', i.closest('[data-tipo]').dataset.tipo);
    riepilogo();
  }));
  $$('[data-scegli]').forEach(a => a.addEventListener('click', () => {
    mostraModulo(); scegli('tipo', a.dataset.scegli); vai(2);
  }));

  /* ---------- zona ---------- */
  $$('[data-paese]').forEach(el => el.addEventListener('click', () => {
    const p = el.dataset.paese;
    $$('[data-paese]').forEach(x => x.classList.toggle('attivo', x.dataset.paese === p));
    mostraModulo(); scegli('comune', p);
    vai(!dati().tipo ? 1 : passo >= 3 ? 4 : 2);
    $('#preventivo').scrollIntoView();
  }));

  /* ---------- invio ---------- */
  const esito = $('#esito');
  function mostraModulo() { esito.hidden = true; modulo.hidden = false; }
  function mostraEsito(titolo, testo, link, etichetta) {
    esito.replaceChildren();
    const h = document.createElement('h3'), p = document.createElement('p');
    h.textContent = titolo; p.textContent = testo;
    esito.append(h, p);
    if (link) {
      const a = document.createElement('a');
      a.className = 'btn'; a.href = link; a.textContent = etichetta; a.target = '_blank'; a.rel = 'noopener';
      esito.append(a);
    }
    const altra = document.createElement('button');
    altra.type = 'button'; altra.className = 'btn-testo'; altra.textContent = 'Torna al modulo';
    altra.addEventListener('click', () => { mostraModulo(); vai(4); });
    esito.append(altra);
    modulo.hidden = true; esito.hidden = false; esito.focus();
  }
  function messaggio() {
    const d = dati();
    const righe = [
      `Cosa: ${TIPI[d.tipo].nome}`,
      d.misura.trim() && `Misura: ${d.misura.trim()}`,
      d.frequenza && `Frequenza: ${d.frequenza}`,
      `Dove: ${d.comune}`,
      punti().length && `Ci tengo a: ${punti().join(', ')}`,
      d.note.trim() && `Note: ${d.note.trim()}`,
    ].filter(Boolean);
    return `Ciao Giusy, vorrei un preventivo.\n\n${righe.join('\n')}\n\n${d.nome.trim()}, tel. ${d.telefono.trim()}`;
  }
  modulo.addEventListener('submit', async e => {
    e.preventDefault();
    if (passo < 4) return avanti();
    const errore = controlla();
    if (errore) { $('#errore').textContent = errore; return; }
    const d = dati();
    if (d._honey) return;
    const testo = messaggio();
    const wa = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(testo)}`;

    if (e.submitter?.dataset.via !== 'email') {
      window.open(wa, '_blank', 'noopener');
      mostraEsito('Manca solo un tocco', 'Ti ho aperto WhatsApp con il messaggio già scritto: premi Invia lì dentro. Se non si è aperto, usa il pulsante qui sotto.', wa, 'Apri WhatsApp');
      return;
    }
    const bottone = e.submitter;
    bottone.disabled = true; bottone.textContent = 'Invio in corso…';
    try {
      const r = await fetch(`https://formsubmit.co/ajax/${EMAIL}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ _subject: `Richiesta preventivo da ${d.nome.trim()} (${d.comune})`, _template: 'box', nome: d.nome.trim(), telefono: d.telefono.trim(), richiesta: testo }),
        signal: AbortSignal.timeout(15000),
      });
      const j = await r.json();
      if (!r.ok || String(j.success) !== 'true') throw new Error(j.message);
      mostraEsito('Richiesta inviata', `Grazie ${d.nome.trim()}! Ti richiamo al ${d.telefono.trim()} entro 24 ore.`);
    } catch {
      mostraEsito('L\'email non è partita', 'Scusa, il servizio non ha risposto. Manda la stessa richiesta su WhatsApp, è già scritta, oppure chiamami al 334 302 1685.', wa, 'Invia su WhatsApp');
    } finally {
      bottone.disabled = false; bottone.textContent = 'Mandamelo per email';
    }
  });
})();
