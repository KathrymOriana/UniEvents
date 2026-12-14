// Descarga fotografías reales y gratuitas de Pexels a client/public/images.
// 1) Crea una clave gratis en https://www.pexels.com/api/  2) PowerShell: $env:PEXELS_API_KEY="tu_clave"; npm run images
// Puedes reemplazar cualquier archivo por tu propia foto usando el mismo nombre.
import { appendFile, mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const KEY = process.env.PEXELS_API_KEY;
const OUT = process.env.IMAGES_OUT ?? join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'images');

// [archivo, búsqueda, orientación, tamaño de Pexels]
const jobs = [
  ['photos/hero.jpg', 'woman concert purple stage lights', 'landscape', 'large2x'],
  ['photos/login-panel.jpg', 'university campus students sky', 'portrait', 'portrait'],
  ['photos/campus.jpg', 'university building campus', 'landscape', 'landscape'],
  ['events/congreso-software.jpg', 'software conference audience', 'landscape', 'landscape'],
  ['events/feria-empleo.jpg', 'job fair students', 'landscape', 'landscape'],
  ['events/festival-folclorico.jpg', 'folk dance festival', 'landscape', 'landscape'],
  ['events/voley.jpg', 'volleyball match', 'landscape', 'landscape'],
  ['events/taller-ia.jpg', 'workshop laptop classroom', 'landscape', 'landscape'],
  ['events/conferencia.jpg', 'lecture hall speaker', 'landscape', 'landscape'],
  ['events/voluntariado.jpg', 'volunteers planting trees', 'landscape', 'landscape'],
  ['events/hackathon.jpg', 'hackathon programmers', 'landscape', 'landscape'],
  ['events/cine-foro.jpg', 'cinema screening audience', 'landscape', 'landscape'],
  ['events/ajedrez.jpg', 'chess tournament', 'landscape', 'landscape'],
  ['events/salud-mental.jpg', 'students wellness meditation', 'landscape', 'landscape'],
  ['events/simposio.jpg', 'scientific research laboratory', 'landscape', 'landscape'],
  ['events/maraton.jpg', 'programming competition', 'landscape', 'landscape'],
];

if (!KEY) {
  console.log('Falta la clave de Pexels (gratis, se crea en 1 minuto).\n  1) https://www.pexels.com/api/\n  2) PowerShell:  $env:PEXELS_API_KEY="tu_clave"; npm run images\n');
  console.log('Si prefieres hacerlo a mano, guarda tus fotos con estos nombres dentro de client/public/images:');
  jobs.forEach(([file, query]) => console.log(`  ${file}   (búsqueda sugerida: "${query}")`));
  process.exit(1);
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function search(query, orientation) {
  const res = await fetch(`https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=1&orientation=${orientation}`, { headers: { Authorization: KEY } });
  if (res.status === 401) throw new Error('la clave de API no es válida');
  if (res.status === 429) throw new Error('límite de peticiones; espera unos minutos y vuelve a intentar');
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const { photos } = await res.json();
  if (!photos?.length) throw new Error('sin resultados');
  return photos[0];
}

await mkdir(join(OUT, 'photos'), { recursive: true });
await mkdir(join(OUT, 'events'), { recursive: true });
const credits = join(OUT, 'photos', 'CREDITS.md');
await writeFile(credits, '# Créditos de fotografías (Pexels, licencia gratuita)\n\n');

let ok = 0;
for (const [file, query, orientation, size] of jobs) {
  try {
    const photo = await search(query, orientation);
    const img = await fetch(photo.src[size] ?? photo.src.large);
    if (!img.ok) throw new Error(`imagen HTTP ${img.status}`);
    await writeFile(join(OUT, file), Buffer.from(await img.arrayBuffer()));
    await appendFile(credits, `- ${file}: foto de ${photo.photographer} — ${photo.url}\n`);
    ok += 1; console.log('✔', file);
  } catch (err) { console.log('✘', file, '-', err.message); }
  await wait(400);
}
console.log(`\n${ok}/${jobs.length} imágenes descargadas. Los créditos están en public/images/photos/CREDITS.md`);
