// Monta o HTML autocontido: src/template.html + three.min.js + src/game.js, tudo inline.
// Usado pelo build (dist/index.html) e pelo dev server (vite.config.js).
import { readFileSync } from 'node:fs';
const root = new URL('..', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');

export function bundle() {
  const template = read('src/template.html');
  const three = read('node_modules/three/build/three.min.js');
  const game = read('src/game.js');
  for (const [name, code] of [['three', three], ['game', game]]) {
    if (code.includes('</script')) throw new Error(`${name} contém "</script" e quebraria o HTML inline`);
  }
  // função como replacement evita que "$&" e afins dentro do código sejam interpretados
  return template.replace('/*THREE*/', () => three).replace('/*GAME*/', () => game);
}
