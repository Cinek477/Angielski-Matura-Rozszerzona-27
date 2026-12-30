// Wczytuje treści z data/. Uszkodzony plik nie zatrzymuje reszty strony.
export const db = { sections: [], cards: [], families: [], constructions: [], quizzes: [], texts: [], dictations: [], listening: [], srodki: [], speaking: [], phrases: [], writing: [], exams: [], words: [], dictionary: [], byId: new Map(), errors: [] };

const get = async path => {
  const r = await fetch(new URL('../data/' + path, import.meta.url));
  if (!r.ok) throw new Error(`${path}: ${r.status}`);
  return r.json();
};

export async function load() {
  const index = await get('index.json');
  await Promise.all(Object.entries(index).map(async ([kind, files]) => {
    const parts = await Promise.all(files.map(f => get(f).catch(e => { console.error('Nie wczytano treści', f, e); db.errors.push(f); return []; })));
    db[kind] = parts.flat();
  }));
  for (const kind of ['cards', 'families', 'constructions', 'quizzes', 'texts', 'dictations'])
    for (const x of db[kind]) db.byId.set(x.id, { kind, data: x });
}

export const section = id => db.sections.find(s => s.id === id);
export const inArea = area => db.sections.filter(s => s.area === area);
export const cardsOf = id => { const t = section(id)?.topic; return t ? db.cards.filter(c => c.topic === t) : []; };
// Dział gramatyki może mieć własny zestaw fiszek o innej nazwie (2.25: czasowniki nieregularne).
export const cardsTitle = s => s?.cardsTitle ?? s?.title ?? '';
export const extraSets = () => db.sections.filter(s => s.area !== 'slownictwo' && cardsOf(s.id).length);
export const constructionsOf = id => db.constructions.filter(c => c.section === id);
export const questionsOf = id => db.quizzes.filter(q => q.section === id);
