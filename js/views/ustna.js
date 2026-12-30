import { db } from '../data.js';
import { en } from '../translate.js';
import { speak } from '../speech.js';
import { esc, on, back, shuffle, stopwatch } from '../ui.js';

export default function (root) {
  const queue = shuffle(db.speaking), canRecord = !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
  let at = 0, recorder = null, url = '', gone = false, asking = false;
  root.innerHTML = `<div class="ekran">${back('#/cwicz', 'Wszystkie ćwiczenia')}<div><p class="numer">5.1</p><h1>Rozmowa wstępna</h1><p class="cichy">Odpowiedz na głos, najlepiej kilkoma zdaniami.</p></div>
    <p class="pytanie" data-pytanie></p>
    <div class="rzad"><button type="button" class="guzik glowny" data-mow>Posłuchaj pytania</button><button type="button" class="guzik" data-inne>Inne pytanie</button></div>
    <div class="dwie"><section class="sekcja"><h2>Minuta mówienia</h2><p class="slowo" data-czas></p><div class="rzad"><button type="button" class="guzik" data-stoper>Włącz stoper</button></div></section>
    <section class="sekcja"><h2>Nagraj się</h2><p class="cichy">Nagranie zostaje na tym urządzeniu i znika, gdy opuścisz ten ekran.</p>${canRecord ? '<div class="rzad"><button type="button" class="guzik" data-nagraj>Nagraj odpowiedź</button></div>' : '<p>Ta przeglądarka nie pozwala nagrywać.</p>'}<div data-nagranie aria-live="polite"></div></section></div>
    <section class="sekcja"><h2>Gdy zabraknie słowa</h2><ul class="zwroty">${db.phrases.map(p => `<li>${en(p.en)} <span class="cichy">${esc(p.pl)}</span></li>`).join('')}</ul></section></div>`;
  const q = root.querySelector('[data-pytanie]'), show = () => { q.innerHTML = en(queue[at].en); };
  const timerButton = root.querySelector('[data-stoper]');
  const watch = stopwatch(root.querySelector('[data-czas]'), { seconds: 60, down: true, done() { timerButton.textContent = 'Koniec czasu. Jeszcze raz?'; } });
  show();
  on(root, 'click', '[data-mow]', () => speak(queue[at].en));
  on(root, 'click', '[data-inne]', () => { at = (at + 1) % queue.length; watch.reset(); timerButton.textContent = 'Włącz stoper'; show(); });
  on(root, 'click', '[data-stoper]', () => { const run = watch.running; watch.reset(); if (!run) watch.start(); timerButton.textContent = run ? 'Włącz stoper' : 'Zatrzymaj stoper'; });
  on(root, 'click', '[data-nagraj]', async b => {
    const out = root.querySelector('[data-nagranie]');
    if (recorder?.state === 'recording') { recorder.stop(); return; }
    if (asking) return;
    asking = true;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true }), parts = [];
      if (gone) { stream.getTracks().forEach(t => t.stop()); return; }
      recorder = new MediaRecorder(stream);
      recorder.ondataavailable = e => parts.push(e.data);
      recorder.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        if (gone) return;
        URL.revokeObjectURL(url); url = URL.createObjectURL(new Blob(parts, { type: recorder.mimeType }));
        out.innerHTML = `<audio controls src="${url}" style="width:100%"></audio>`; b.textContent = 'Nagraj jeszcze raz';
      };
      recorder.start(); b.textContent = 'Zatrzymaj nagranie'; out.textContent = 'Nagrywam…';
    } catch { out.textContent = 'Nie mam dostępu do mikrofonu. Możesz go włączyć w ustawieniach przeglądarki.'; }
    finally { asking = false; }
  });
  return () => { gone = true; watch.stop(); if (recorder?.state === 'recording') recorder.stop(); URL.revokeObjectURL(url); };
}
