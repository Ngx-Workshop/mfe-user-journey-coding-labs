import { ChangeDetectionStrategy, Component } from '@angular/core';
import { artwork } from '../../utils/lab-art';

// Figma studio compositions 46:2037 and 46:2038. Insets include stroke bounds.
function layers(rows: string[][]) {
  return rows.map(([name, inset, rotate]) => ({
    name,
    inset,
    rotate,
    image: artwork(name),
    dark: ['memphis-accents', 'portable-computer'].includes(name) ? artwork(name + '-dark') : null,
    mask: name === 'group1' ? artwork('group') : null,
  }));
}
@Component({
  selector: 'ngx-lab-hero-art',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (studio of studios; track studio.name) {
      <div [class]="studio.name">
        @for (layer of studio.art; track layer.name) {
          <span
            [style.inset]="layer.inset"
            [style.rotate]="layer.rotate"
            [style.--layer]="layer.image"
            [style.--dark-layer]="layer.dark"
            [style.mask-image]="layer.mask"
          ></span>
        }
      </div>
    }
  `,
  styles: [
    `
      :host {
        display: block;
        aspect-ratio: 376/209.093;
        overflow: hidden;
      }
      span {
        position: absolute;
        background: var(--layer) center / 100% 100% no-repeat;
        mask-size: 93.8% 82.8%;
        mask-position: 25% 30%;
        mask-repeat: no-repeat;
      }
      .lab-art__rewind,
      :host-context([data-ngx-theme^='rewind-']) .lab-art__academy {
        display: none;
      }
      :host-context([data-ngx-theme^='rewind-']) .lab-art__rewind {
        display: block;
      }
      :host-context([data-ngx-theme='rewind-dark']) span {
        background-image: var(--dark-layer, var(--layer));
      }
    `,
  ],
})
export class LabHeroArtComponent {
  readonly studios = [
    {
      name: 'lab-art__academy',
      art: layers([
        ['flight-trail', '22.8103% 8.4766% 49.511% 75.1266%', '0deg'],
        ['display-frame', '11.9091% 22.7456% 23.7891% 19.2556%', '0deg'],
        ['screen-code', '28.5025% 40.4883% 38.7022% 34.2025%', '0deg'],
        ['laptop-base', '61.9504% 16.8849% 5.7004% 16.6449%', '0deg'],
        ['pencil', '20.43% 73.7971% 34.32% 11.7671%', '0deg'],
        ['paper-plane', '8.441% 5.6672% 72.921% 79.5772%', '0deg'],
        ['accent-spark', '33.332% 19.51% 43.42% 11.098%', '0deg'],
      ]),
    },
    {
      name: 'lab-art__rewind',
      art: layers([
        ['memphis-accents', '5.7014% 4.5121% 5.2628% 3.5421%', '0deg'],
        ['graphic-binder', '25.9054% 67.9763% 26.7254% 12.3845%', '-15deg'],
        ['vector', '13.5919% 25.3615% 36.4019% 69.5115%', '0deg'],
        ['vector1', '14.47% 12.93% 64.47% 72.44%', '0deg'],
        ['group1', '13.16% 12.2% 61.4% 72.2%', '0deg'],
        ['vector2', '13.9224% 12.6257% 63.9224% 72.1357%', '0deg'],
        ['vector3', '10.5213% 24.385% 85.0913% 73.165%', '0deg'],
        ['portable-computer', '8.99% 27.0459% 24.34% 28.8859%', '0deg'],
        ['keyboard', '70.3924% 26.1122% 6.8024% 24.7522%', '0deg'],
        ['floppy-disk', '65.4866% 74.5444% 10.8266% 12.5344%', '-12deg'],
      ]),
    },
  ];
}
