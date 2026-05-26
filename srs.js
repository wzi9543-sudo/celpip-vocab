const INTERVALS = [0, 1, 3, 7, 14, 30, 60];

function today() {
  return new Date().toISOString().slice(0, 10);
}

function addDays(dateStr, n) {
  const d = new Date(dateStr + 'T00:00:00');
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

function isDue(word) {
  if (word.mastered) return false;
  return word.next_review <= today();
}

function processCorrect(word) {
  // Already at max interval level → mark mastered
  if (word.level >= INTERVALS.length - 1) {
    return { ...word, mastered: true, next_review: null };
  }
  const nextLevel = word.level + 1;
  return {
    ...word,
    level: nextLevel,
    next_review: addDays(today(), INTERVALS[nextLevel]),
  };
}

function processWrong(word) {
  return {
    ...word,
    level: 0,
    lapses: word.lapses + 1,
    next_review: today(),
  };
}
