import { store } from '../store.js';
import { esc, on, back, choice, today, toast, plural } from '../ui.js';
import { speak } from '../speech.js';

export default function (root, { rerender }) {
  const s = store.state.settings;
  root.innerHTML = `<div class="ekran">${back('#/', 'Start')}<h1>Ustawienia</h1><div class="dwie"><form class="formularz">
      <fieldset class="grupa"><legend>Motyw</legend><div class="wybory">${choice('theme', [['auto', 'Jak w urządzeniu'], ['light', 'Jasny'], ['dark', 'Ciemny']], s.theme)}</div></fieldset>
      <fieldset class="grupa"><legend>Wielkość tekstu</legend><div class="wybory">${choice('textSize', [['normal', 'Zwykła'], ['duzy', 'Duża'], ['najwiekszy', 'Największa']], s.textSize)}</div></fieldset>
      <fieldset class="grupa"><legend>Wymowa</legend><div class="wybory">${choice('voice', [['en-GB', 'Brytyjska'], ['en-US', 'Amerykańska']], s.voice)}</div></fieldset>
      <fieldset class="grupa"><legend>Ile powtórek dziennie?</legend><div class="wybory">${choice('dailyLimit', [[10, '10'], [20, '20'], [30, '30'], [50, '50'], [100, '100']], s.dailyLimit)}</div></fieldset>
      <label class="haczyk"><input type="checkbox" name="countdown" ${s.countdown ? 'checked' : ''}>Pokazuj dni do matury</label></form>
    <section class="sekcja"><h2>Kopia postępów</h2><p>Postępy są tylko w tej przeglądarce. Zapisz kopię, żeby ich nie stracić albo przenieść je na inne urządzenie.</p>
      <div class="rzad"><button type="button" class="guzik glowny" data-eksport>Pobierz kopię</button><label class="guzik" style="position:relative">Wczytaj kopię<input type="file" accept=".json,application/json" style="position:absolute;inset:0;opacity:0;width:100%;cursor:pointer"></label></div><div data-import aria-live="polite"></div>
      ${store.previous ? '<div><button type="button" class="guzik maly" data-poprzednie>Przywróć poprzednie postępy</button></div>' : ''}
      ${store.state.reports.length ? `<p class="cichy">W kopii są też zgłoszenia zadań: ${store.state.reports.length}.</p>` : ''}
      <h2>Zacznij od nowa</h2><p>${store.started ? 'Wyzeruje powtórki, wyniki i drzewko. Ustawienia zostaną.' : 'Nie ma jeszcze postępów do wyzerowania.'}</p>
      <div><button type="button" class="guzik" data-od-nowa ${store.started ? '' : 'disabled'}>Zacznij od nowa</button></div><div data-nowy-start aria-live="polite"></div></section></div></div>`;
  root.querySelector('form').addEventListener('change', e => {
    const { name, value, checked } = e.target;
    store.update(st => { st.settings[name] = name === 'countdown' ? checked : name === 'dailyLimit' ? +value : value; });
    dispatchEvent(new CustomEvent('wyglad'));
    if (name === 'voice') speak('This is how I sound.');
  });
  on(root, 'click', '[data-eksport]', () => {
    const url = URL.createObjectURL(new Blob([store.export()], { type: 'application/json' })), a = document.createElement('a');
    a.href = url; a.download = `angielski-postepy-${today()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 5000);
  });
  const box = root.querySelector('[data-import]');
  const offer = text => {
    let next;
    try { next = store.check(text); } catch (e) { box.innerHTML = `<div class="wynik nie">${esc(e.message)}</div>`; return; }
    box.innerHTML = `<div class="plansza"><p>W kopii: karty w powtórkach ${Object.keys(next.reviews).length}, własne słówka ${next.ownCards.length}, błędy ${next.mistakes.length}, ${plural(next.drafts.length, 'szkic', 'szkice', 'szkiców')}. Zastąpi ona obecne postępy.</p><div class="rzad"><button type="button" class="guzik glowny" data-tak>Zastąp postępy</button><button type="button" class="guzik" data-nie>Anuluj</button></div></div>`;
    box.querySelector('[data-nie]').onclick = () => { box.innerHTML = ''; };
    box.querySelector('[data-tak]').onclick = () => { try { store.replace(next); dispatchEvent(new CustomEvent('wyglad')); rerender(); toast('Postępy wczytane.'); } catch (e) { box.innerHTML = `<div class="wynik nie">${esc(e.message)}</div>`; } };
    box.querySelector('[data-tak]').focus();
  };
  root.querySelector('[type=file]').addEventListener('change', async e => { const f = e.target.files[0]; e.target.value = ''; if (f) offer(await f.text()); });
  on(root, 'click', '[data-od-nowa]', b => {
    const st = store.state, own = st.ownCards.length + st.mistakes.length + st.drafts.length + Object.values(st.sections).filter(x => x.note || x.pinned).length;
    const place = root.querySelector('[data-nowy-start]'), close = () => { place.innerHTML = ''; b.focus(); };
    place.innerHTML = `<div class="plansza"><p><strong>Na pewno wyzerować postępy?</strong> Drzewko znów będzie kiełkiem, a wszystkie działy będą nowe.</p>
      ${own ? '<label class="haczyk"><input type="checkbox" checked>Zostaw moje słówka, zapisane błędy, szkice, notatki i przypięte działy</label>' : ''}
      <div class="rzad"><button type="button" class="guzik glowny" data-tak>Tak, wyzeruj</button><button type="button" class="guzik" data-nie>Anuluj</button></div></div>`;
    place.querySelector('[data-nie]').onclick = close;
    place.querySelector('[data-tak]').onclick = () => {
      try { store.restart(place.querySelector('input')?.checked ?? false, today()); } catch (e) { place.innerHTML = `<div class="wynik nie">${esc(e.message)}</div>`; return; }
      const old = store.previous;
      rerender();
      toast('Postępy wyzerowane.', { label: 'Cofnij', run() { try { store.replace(store.check(old)); rerender(); toast('Postępy wróciły.'); } catch (e) { toast(e.message); } } });
    };
    place.querySelector('[data-nie]').focus();
  });
  on(root, 'click', '[data-poprzednie]', () => offer(store.previous));
}
