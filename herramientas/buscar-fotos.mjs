// Busca fotos con licencia libre (Unsplash; si falla, Openverse) y guarda candidatas.
import { mkdir, writeFile } from 'node:fs/promises';

const BUSQUEDAS = {
  'mascarilla-rosas': 'pink sheet mask',
  'mascarilla-te-verde': 'green sheet mask skincare',
  'mascarilla-lavanda': 'purple sheet mask',
  'kit-mascarillas': 'sheet masks',
  'crema-hidratante': 'face cream jar',
  'serum-facial': 'serum dropper bottle',
  'gel-limpiador': 'facial cleanser tube',
  'balsamo-labial': 'lip balm',
  'brillo-labial': 'lip gloss',
  'paleta-sombras': 'eyeshadow palette',
  'rubor': 'blush compact makeup',
  'set-brochas': 'makeup brushes',
  'diadema-spa': 'skincare headband',
  'ganchitos': 'hair clips',
};
const UA = { 'User-Agent': 'Mozilla/5.0 (rinconcito-de-salo; busqueda de fotos)', Accept: 'application/json' };
const POR_BUSQUEDA = 8;
const meta = {};

async function unsplash(q) {
  const r = await fetch(`https://unsplash.com/napi/search/photos?query=${encodeURIComponent(q)}&per_page=30`, { headers: UA });
  if (!r.ok) throw new Error(`unsplash ${r.status}`);
  const j = await r.json();
  return j.results
    .filter((p) => !p.premium && !p.plus && p.urls?.raw?.startsWith('https://images.unsplash.com/'))
    .slice(0, POR_BUSQUEDA)
    .map((p) => ({
      fuente: 'unsplash',
      id: p.id,
      url: `${p.urls.raw}&w=900&h=900&fit=crop&crop=entropy&fm=jpg&q=80`,
      alt: p.alt_description ?? p.description ?? '',
      autor: p.user?.name,
      pagina: p.links?.html,
      licencia: 'Unsplash License',
    }));
}

async function openverse(q) {
  const r = await fetch(`https://api.openverse.org/v1/images/?q=${encodeURIComponent(q)}&license_type=commercial,modification&page_size=20`, { headers: UA });
  if (!r.ok) throw new Error(`openverse ${r.status}`);
  const j = await r.json();
  return j.results.slice(0, POR_BUSQUEDA).map((p) => ({
    fuente: 'openverse',
    id: p.id,
    url: p.url,
    alt: p.title,
    autor: p.creator,
    pagina: p.foreign_landing_url,
    licencia: `${p.license} ${p.license_version}`,
  }));
}

await mkdir('candidatas', { recursive: true });
for (const [clave, q] of Object.entries(BUSQUEDAS)) {
  let lista = [];
  try { lista = await unsplash(q); } catch (e) { console.log(clave, String(e)); }
  if (lista.length === 0) { try { lista = await openverse(q); } catch (e) { console.log(clave, String(e)); } }
  meta[clave] = [];
  for (const [i, f] of lista.entries()) {
    try {
      const r = await fetch(f.url, { headers: { 'User-Agent': UA['User-Agent'] } });
      if (!r.ok) throw new Error(String(r.status));
      const archivo = `candidatas/${clave}-${i}.jpg`;
      await writeFile(archivo, Buffer.from(await r.arrayBuffer()));
      meta[clave].push({ archivo, ...f });
    } catch (e) { console.log('descarga', clave, i, String(e)); }
  }
  console.log(clave, meta[clave].length, meta[clave][0]?.fuente);
}
await writeFile('candidatas/fotos.json', JSON.stringify(meta, null, 2));
