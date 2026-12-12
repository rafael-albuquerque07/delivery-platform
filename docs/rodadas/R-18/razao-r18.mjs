import fs from 'node:fs';
const D = process.argv[2];
const R = 'docs/dividas.md';
let d = fs.readFileSync(R, 'utf8');
const gat = '*"**Gatilho escrito:** a primeira rodada da 15.B. Aí ela reconfere a pilha da lista contra o `premissas-do-front.md` e esta emenda antes de instalar qualquer dependência."*';
const linha = `| 138 | ADR-016, emenda de ${D} | ${gat} | o front não tem manifest nem service worker. **Reverifica com:** \`find frontend -name "manifest*.json" -not -path "*/node_modules/*" -not -path "*/.tsbuild/*"\` e \`grep -rln "serviceWorker" frontend/src\` — medido em ${D}, na R-18: os dois vazios; \`find frontend -maxdepth 1 -name "vite.config.*"\` acha um | a pilha da 15.B reconferida contra as premissas do front |`;
if ((linha.match(/\|/g) || []).length !== 6) throw new Error('pipe na célula');
const troca = (de, para) => {
  const n = d.split(de).length - 1;
  if (n !== 1) throw new Error(`ocorrências ${n}: ${de.slice(0, 60)}`);
  d = d.replace(de, para);
};
const ult = d.split('\n').find(l => l.startsWith('| 137 | '));
troca(ult + '\n', ult + '\n' + linha + '\n');
troca('e na R-17, sobre `4819195` mais a proposta do que falta para operar como SaaS',
      'e na R-17, sobre `4819195` mais a proposta do que falta para operar como SaaS, e na R-18, sobre `b77b5e5` mais a emenda de ' + D + ' à ADR-016');
troca('A conta, em 23/11/2026, na R-17:', 'A conta, em ' + D + ', na R-18:');
troca('| o recorte estreito devolve | **113** |', '| o recorte estreito devolve | **114** |');
troca('| **= linhas da tabela vindas do recorte estreito** | **58** |', '| **= linhas da tabela vindas do recorte estreito** | **59** |');
troca('| **= linhas da tabela que contam** | **134** |', '| **= linhas da tabela que contam** | **135** |');
troca('**A tabela tem 137 linhas numeradas:** as 134 que contam', '**A tabela tem 138 linhas numeradas:** as 135 que contam');
fs.writeFileSync(R, d);
console.log('ok');
