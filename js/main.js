(() => {
  'use strict';
  const WHATSAPP = '393343021685';
  const EMAIL = 'battagliagiusy74@yahoo.it';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const modulo = $('#modulo'), esito = $('#esito'), bottone = $('.btn', modulo);
  const campi = modulo.elements;

  // sul telefono la barra in basso si toglie quando il modulo è a schermo
  new IntersectionObserver(([e]) => $('#barra').classList.toggle('via', e.isIntersecting))
    .observe($('#richiesta'));

  // servizi e paesi compilano il modulo al posto tuo
  function compila(campo, valore) {
    esito.hidden = true;
    modulo.hidden = false;
    campi[campo].value = valore;
  }
  $$('[data-cosa]').forEach(a => a.addEventListener('click', () => compila('Cosa pulire', a.dataset.cosa)));
  $$('[data-paese]').forEach(a => a.addEventListener('click', () => compila('Paese', a.dataset.paese)));

  function messaggio() {
    const righe = ['Cosa pulire', 'Paese', 'Messaggio']
      .filter(n => campi[n].value.trim())
      .map(n => `${n}: ${campi[n].value.trim()}`);
    const chi = [campi.Nome.value.trim(), campi.Telefono.value.trim()].filter(Boolean).join(', ');
    return ['Ciao Giusy, vorrei un preventivo.', ...righe, chi].filter(Boolean).join('\n');
  }
  const linkWhatsapp = () => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(messaggio())}`;

  // chi sceglie WhatsApp si porta dietro quello che ha già scritto
  $('#whatsapp').addEventListener('click', e => { e.currentTarget.href = linkWhatsapp(); });

  function mostra(titolo, testo, links = []) {
    const h = document.createElement('h2'), p = document.createElement('p');
    h.textContent = titolo;
    p.textContent = testo;
    esito.replaceChildren(h, p);
    links.forEach(([nome, href]) => {
      const a = document.createElement('a');
      a.className = 'btn'; a.href = href; a.textContent = nome; a.target = '_blank'; a.rel = 'noopener';
      esito.append(a);
    });
    const torna = document.createElement('button');
    torna.type = 'button'; torna.className = 'link'; torna.textContent = 'Torna al modulo';
    torna.addEventListener('click', () => { esito.hidden = true; modulo.hidden = false; });
    esito.append(torna);
    modulo.hidden = true;
    esito.hidden = false;
    esito.focus();
  }

  modulo.addEventListener('submit', async e => {
    e.preventDefault();
    if (campi._honey.value) return;
    const dati = Object.fromEntries(new FormData(modulo));
    dati._subject = `Richiesta dal sito: ${dati['Cosa pulire']} a ${dati.Paese} (${dati.Nome})`;
    bottone.disabled = true;
    bottone.textContent = 'Invio in corso…';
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
    } catch {
      mostra('La richiesta non è partita', 'Mandala in un altro modo, è già scritta. Oppure chiamami al 334 302 1685.', [
        ['Manda con la tua email', `mailto:${EMAIL}?subject=${encodeURIComponent(dati._subject)}&body=${encodeURIComponent(messaggio())}`],
        ['Manda su WhatsApp', linkWhatsapp()],
      ]);
    } finally {
      bottone.disabled = false;
      bottone.textContent = 'Invia la richiesta';
    }
  });
})();
