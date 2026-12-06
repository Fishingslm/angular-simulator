import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'plural',
})
export class PluralPipe implements PipeTransform {

  transform(value: number | string, many: string, few: string, one: string): string {
    const count: number = Math.abs(Number(value));
    const lastDigit: number = count % 10;
    const lastTwoDigits: number = count % 100;

    if (count % 1 > 0) {
      return few;
    }

    if (lastTwoDigits >= 11 && lastTwoDigits <= 14) {
      return many;
    }

    if (lastDigit === 1) {
      return one;
    }

    if (lastDigit >= 2 && lastDigit <= 4) {
      return few;
    }

    return many;
  }

}