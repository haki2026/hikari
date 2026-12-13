export interface BusinessHours {
  /** "HH:mm", 24h, in `timeZone`. */
  open: string;
  close: string;
  timeZone: string;
}

export interface OpenStatus {
  open: boolean;
  /** Short Vietnamese sentence, e.g. "Đang mở cửa · đến 21:00". */
  label: string;
}

const toMinutes = (hhmm: string): number => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

/** "08:30" -> "8:30", matching how the hours are written elsewhere on the site. */
const display = (hhmm: string): string => hhmm.replace(/^0/, '');

/** Minutes since midnight of `now` as seen in `timeZone`, whatever the visitor's own time zone. */
function minutesInZone(now: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const value = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return value('hour') * 60 + value('minute');
}

/** Whether the hotline is staffed right now (same hours every day). */
export function openStatus(now: Date, hours: BusinessHours): OpenStatus {
  const t = minutesInZone(now, hours.timeZone);
  const isOpen = t >= toMinutes(hours.open) && t < toMinutes(hours.close);
  if (isOpen) return { open: true, label: `Đang mở cửa · đến ${display(hours.close)}` };
  return {
    open: false,
    label:
      t < toMinutes(hours.open)
        ? `Đã đóng cửa · mở lúc ${display(hours.open)}`
        : `Đã đóng cửa · mở lại ${display(hours.open)} sáng mai`,
  };
}
