// Ronda 2: busca fotos con licencia libre (Unsplash, Openverse, Wikimedia Commons) y guarda candidatas.
import { mkdir, writeFile } from 'node:fs/promises';

const BUSQUEDAS = {
  mascarillas: ['sheet mask', 'face sheet mask', 'korean sheet mask', 'facial mask sachet'],
  crema: ['moisturizer jar', 'face cream jar', 'cosmetic cream jar'],
  limpiador: ['face wash tube', 'cosmetic tube', 'facial cleanser'],
  brillo: ['lip gloss tube', 'lipgloss'],
  diadema: ['bow headband', 'spa headband', 'hair band bow'],
  rubor: ['blush makeup', 'powder blush'],
};
const UA = { 'User-Agent': 'Mozilla/5.0 (rinconcito-de-salo; busqueda de fotos)', Accept: 'application/json' };
const meta = { errores: [] };

async function unsplash(q) {
  const r = await fetch(`https://unsplash.com/napi/search/photos?query=${encodeURIComponent(q)}&per_page=20`, {
    headers: { ...UA, Referer: 'https://unsplash.com/', 'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36' },
  });
  if (!r.ok) throw new Error(`unsplash ${r.status}`);
  const j = await r.json();
  return j.results.filter((p) => !p.premium && !p.plus && p.urls?.raw?.startsWith('https://images.unsplash.com/')).slice(0, 6).map((p) => ({
    fuente: 'unsplash', id: p.id, url: `${p.urls.raw}&w=900&h=900&fit=crop&fm=jpg&q=80`, alt: p.alt_description ?? '',
    autor: p.user?.name, pagina: p.links?.html, licencia: 'Unsplash License',
  }));
}

async function openverse(q) {
  const r = await fetch(`https://api.openverse.org/v1/images/?q=${encodeURIComponent(q)}&license_type=commercial,modification&category=photograph&page_size=12`, { headers: UA });
  if (!r.ok) throw new Error(`openverse ${r.status}`);
  const j = await r.json();
  return j.results.map((p) => ({
    fuente: `openverse/${p.source}`, id: p.id, url: p.url, alt: p.title, autor: p.creator,
    pagina: p.foreign_landing_url, licencia: `${p.license} ${p.license_version ?? ''}`.trim(), licenciaUrl: p.license_url,
  }));
}

async function commons(q) {
  const api = `https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=10&gsrsearch=${encodeURIComponent(q + ' filetype:bitmap')}&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=900`;
  const r = await fetch(api, { headers: UA });
  if (!r.ok) throw new Error(`commons ${r.status}`);
  const j = await r.json();
  return Object.values(j.query?.pages ?? {}).map((p) => {
    const ii = p.imageinfo?.[0] ?? {};
    const m = ii.extmetadata ?? {};
    return {
      fuente: 'commons', id: p.pageid, url: ii.thumburl ?? ii.url, alt: p.title,
      autor: (m.Artist?.value ?? '').replace(/<[^>]+>/g, '').trim(), pagina: ii.descriptionurl,
      licencia: m.LicenseShortName?.value ?? '?', licenciaUrl: m.LicenseUrl?.value,
    };
  }).filter((f) => f.url && /cc0|public domain|cc by(-sa)? [234]/i.test(f.licencia) && !/nc|nd/i.test(f.licencia));
}

await mkdir('candidatas2', { recursive: true });
for (const [clave, consultas] of Object.entries(BUSQUEDAS)) {
  meta[clave] = [];
  const vistos = new Set();
  for (const q of consultas) {
    for (const fuente of [unsplash, openverse, commons]) {
      let lista = [];
      try { lista = await fuente(q); } catch (e) { meta.errores.push(`${clave} ${q} ${e}`); }
      for (const f of lista.slice(0, 6)) {
        if (vistos.has(f.url) || meta[clave].length >= 30) continue;
        vistos.add(f.url);
        try {
          const r = await fetch(f.url, { headers: { 'User-Agent': UA['User-Agent'] } });
          if (!r.ok) throw new Error(String(r.status));
          const archivo = `candidatas2/${clave}-${meta[clave].length}.jpg`;
          await writeFile(archivo, Buffer.from(await r.arrayBuffer()));
          meta[clave].push({ archivo, consulta: q, ...f });
        } catch (e) { meta.errores.push(`descarga ${clave} ${e}`); }
      }
    }
  }
  console.log(clave, meta[clave].length);
}
await writeFile('candidatas2/fotos.json', JSON.stringify(meta, null, 2));
