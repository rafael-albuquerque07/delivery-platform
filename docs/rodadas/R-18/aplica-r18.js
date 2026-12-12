// R-18 v4 — roda da raiz do repositório: node r18/aplica-r18.js DD/MM/AAAA
// Cada trecho antigo tem de ocorrer exatamente uma vez; se um falhar, nada é escrito.
const fs = require('fs');
const data = process.argv[2];
if (!/^\d{2}\/\d{2}\/\d{4}$/.test(data || '')) throw new Error('passe a data do `date +%d/%m/%Y`');
const dir = 'docs/architecture/decisions';
const adr = fs.readdirSync(dir).filter((f) => f.startsWith('ADR-016-')).map((f) => dir + '/' + f);
if (adr.length !== 1) throw new Error('ADR-016: ' + adr.length);

const emenda =
  '\n## Emenda de ' + data + ', R-18 — a 15.B sem mapa, e o pedido só nasce com o servidor\n\n' +
  '**O mapa sai da lista da 15.B.** A Decisão acima põe *"mapa"* na PWA completa, e o\n' +
  '`frontend/README.md` nomeava *MapLibre/Leaflet*. O mapa deste produto é do **marco 11**,\n' +
  'condicionado pelo §7 do PRD — *"entra apenas se houver operação que justifique"* —; a P5 proíbe o\n' +
  'mapa — raio, arrastar o pino, pedir permissão de localização, acompanhar o entregador em tempo\n' +
  'real (`docs/front/premissas-do-front.md` §1) —; e o\n' +
  '`CLAUDE.md` proíbe guardar coordenada. Nada disso é da 15.B.\n\n' +
  '**O offline guarda a tela, não o pedido.** O service worker e a fila local da 15.B guardam o shell\n' +
  'e o que a pessoa digitou. **O pedido só nasce com o servidor respondendo:** o preço vem da cotação\n' +
  'do `catalog` (ADR-018, ADR-088) e as condições vêm do `merchant` (ADR-087), no instante e sem\n' +
  'cache (ADR-034), e um pedido montado sem rede congelaria valor velho. **Nenhuma resposta que o\n' +
  'pedido congela — cotação, condições do pedido — passa pelo cache do service worker.**\n\n' +
  '**Gatilho escrito:** a primeira rodada da 15.B. Aí ela reconfere a pilha da lista contra o\n' +
  '`premissas-do-front.md` e esta emenda antes de instalar qualquer dependência.\n\n' +
  'O corpo fica como está.\n';

const trocas = {
  [adr[0]]: [
    ['30/09/2026**: o TanStack Query sai da pilha do 15.A\n',
     '30/09/2026**: o TanStack Query sai da pilha do 15.A · **emendada em ' + data + '**: a 15.B sem\nmapa, e o pedido só nasce com o servidor (R-18)\n'],
  ],
  'frontend/README.md': [
    ['segura do SW e push. Somam-se React Hook Form, Zod, MapLibre/Leaflet, Playwright\ne axe-core.\n',
     'segura do SW e push. Somam-se React Hook Form, Zod, Playwright e axe-core. **Sem mapa:** ele é\n' +
     'do marco 11, condicionado pelo §7 do PRD. **O offline guarda a tela e o que a pessoa\n' +
     'digitou; o pedido só nasce com o servidor respondendo** (ADR-016, emenda de ' + data + ').\n'],
  ],
  [dir + '/README.md']: [
    ['· **emendada** (30/09/2026: o TanStack Query sai do 15.A) |',
     '· **emendada** (30/09/2026: o TanStack Query sai do 15.A) · **emendada** (' + data + ': a 15.B sem mapa, e o pedido só nasce com o servidor) |'],
  ],
};

const saida = {};
for (const [f, lista] of Object.entries(trocas)) {
  let s = fs.readFileSync(f, 'utf8');
  if (s.includes('\r\n')) throw new Error(f + ': CRLF');
  for (const [a, b] of lista) {
    const n = s.split(a).length - 1;
    if (n !== 1) throw new Error(`${f}: "${a.slice(0, 60)}" ocorre ${n} vez(es)`);
    s = s.replace(a, () => b);
  }
  if (f === adr[0]) s = s.replace(/\n*$/, '\n') + emenda;
  saida[f] = s;
}
for (const [f, s] of Object.entries(saida)) fs.writeFileSync(f, s);
console.log('ok:', Object.keys(saida).length, 'arquivos, 3 trocas e 1 emenda');
