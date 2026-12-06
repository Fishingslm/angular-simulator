import { Pipe, PipeTransform } from '@angular/core';

type PhoneFormat = 'compact' | 'international' | 'national' | 'masked';

@Pipe({
  name: 'phone',
})
export class PhonePipe implements PipeTransform {

  transform(value: string, format: PhoneFormat): string {
    const digits: string = value.split(/x/i)[0].replace(/\D/g, '');

    if (digits.length === 0) {
      return '';
    }

    if (format === 'compact') {
      return `+${digits}`;
    }

    if (digits.length < 10) {
      return format === 'masked' ? '***' : digits;
    }

    const localNumber: string = digits.slice(-10);
    const countryCode: string = digits.slice(0, -10);
    const prefix: string = countryCode ? `+${countryCode} ` : '';
    const operatorCode: string = localNumber.slice(0, 3);
    const lastPair: string = localNumber.slice(8);

    if (format === 'masked') {
      return `${prefix}${operatorCode} *** ** ${lastPair}`;
    }

    const grouped: string = `${operatorCode} ${localNumber.slice(3, 6)} ${localNumber.slice(6, 8)} ${lastPair}`;
    return format === 'national' ? grouped : `${prefix}${grouped}`;
  }

}