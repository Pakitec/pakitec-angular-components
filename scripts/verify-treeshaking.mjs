/**
 * Prova o tree-shaking da biblioteca (`npm run verify:treeshaking`).
 *
 * Compila, em uma pasta temporária, uma aplicação mínima que importa só o `PakiCard` do `dist`.
 * Falha com código 1 quando o pacote gerado contém um item de animação ou uma dependência
 * pesada, ou quando não contém o `paki-card`. Requer `npm run build` antes. Remove a pasta
 * temporária ao terminar.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = join(root, 'dist/pakitec-angular-components');
const bundleName = 'fesm2022/pakitec-angular-components.mjs';

// Classe e seletor (elemento ou atributo) de cada item de animação.
const ITEMS = [
  ['PakiSplitText', 'paki-split-text'],
  ['PakiBlurText', 'paki-blur-text'],
  ['PakiShinyText', 'paki-shiny-text'],
  ['PakiGradientText', 'paki-gradient-text'],
  ['PakiCountUp', 'paki-count-up'],
  ['PakiReveal', 'pakiReveal'],
  ['PakiSpotlightCard', 'paki-spotlight-card'],
  ['PakiMagnet', 'pakiMagnet'],
  ['PakiTiltedCard', 'paki-tilted-card'],
  ['PakiStarBorder', 'pakiStarBorder'],
  ['PakiAurora', 'paki-aurora'],
  ['PakiParticles', 'paki-particles'],
];
const MARKERS = ITEMS.flat();
const HEAVY = /node_modules\/(three|ogl|gsap|@gsap|motion|framer-motion|react|react-dom)\//;

const APP = `import { Component } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { PakiCard } from 'pakitec-angular-components';

@Component({
  selector: 'app-root',
  imports: [PakiCard],
  template: '<paki-card>Conteúdo</paki-card>',
})
class App {}

bootstrapApplication(App);
`;

const WORKSPACE = {
  version: 1,
  cli: { analytics: false },
  projects: {
    app: {
      projectType: 'application',
      root: '',
      architect: {
        build: {
          builder: '@angular/build:application',
          options: {
            browser: 'main.ts',
            index: false,
            tsConfig: 'tsconfig.json',
            outputPath: 'out',
            statsJson: true,
          },
        },
      },
    },
  },
};

const TSCONFIG = {
  compilerOptions: {
    target: 'ES2022',
    module: 'preserve',
    strict: true,
    skipLibCheck: true,
    types: [],
    paths: { 'pakitec-angular-components': ['../dist/pakitec-angular-components'] },
  },
  files: ['main.ts'],
};

/** Compila a aplicação mínima e retorna a lista de problemas encontrados. */
function verify(app) {
  writeFileSync(join(app, 'main.ts'), APP);
  writeFileSync(join(app, 'angular.json'), JSON.stringify(WORKSPACE));
  writeFileSync(join(app, 'tsconfig.json'), JSON.stringify(TSCONFIG));

  const require = createRequire(import.meta.url);
  const cli = join(dirname(require.resolve('@angular/cli/package.json')), 'bin/ng.js');
  // Sem renomear identificadores, o pacote otimizado ainda mostra os nomes das classes.
  const env = { ...process.env, NG_BUILD_MANGLE: '0', NG_CLI_ANALYTICS: 'false' };
  delete env.NG_BUILD_DEBUG_OPTIMIZE;
  const build = spawnSync(process.execPath, [cli, 'build'], { cwd: app, env, stdio: 'inherit' });
  if (build.status !== 0) return ['A compilação da aplicação mínima falhou.'];

  const output = join(app, 'out/browser');
  const code = readdirSync(output)
    .filter((file) => file.endsWith('.js'))
    .map((file) => readFileSync(join(output, file), 'utf8'))
    .join('\n');
  const inputs = Object.keys(JSON.parse(readFileSync(join(app, 'out/stats.json'), 'utf8')).inputs);

  const problems = [];
  if (!inputs.some((input) => input.endsWith(`dist/pakitec-angular-components/${bundleName}`))) {
    problems.push('A aplicação mínima não importou a biblioteca a partir do dist.');
  }
  // Controles: sem eles, um pacote vazio ou com nomes renomeados passaria.
  for (const control of ['paki-card', 'PakiCard']) {
    if (!code.includes(control)) problems.push(`Controle ausente no pacote: ${control}.`);
  }
  for (const marker of MARKERS) {
    if (code.includes(marker)) problems.push(`Item de animação no pacote: ${marker}.`);
  }
  for (const input of inputs.filter((file) => HEAVY.test(file))) {
    problems.push(`Dependência pesada no pacote: ${input}.`);
  }
  return problems;
}

/** Valida o `dist`, executa a verificação e apaga a pasta temporária. */
function main() {
  const bundle = join(dist, bundleName);
  if (!existsSync(bundle)) return ['Biblioteca não compilada. Execute `npm run build` antes.'];

  // Um nome que mudou na biblioteca deixaria a busca sempre verde.
  const library = readFileSync(bundle, 'utf8');
  const unknown = MARKERS.filter((marker) => !library.includes(marker));
  if (unknown.length > 0) return [`Marcadores ausentes no dist: ${unknown.join(', ')}.`];

  // A pasta fica dentro do repositório para resolver o Angular no node_modules.
  const app = mkdtempSync(join(root, 'tmp-treeshaking-'));
  try {
    return verify(app);
  } finally {
    rmSync(app, { recursive: true, force: true });
  }
}

const problems = main();
if (problems.length > 0) {
  console.error(['verify:treeshaking FALHOU', ...problems.map((item) => `- ${item}`)].join('\n'));
  process.exitCode = 1;
} else {
  console.log('verify:treeshaking OK: só o PakiCard no pacote, sem animações e sem peso extra.');
}
