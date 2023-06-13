import * as dayjs from 'dayjs';
import * as utc from 'dayjs/plugin/utc';
import * as pluginTimezone from 'dayjs/plugin/timezone';
import * as customParseFormat from 'dayjs/plugin/customParseFormat';

dayjs.extend(customParseFormat);
dayjs.extend(utc);
dayjs.extend(pluginTimezone);

export function isDate(date: Date): boolean {
  if (!date) return false;
  return !isNaN(date.valueOf());
}

export function getLastWeeksDate(): Date {
  return dayjs().subtract(7, 'day').toDate();
}

export function getCurrentUnixTimestamp(timezone?: string): number {
  return dayjs()
    .tz(timezone ?? 'Asia/jakarta')
    .unix();
}

export function getExpiredIsoString(hours = 24, minutes = 0): string {
  const unix = this.getCurrentUnixTimestamp();
  return dayjs
    .unix(unix + hours * 3600 + minutes * 60)
    .utc()
    .toISOString();
}

export function getExpiredDate(hours = 24, minutes = 0): Date {
  const unix = this.getCurrentUnixTimestamp();
  return dayjs
    .unix(unix + hours * 3600 + minutes * 60)
    .utc()
    .toDate();
}

export function getExpiredUnix(hours = 24, minutes = 0): number {
  const unix = this.getCurrentUnixTimestamp();
  return dayjs
    .unix(unix + hours * 3600 + minutes * 60)
    .utc()
    .unix();
}

export function formatDate(date: Date): string {
  return dayjs(date).format('DD-MMMM-YYYY HH:mm:ss');
}
