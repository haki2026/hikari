import { BusinessHours, openStatus } from './business-hours';

const hours: BusinessHours = { open: '08:30', close: '21:00', timeZone: 'Asia/Ho_Chi_Minh' };
/** Vietnam is UTC+7 all year, so 09:00 there is 02:00 UTC. */
const at = (hhmm: string) => new Date(`2026-12-13T${hhmm}:00+07:00`);

describe('openStatus', () => {
  it('is open during opening hours and says until when', () => {
    expect(openStatus(at('09:00'), hours)).toEqual({
      open: true,
      label: 'Đang mở cửa · đến 21:00',
    });
    expect(openStatus(at('08:30'), hours).open).toBe(true);
    expect(openStatus(at('20:59'), hours).open).toBe(true);
  });

  it('is closed before opening and says when it opens', () => {
    expect(openStatus(at('08:29'), hours)).toEqual({
      open: false,
      label: 'Đã đóng cửa · mở lúc 8:30',
    });
    expect(openStatus(at('00:10'), hours).open).toBe(false);
  });

  it('is closed from closing time on and says it reopens tomorrow', () => {
    expect(openStatus(at('21:00'), hours)).toEqual({
      open: false,
      label: 'Đã đóng cửa · mở lại 8:30 sáng mai',
    });
    expect(openStatus(at('23:59'), hours).open).toBe(false);
  });

  it('uses the shop time zone, not the visitor time zone', () => {
    // 02:00 UTC is 09:00 in Vietnam (open) but would be "night" for a visitor in UTC.
    expect(openStatus(new Date('2026-12-13T02:00:00Z'), hours).open).toBe(true);
    // 15:00 UTC is 22:00 in Vietnam (closed).
    expect(openStatus(new Date('2026-12-13T15:00:00Z'), hours).open).toBe(false);
  });
});
