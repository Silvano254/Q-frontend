export function isChristmasSeason(date: Date) {
  const month = date.getMonth();
  const day = date.getDate();
  return (month === 11 && day >= 1) || (month === 0 && day <= 6);
}

export function isNewYearCelebrationSeason(date: Date) {
  const day = date.getDate();
  return date.getMonth() === 0 && day >= 1 && day <= 7;
}
