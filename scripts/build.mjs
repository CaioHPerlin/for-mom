// Gera dist/index.html (deploy) e atualiza o index.html da raiz (o arquivo que a mãe abre com dois cliques).
import { mkdirSync, writeFileSync } from 'node:fs';
import { bundle } from './bundle.mjs';

const html = bundle();
mkdirSync(new URL('../dist/', import.meta.url), { recursive: true });
writeFileSync(new URL('../dist/index.html', import.meta.url), html);
writeFileSync(new URL('../index.html', import.meta.url), html);
console.log(`dist/index.html e index.html gerados (${(html.length / 1024).toFixed(0)} KB)`);
