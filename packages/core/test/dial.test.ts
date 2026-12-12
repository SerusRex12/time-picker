import { describe, expect, it } from 'vitest';
import { angleOf, hourAt, hourPoint, INNER_RADIUS, minuteAt, minutePoint, OUTER_RADIUS } from '../src/dial.js';

const C = 128;
const at = (angle: number, r: number) => {
  const rad = (angle * Math.PI) / 180;
  return [C + r * Math.sin(rad), C - r * Math.cos(rad)] as const;
};

describe('dial geometry', () => {
  it('measures angles clockwise from 12 o’clock', () => {
    expect(angleOf(C, 10)).toBeCloseTo(0);
    expect(angleOf(240, C)).toBeCloseTo(90);
    expect(angleOf(C, 240)).toBeCloseTo(180);
    expect(angleOf(10, C)).toBeCloseTo(270);
  });

  it('24-hour: outer ring 1-12, inner ring 13-23 and 00', () => {
    expect(hourAt(...at(0, OUTER_RADIUS), 24)).toBe(12);
    expect(hourAt(...at(120, OUTER_RADIUS), 24)).toBe(4);
    expect(hourAt(...at(0, INNER_RADIUS), 24)).toBe(0);
    expect(hourAt(...at(120, INNER_RADIUS), 24)).toBe(16);
  });

  it('12-hour: one ring 1-12', () => {
    expect(hourAt(...at(0, INNER_RADIUS), 12)).toBe(12);
    expect(hourAt(...at(270, OUTER_RADIUS), 12)).toBe(9);
  });

  it('minutes round to the step', () => {
    expect(minuteAt(...at(90, OUTER_RADIUS), 1)).toBe(15);
    expect(minuteAt(...at(6 * 13, OUTER_RADIUS), 5)).toBe(15);
    expect(minuteAt(...at(6 * 58, OUTER_RADIUS), 5)).toBe(0);
  });

  it('places hours and minutes where they are picked', () => {
    for (const h of [0, 5, 12, 17, 23]) {
      const p = hourPoint(h, 24);
      expect(hourAt(p.x, p.y, 24)).toBe(h);
    }
    for (const m of [0, 20, 45]) {
      const p = minutePoint(m);
      expect(minuteAt(p.x, p.y, 1)).toBe(m);
    }
  });
});
