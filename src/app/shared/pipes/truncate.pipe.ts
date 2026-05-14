import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'truncate',
})
export class TruncatePipe implements PipeTransform {
  transform(value: string | null | undefined, limit: number = 20): string {
    if (value == null) return '';

    const text = String(value);

    if (limit <= 0) return '...';

    if (text.length <= limit) {
      return text;
    }

    return `${text.slice(0, limit)}...`;
  }
}