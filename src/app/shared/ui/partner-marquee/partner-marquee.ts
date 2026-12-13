import { ChangeDetectionStrategy, Component } from '@angular/core';

interface Partner {
  name: string;
  /** Path relative to <base href>. */
  logo: string;
}

/** Partner logos, trimmed to their artwork and stored under `public/images/partners/`. */
const PARTNERS: readonly Partner[] = [
  { name: 'Inochi', logo: 'images/partners/inochi.png' },
  { name: 'Masuto', logo: 'images/partners/masuto.png' },
  { name: 'LocknLock', logo: 'images/partners/locknlock.png' },
  { name: 'TAL Group', logo: 'images/partners/tal-group.png' },
  { name: 'BIDV', logo: 'images/partners/bidv.png' },
  { name: 'Cotana', logo: 'images/partners/cotana.png' },
  { name: 'Agribank', logo: 'images/partners/agribank.png' },
  { name: 'Alpha ECC', logo: 'images/partners/alpha-ecc.png' },
];

/**
 * A row of partner logos that slides sideways on its own and pauses on hover or focus. The list is
 * rendered twice so the loop is seamless; the copy is hidden from assistive technology. With
 * "reduce motion" on, the animation is off and the row can be scrolled by hand instead.
 */
@Component({
  selector: 'app-partner-marquee',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  styles: `
    .viewport {
      overflow: hidden;
      -webkit-mask-image: linear-gradient(to right, transparent, #000 8%, #000 92%, transparent);
      mask-image: linear-gradient(to right, transparent, #000 8%, #000 92%, transparent);
    }
    .track {
      display: flex;
      width: max-content;
      animation: partner-slide 40s linear infinite;
    }
    .viewport:hover .track,
    .viewport:focus-within .track {
      animation-play-state: paused;
    }
    @keyframes partner-slide {
      to {
        transform: translateX(-50%);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .viewport {
        overflow-x: auto;
      }
      .track {
        animation: none;
      }
    }
  `,
  template: `
    <div class="viewport" role="group" aria-label="Logo các đơn vị đồng hành và hợp tác">
      <div class="track">
        @for (copy of copies; track copy) {
          <ul
            class="flex shrink-0 items-center gap-x-12 pr-12 md:gap-x-20 md:pr-20"
            [attr.aria-hidden]="copy === 1 ? 'true' : null"
          >
            @for (partner of partners; track partner.name) {
              <li class="flex h-16 w-44 shrink-0 items-center justify-center md:h-20 md:w-56">
                <img
                  [src]="partner.logo"
                  [alt]="copy === 0 ? partner.name : ''"
                  loading="lazy"
                  class="max-h-12 w-auto max-w-full object-contain md:max-h-14"
                />
              </li>
            }
          </ul>
        }
      </div>
    </div>
  `,
})
export class PartnerMarquee {
  protected readonly partners = PARTNERS;
  protected readonly copies = [0, 1];
}
