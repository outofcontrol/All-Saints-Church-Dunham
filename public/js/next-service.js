// Shows the next service, the first Sunday of the month at 11:00 a.m. in Dunham,
// and builds its calendar file. All dates are Dunham wall clock time.
(() => {
  const TIME_ZONE = 'America/Toronto';
  const START = { hour: 11, minute: 0 };
  const END = { hour: 12, minute: 30 };

  const pad = (number) => String(number).padStart(2, '0');

  // Dunham's clock held in the UTC fields of a Date, so the visitor's own time zone never applies.
  function dunhamNow() {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: TIME_ZONE,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
    }).formatToParts(new Date());
    const part = (type) => Number(parts.find((item) => item.type === type).value);

    return new Date(Date.UTC(part('year'), part('month') - 1, part('day'), part('hour'), part('minute')));
  }

  function firstSunday(year, month, { hour, minute }) {
    const firstWeekday = new Date(Date.UTC(year, month, 1)).getUTCDay();

    return new Date(Date.UTC(year, month, 1 + ((7 - firstWeekday) % 7), hour, minute));
  }

  // This month's service stays up until it ends.
  function nextService() {
    const now = dunhamNow();
    const year = now.getUTCFullYear();
    const month = now.getUTCMonth();
    const serviceMonth = now < firstSunday(year, month, END) ? month : month + 1;

    return {
      start: firstSunday(year, serviceMonth, START),
      end: firstSunday(year, serviceMonth, END),
    };
  }

  const calendarDate = (date) => `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}`;
  const calendarTime = (date) => `${calendarDate(date)}T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}00`;

  function calendarFile({ start, end }) {
    return [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//All Saints Anglican Church//Next service//EN',
      'BEGIN:VTIMEZONE',
      `TZID:${TIME_ZONE}`,
      'BEGIN:DAYLIGHT',
      'DTSTART:20070311T020000',
      'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU',
      'TZOFFSETFROM:-0500',
      'TZOFFSETTO:-0400',
      'TZNAME:EDT',
      'END:DAYLIGHT',
      'BEGIN:STANDARD',
      'DTSTART:20071104T020000',
      'RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU',
      'TZOFFSETFROM:-0400',
      'TZOFFSETTO:-0500',
      'TZNAME:EST',
      'END:STANDARD',
      'END:VTIMEZONE',
      'BEGIN:VEVENT',
      `UID:service-${calendarDate(start)}@allsaintsdunham.org`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`,
      `DTSTART;TZID=${TIME_ZONE}:${calendarTime(start)}`,
      `DTEND;TZID=${TIME_ZONE}:${calendarTime(end)}`,
      'SUMMARY:Holy Communion\\, All Saints Anglican Church',
      'LOCATION:3829 rue Principale\\, Dunham\\, QC J0E 1M0',
      'END:VEVENT',
      'END:VCALENDAR',
      '',
    ].join('\r\n');
  }

  const service = nextService();

  document.getElementById('next-date').textContent = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'UTC',
    dateStyle: 'full',
  }).format(service.start);

  const calendar = document.getElementById('add-to-calendar');
  const link = calendar.querySelector('a');

  link.href = URL.createObjectURL(new Blob([calendarFile(service)], { type: 'text/calendar' }));
  link.download = `all-saints-service-${service.start.toISOString().slice(0, 10)}.ics`;
  calendar.hidden = false;
})();
