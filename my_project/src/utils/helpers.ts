/**
 * Format an ISO date string into a human-readable form.
 * Returns "N/A" for invalid dates rather than throwing.
 */
export function formatDate(
  isoString: string,
  options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  },
): string {
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return 'N/A';
  return new Intl.DateTimeFormat('en-US', options).format(date);
}

/**
 * Truncate a string to maxLength characters, appending a suffix if truncated.
 */
export function truncateString(str: string, maxLength: number, suffix = '…'): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - suffix.length) + suffix;
}

/**
 * Returns a debounced version of the provided function.
 * The returned function delays invoking `fn` until after `wait` ms
 * have elapsed since the last time it was invoked.
 */
export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  wait: number,
): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return (...args: Parameters<T>): void => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
}

/**
 * Deep-clone a plain JSON-serializable value.
 * Do not use for objects with functions, Dates, Maps, or Sets.
 */
export function deepClone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}
