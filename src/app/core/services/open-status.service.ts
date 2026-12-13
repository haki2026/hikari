import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { OPENING_HOURS } from '../config/site.config';
import { openStatus } from '../utils/business-hours';

/** Live "open / closed" state of the hotline; re-evaluated every minute, no user action needed. */
@Injectable({ providedIn: 'root' })
export class OpenStatusService {
  private readonly now = signal(new Date());

  readonly status = computed(() => openStatus(this.now(), OPENING_HOURS));

  constructor() {
    const timer = setInterval(() => this.now.set(new Date()), 60_000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }
}
