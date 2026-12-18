/* scena.js: attrezzi comuni delle scenette (bozze home-1/2/3). */
'use strict';

const PALLINI = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };

/** Un dado con la faccia v. */
function dado(v, classi = '') {
  let s = '';
  for (let k = 1; k <= 9; k++) s += PALLINI[v].includes(k) ? '<i></i>' : '<span></span>';
  return `<div class="dado ${classi}" data-v="${v}">${s}</div>`;
}

/**
 * Fa girare una scenetta a ciclo: passi = [[millisecondi, funzione], ...].
 * Si ferma quando la scheda non è visibile. Con «riduci movimento» mostra solo il fermo immagine finale.
 */
function ciclo(passi, durata, fermo) {
  const calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calmo) { fermo(); return; }
  let orologi = [];
  function via() {
    orologi.forEach(clearTimeout);
    orologi = [];
    if (document.visibilityState !== 'visible') { orologi.push(setTimeout(via, 800)); return; }
    passi.forEach(([ms, fn]) => orologi.push(setTimeout(fn, ms)));
    orologi.push(setTimeout(via, durata));
  }
  via();
}

/**
 * Regia a mani contate (bozze 4 e 5): la scenetta gira `volte` volte, poi resta ferma sul finale
 * e compare «Rivedi». `mano(t)` è async: `await t(ms)` aspetta, e si interrompe da sola se riparte un'altra mano.
 */
function regia(mano, fermo, { volte = 2, pausa = 4200, rivedi = null } = {}) {
  const calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let vivo = 0;
  async function via() {
    const id = ++vivo;
    const t = ms => new Promise((ok, no) => setTimeout(() => (id === vivo ? ok() : no('stop')), ms));
    if (rivedi) rivedi.hidden = true;
    try {
      for (let giro = 0; giro < volte; giro++) {
        await mano(t);
        if (giro < volte - 1) await t(pausa);
      }
      if (rivedi) rivedi.hidden = false;
    } catch (e) { if (e !== 'stop') throw e; }
  }
  if (rivedi) rivedi.addEventListener('click', via);
  if (calmo) { fermo(); if (rivedi) rivedi.hidden = true; return; }
  via();
}
