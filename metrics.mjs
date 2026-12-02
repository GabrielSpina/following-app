const studyDate = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo" });
const businessDays = 30;
const fixedHolidays = new Set([
  "01-01", "04-21", "05-01", "09-07", "10-12", "11-02", "11-15", "11-20", "12-25"
]);

function goodFriday(year) {
  // Gregorian Easter (Meeus/Jones/Butcher), minus two days.
  const cycle = year % 19;
  const century = Math.floor(year / 100);
  const centuryYear = year % 100;
  const lunarCorrection = Math.floor((century - Math.floor((century + 8) / 25) + 1) / 3);
  const lunarOffset = (19 * cycle + century - Math.floor(century / 4) - lunarCorrection + 15) % 30;
  const weekdayOffset = (32 + 2 * (century % 4) + 2 * Math.floor(centuryYear / 4) - lunarOffset - centuryYear % 4) % 7;
  const exception = Math.floor((cycle + 11 * lunarOffset + 22 * weekdayOffset) / 451);
  const easter = lunarOffset + weekdayOffset - 7 * exception + 114;
  return new Date(Date.UTC(year, Math.floor(easter / 31) - 1, easter % 31 - 1))
    .toISOString().slice(0, 10);
}

function isWeekend(date) {
  return date.getUTCDay() === 0 || date.getUTCDay() === 6;
}

function studyWindowStart(today) {
  const date = new Date(today + "T00:00:00Z");
  const movableHolidays = new Map();
  let remaining = businessDays;
  while (true) {
    const year = date.getUTCFullYear();
    if (!movableHolidays.has(year)) movableHolidays.set(year, goodFriday(year));
    const day = date.toISOString().slice(0, 10);
    const holiday = fixedHolidays.has(day.slice(5)) || day === movableHolidays.get(year);
    if (!isWeekend(date) && !holiday && --remaining === 0) return day;
    date.setUTCDate(date.getUTCDate() - 1);
  }
}

export function summarize(course, today = studyDate.format(new Date())) {
  const completed = new Set();
  const studied = new Set();
  const pending = new Set(course.baseline?.pending ?? []);
  for (let lesson = 1; lesson <= (course.baseline?.studiedThrough ?? 0); lesson++) {
    studied.add(lesson);
    if (!pending.has(lesson)) completed.add(lesson);
  }

  const start = studyWindowStart(today);
  const grades = new Map();
  let weightedMinutes = 0;
  let estimatedTime = false;
  for (const entry of course.entries) {
    if (entry.progress) studied.add(entry.lesson);
    if (entry.progress === "complete") completed.add(entry.lesson);
    if (entry.minutes && entry.date >= start && entry.date <= today) {
      const weekend = isWeekend(new Date(entry.date + "T00:00:00Z"));
      weightedMinutes += entry.minutes * (weekend ? 2 : 1);
      estimatedTime ||= Boolean(entry.estimated);
    }
    if (entry.grade) grades.set(entry.lesson, entry.grade);
  }
  const points = [...grades.values()].reduce((sum, grade) => sum + grade.earned, 0);
  const possible = [...grades.values()].reduce((sum, grade) => sum + grade.possible, 0);
  return {
    studied,
    completed,
    progress: Math.round(100 * studied.size / course.total),
    average: weightedMinutes / businessDays,
    estimatedTime,
    score: possible ? 100 * points / possible : null,
    graded: grades.size
  };
}
