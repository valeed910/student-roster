const parseDate = (dateString) => {
  if (typeof dateString !== "string") return null;
  if (!/^\d{2}-\d{2}-\d{4}$/.test(dateString)) return null;

  const [day, month, year] = dateString.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  const isRealDate =
    date.getUTCDate() === day &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCFullYear() === year;
  return isRealDate ? date : null;
};
const isValidDate = (dateString) => {
  return parseDate(dateString) !== null;
};
const getToday = () => {
  return new Date()
    .toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata" })
    .replaceAll("/", "-");
};
const isSunday = (dateString) => {
  const date = parseDate(dateString);
  return date !== null && date.getUTCDay() === 0;
};

module.exports = { parseDate, isValidDate, getToday, isSunday };