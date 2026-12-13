import { Pipe, PipeTransform } from '@angular/core';

/** Formats a number as Vietnamese dong, e.g. 524000 -> "524.000₫". Locale-independent on purpose. */
export function formatVnd(amount: number): string {
  return Math.round(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + '₫';
}

@Pipe({ name: 'vnd' })
export class VndPipe implements PipeTransform {
  transform(amount: number): string {
    return formatVnd(amount);
  }
}
