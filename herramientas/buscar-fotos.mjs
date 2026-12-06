// Ronda 3: fotos CC0 de StockSnap, Rawpixel y el directorio de fotos de WordPress (vía Openverse).
import { mkdir, writeFile } from 'node:fs/promises';

const BUSQUEDAS = {
  mascarilla: ['sheet mask', 'face mask skincare', 'facial mask', 'skincare routine', 'spa face'],
  crema: ['face cream', 'moisturizer', 'cream jar', 'skincare products'],
  serum: ['serum', 'dropper bottle', 'essential oil bottle'],
  limpiador: ['cosmetic tube', 'face wash', 'cleanser'],
  labios: ['lip balm', 'lipstick', 'lip gloss'],
  diadema: ['headband', 'hair bow', 'scrunchie'],
  ganchitos: ['hair clip', 'hair accessories', 'barrette'],
  maquillaje: ['makeup', 'cosmetics flat lay', 'eyeshadow'],
};
const UA = { 'User-Agent': 'Mozilla/5.0 (rinconcito-de-salo; busqueda de fotos)', Accept: 'application/json' };
const meta = { errores: [] };

async function openverse(q) {
  const r = await fetch(`https://api.openverse.org/v1/images/?q=${encodeURIComponent(q)}&source=stocksnap,rawpixel,wordpress&page_size=20`, { headers: UA });
  if (!r.ok) throw new Error(`openverse ${r.status}`);
  const j = await r.json();
  return j.results.map((p) => ({
    fuente: p.source, id: p.id, url: p.url, alt: p.title, autor: p.creator,
    pagina: p.foreign_landing_url, licencia: `${p.license} ${p.license_version ?? ''}`.trim(), licenciaUrl: p.license_url,
  }));
}

await mkdir('candidatas3', { recursive: true });
for (const [clave, consultas] of Object.entries(BUSQUEDAS)) {
  meta[clave] = [];
  const vistos = new Set();
  for (const q of consultas) {
    let lista = [];
    try { lista = await openverse(q); } catch (e) { meta.errores.push(`${clave} ${q} ${e}`); }
    for (const f of lista.slice(0, 8)) {
      if (vistos.has(f.id) || meta[clave].length >= 30) continue;
      vistos.add(f.id);
      try {
        const r = await fetch(f.url, { headers: { 'User-Agent': UA['User-Agent'] } });
        if (!r.ok) throw new Error(String(r.status));
        const archivo = `candidatas3/${clave}-${meta[clave].length}.jpg`;
        await writeFile(archivo, Buffer.from(await r.arrayBuffer()));
        meta[clave].push({ archivo, consulta: q, ...f });
      } catch (e) { meta.errores.push(`descarga ${clave} ${e}`); }
    }
  }
  console.log(clave, meta[clave].length);
}
await writeFile('candidatas3/fotos.json', JSON.stringify(meta, null, 2));
