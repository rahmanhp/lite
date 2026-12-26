import { booleanAttribute, Component, computed, input } from "@angular/core";
import { DAY, NIGHT } from "./shared";

@Component({
  selector: "app-valley",
  host: { class: "contents" },
  template: `
    <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" role="img" [attr.aria-label]="label()">
      <defs>
        <linearGradient [attr.id]="id()" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" [attr.stop-color]="c().sky[0]"></stop>
          <stop offset="1" [attr.stop-color]="c().sky[1]"></stop>
        </linearGradient>
      </defs>
      <rect width="640" height="360" [attr.fill]="'url(#' + id() + ')'"></rect>
      <circle cx="450" cy="95" r="34" [attr.fill]="c().sun"></circle>
      @if (night()) {
        @for (x of [60, 130, 210, 290, 350, 540, 600]; track x; let i = $index) {
          <circle [attr.cx]="x" [attr.cy]="30 + ((i * 37) % 90)" [attr.r]="1.5 + (i % 2)" fill="#fff"></circle>
        }
      }
      <path d="M0 220 120 120l90 80 110-110 130 130 90-60 100 80v140H0Z" [attr.fill]="c().far"></path>
      <path d="M0 270c120-60 220-40 320 0s220 20 320-30v120H0Z" [attr.fill]="c().near"></path>
      <path d="M0 320c160-40 300-10 640 0v40H0Z" [attr.fill]="c().front"></path>
      <path d="M150 285v-34l24-18 24 18v34Z" [attr.fill]="night() ? '#0d1528' : '#fff'"></path>
      <rect x="168" y="258" width="12" height="14" [attr.fill]="night() ? '#ffd166' : '#5b7fa8'"></rect>
    </svg>
  `,
})
export class Valley {
  readonly night = input(false, { transform: booleanAttribute });
  readonly label = input.required<string>();
  protected readonly c = computed(() => (this.night() ? NIGHT : DAY));
  protected readonly id = computed(() => (this.night() ? "valley-night" : "valley-day"));
}
