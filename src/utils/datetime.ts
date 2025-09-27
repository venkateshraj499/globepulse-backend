export const parseGdeltDate = (input: string | undefined): string => {
  if (!input) {
    return new Date().toISOString();
  }

  // Expected format: YYYYMMDDThhmmssZ or YYYYMMDDhhmmss
  const normalized = input.replace('T', '').replace('Z', '');

  if (normalized.length !== 14) {
    return new Date().toISOString();
  }

  const year = Number(normalized.slice(0, 4));
  const month = Number(normalized.slice(4, 6)) - 1;
  const day = Number(normalized.slice(6, 8));
  const hour = Number(normalized.slice(8, 10));
  const minute = Number(normalized.slice(10, 12));
  const second = Number(normalized.slice(12, 14));

  const date = new Date(Date.UTC(year, month, day, hour, minute, second));

  if (Number.isNaN(date.getTime())) {
    return new Date().toISOString();
  }

  return date.toISOString();
};

export const toGdeltDate = (input: string): string | null => {
  const date = new Date(input);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  const pad = (value: number) => value.toString().padStart(2, '0');

  return [
    date.getUTCFullYear(),
    pad(date.getUTCMonth() + 1),
    pad(date.getUTCDate()),
    pad(date.getUTCHours()),
    pad(date.getUTCMinutes()),
    pad(date.getUTCSeconds()),
  ].join('');
};
