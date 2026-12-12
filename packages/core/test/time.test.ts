import { describe, expect, it } from 'vitest';
import {
  displayTime,
  formatTime,
  from12h,
  fromMinutes,
  hourHasChoice,
  isWithin,
  parseTime,
  snapMinute,
  to12h,
} from '../src/time.js';

describe('parseTime', () => {
  it.each([
    ['07:05', { hour: 7, minute: 5 }],
    ['7:05', { hour: 7, minute: 5 }],
    ['23:59:30', { hour: 23, minute: 59 }],
    ['12:00 AM', { hour: 0, minute: 0 }],
    ['12:30pm', { hour: 12, minute: 30 }],
    [' 1:15 PM ', { hour: 13, minute: 15 }],
  ])('%s', (input, expected) => expect(parseTime(input)).toEqual(expected));

  it.each(['', '24:00', '12:60', '13:00 PM', '0:10 AM', 'noon', null, undefined])('rejects %s', (input) =>
    expect(parseTime(input)).toBeNull(),
  );
});

describe('formatting', () => {
  it('pads to HH:mm', () => expect(formatTime({ hour: 7, minute: 5 })).toBe('07:05'));
  it('shows 12-hour times', () => {
    expect(displayTime({ hour: 0, minute: 5 }, 12)).toBe('12:05 AM');
    expect(displayTime({ hour: 13, minute: 0 }, 12)).toBe('1:00 PM');
    expect(displayTime({ hour: 13, minute: 0 }, 24)).toBe('13:00');
  });
  it('converts between 12 and 24 hours', () => {
    expect(to12h(0)).toEqual({ hour12: 12, period: 'AM' });
    expect(to12h(12)).toEqual({ hour12: 12, period: 'PM' });
    expect(from12h(12, 'AM')).toBe(0);
    expect(from12h(12, 'PM')).toBe(12);
    expect(from12h(7, 'PM')).toBe(19);
  });
  it('wraps minutes around midnight', () => {
    expect(fromMinutes(-30)).toEqual({ hour: 23, minute: 30 });
    expect(fromMinutes(1440 + 75)).toEqual({ hour: 1, minute: 15 });
  });
});

describe('snapMinute', () => {
  it('rounds to the step and stays within the hour', () => {
    expect(snapMinute(7, 5)).toBe(5);
    expect(snapMinute(8, 5)).toBe(10);
    expect(snapMinute(58, 5)).toBe(55);
    expect(snapMinute(52, 15)).toBe(45);
    expect(snapMinute(13, 0)).toBe(13);
  });
});

describe('ranges', () => {
  const t = (s: string) => parseTime(s)!;
  it('day range, ends included', () => {
    expect(isWithin(t('08:00'), t('08:00'), t('17:00'))).toBe(true);
    expect(isWithin(t('17:01'), t('08:00'), t('17:00'))).toBe(false);
  });
  it('overnight range when min is later than max', () => {
    expect(isWithin(t('23:00'), t('22:00'), t('06:00'))).toBe(true);
    expect(isWithin(t('05:59'), t('22:00'), t('06:00'))).toBe(true);
    expect(isWithin(t('12:00'), t('22:00'), t('06:00'))).toBe(false);
  });
  it('open ends do not limit', () => {
    expect(isWithin(t('03:00'), null, t('04:00'))).toBe(true);
    expect(isWithin(t('03:00'), t('04:00'), null)).toBe(false);
  });
  it('an hour is choosable when any minute on the step fits', () => {
    expect(hourHasChoice(8, 15, t('08:50'), t('17:00'))).toBe(false);
    expect(hourHasChoice(8, 5, t('08:50'), t('17:00'))).toBe(true);
  });
});
