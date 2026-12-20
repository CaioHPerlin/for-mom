# Um Leão por Dia

Joguinho 3D de aniversário feito pra minha mãe, a doutora Carmen Maria. Ela enfrenta seis leões lançando petições, com ajuda do Caio, do Duff, da Zoom, do Ozzy, da Pipe e do Guto, nosso anjinho.

Abra o `index.html` no navegador (funciona offline) ou acesse pelo GitHub Pages.

**Controles:** ESPAÇO ou clique quando o marcador passar no vermelho. A cada rodada um membro da família entra no time (Caio, Pipe, Duff, Zoom e Ozzy, nessa ordem) e ganha a próxima tecla de 1 a 5; na primeira vez aparece um cartão explicando o que ele faz.

Quando os corações acabam pela primeira vez, a tela fica cinza ("Você perdeu... ou será?") e o Gutão desce do céu e devolve 1 coração pra mãe, uma vez por tentativa. Se perder de novo, aparece o menu de falha e o jogo recomeça do primeiro leão, com o Gutão de plantão outra vez.

## Desenvolvimento

O código-fonte está em `src/` (`game.js` e `template.html`). Precisa de Node 18+.

```bash
npm install
npm run dev       # http://localhost:5173, recarrega sozinho a cada mudança em src/
npm run build     # gera dist/index.html e atualiza o index.html da raiz
npm run preview   # builda e serve o dist/ como vai pro deploy
```

O `index.html` da raiz é o arquivo final, autocontido (Three.js e jogo inline): abre com dois cliques, offline. Rode `npm run build` antes de commitar mudanças em `src/`.

## Deploy

Vercel, configurado em `vercel.json` (`npm run build` → `dist/`). Cada push na `main` atualiza produção e cada branch/PR ganha uma URL de preview.
