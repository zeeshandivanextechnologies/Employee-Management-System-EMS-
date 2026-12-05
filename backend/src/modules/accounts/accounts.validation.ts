export function validateNonEmpty(value: unknown, field: string): string | null {
  if (typeof value !== 'string' || value.trim().length === 0) {
    return `${field} is required`;
  }
  return null;
}

export function validatePositiveNumber(value: unknown, field: string): string | null {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) {
    return `${field} must be a positive number`;
  }
  return null;
}
