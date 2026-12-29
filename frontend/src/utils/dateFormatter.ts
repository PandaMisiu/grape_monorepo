export function formatDDmmYYYY_HHMM(date: string) {
  const parsedDate = new Date(date);
  const options: Intl.DateTimeFormatOptions = {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  };
  const formattedDate = parsedDate
    .toLocaleDateString("en-GB", options)
    .replace(",", "");
  return formattedDate.replaceAll("/", ".");
}

export function formatHHMM(date: string) {
  const parsedDate = new Date(date);
  const options: Intl.DateTimeFormatOptions = {
    hour: "2-digit",
    minute: "2-digit",
  };
  return parsedDate.toLocaleTimeString("en-GB", options);
}

export function isToday(dateString: string): boolean {
  const messageDate = new Date(dateString);
  const today = new Date();

  return (
    messageDate.getDate() === today.getDate() &&
    messageDate.getMonth() === today.getMonth() &&
    messageDate.getFullYear() === today.getFullYear()
  );
}
