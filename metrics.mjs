export function summarize(course) {
  const completed = new Set();
  const studied = new Set();
  const pending = new Set(course.baseline?.pending ?? []);
  for (let lesson = 1; lesson <= (course.baseline?.studiedThrough ?? 0); lesson++) {
    studied.add(lesson);
    if (!pending.has(lesson)) completed.add(lesson);
  }

  const days = new Map();
  const grades = new Map();
  let estimatedTime = false;
  for (const entry of course.entries) {
    if (entry.progress) studied.add(entry.lesson);
    if (entry.progress === "complete") completed.add(entry.lesson);
    if (entry.minutes) {
      days.set(entry.date, (days.get(entry.date) ?? 0) + entry.minutes);
      estimatedTime ||= Boolean(entry.estimated);
    }
    if (entry.grade) grades.set(entry.lesson, entry.grade);
  }
  const minutes = [...days.values()].reduce((sum, daily) => sum + daily, 0);
  const points = [...grades.values()].reduce((sum, grade) => sum + grade.earned, 0);
  const possible = [...grades.values()].reduce((sum, grade) => sum + grade.possible, 0);
  return {
    studied,
    completed,
    progress: Math.round(100 * studied.size / course.total),
    average: days.size ? minutes / days.size : null,
    estimatedTime,
    score: possible ? 100 * points / possible : null,
    graded: grades.size
  };
}
