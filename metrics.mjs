const studyDate = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo" });
const weekdays = 30;

function isWeekend(date) {
  return date.getUTCDay() === 0 || date.getUTCDay() === 6;
}

function studyWindowStart(today) {
  const date = new Date(today + "T00:00:00Z");
  let remaining = weekdays;
  while (true) {
    if (!isWeekend(date) && --remaining === 0) return date.toISOString().slice(0, 10);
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
    average: weightedMinutes / weekdays,
    estimatedTime,
    score: possible ? 100 * points / possible : null,
    graded: grades.size
  };
}
