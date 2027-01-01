import { ChangeDetectionStrategy, Component, signal, viewChild } from '@angular/core';

import { PakiAurora } from '../lib/components/aurora/paki-aurora';
import { PakiBlurText } from '../lib/components/blur-text/paki-blur-text';
import { PakiCountUp } from '../lib/components/count-up/paki-count-up';
import { PakiGradientText } from '../lib/components/gradient-text/paki-gradient-text';
import { PakiMagnet } from '../lib/components/magnet/paki-magnet';
import { PakiParticles } from '../lib/components/particles/paki-particles';
import { PakiReveal } from '../lib/components/reveal/paki-reveal';
import { PakiShinyText } from '../lib/components/shiny-text/paki-shiny-text';
import { PakiSplitText } from '../lib/components/split-text/paki-split-text';
import { PakiSpotlightCard } from '../lib/components/spotlight-card/paki-spotlight-card';
import { PakiStarBorder } from '../lib/components/star-border/paki-star-border';
import { PakiTiltedCard } from '../lib/components/tilted-card/paki-tilted-card';
import { SsrProbe } from './ssr-probe.component';

/** Página renderizada no servidor e hidratada nos testes. Cada item novo entra aqui. */
@Component({
  selector: 'paki-ssr-host',
  imports: [
    SsrProbe,
    PakiSplitText,
    PakiBlurText,
    PakiShinyText,
    PakiGradientText,
    PakiCountUp,
    PakiReveal,
    PakiMagnet,
    PakiSpotlightCard,
    PakiTiltedCard,
    PakiStarBorder,
    PakiAurora,
    PakiParticles,
  ],
  template: `
    <h1>Página de teste</h1>
    <paki-ssr-probe #server text="Conteúdo legível no servidor" />
    @if (showClient()) {
      <paki-ssr-probe #client text="Criado no navegador" />
    }
    <paki-split-text text="Título dividido no servidor" />
    <paki-blur-text text="Parágrafo desfocado no servidor" />
    <paki-shiny-text text="Brilho no servidor" />
    <paki-gradient-text text="Gradiente no servidor" />
    <paki-count-up [value]="1234.5" [decimals]="2" prefix="R$ " />
    <section pakiReveal>Bloco revelado no servidor</section>
    <button type="button" pakiReveal pakiMagnet>Botão magnético no servidor</button>
    <paki-spotlight-card><p>Card com luz no servidor</p></paki-spotlight-card>
    <paki-tilted-card><p>Card inclinado no servidor</p></paki-tilted-card>
    <button type="button" pakiStarBorder>Borda animada no servidor</button>
    <paki-aurora><p>Texto sobre a aurora no servidor</p></paki-aurora>
    <paki-particles><p>Texto sobre as partículas no servidor</p></paki-particles>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SsrHost {
  readonly server = viewChild.required<SsrProbe>('server');
  readonly client = viewChild<SsrProbe>('client');
  readonly showClient = signal(false);
}
