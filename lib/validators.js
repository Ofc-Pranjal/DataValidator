/**
 * Validation helpers for different data types.
 */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// ISO 8601 regex to check date format before parsing
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d{3})?(Z|[+-]\d{2}:?\d{2})?)?$/;

/**
 * Validates if the value is a valid string and meets length requirements.
 */
function validateString(value, rules = {}) {
  if (typeof value !== 'string') {
    return { valid: false, rule: 'type' };
  }
  if (rules.min !== undefined && value.length < rules.min) {
    return { valid: false, rule: 'min', limit: rules.min };
  }
  if (rules.max !== undefined && value.length > rules.max) {
    return { valid: false, rule: 'max', limit: rules.max };
  }
  return { valid: true };
}

/**
 * Validates if the value is a valid number and meets range requirements.
 */
function validateNumber(value, rules = {}) {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    return { valid: false, rule: 'type' };
  }
  if (rules.min !== undefined && value < rules.min) {
    return { valid: false, rule: 'min', limit: rules.min };
  }
  if (rules.max !== undefined && value > rules.max) {
    return { valid: false, rule: 'max', limit: rules.max };
  }
  return { valid: true };
}

/**
 * Validates if the value is a valid email format.
 */
function validateEmail(value) {
  if (typeof value !== 'string') {
    return { valid: false, rule: 'type' };
  }
  if (!EMAIL_REGEX.test(value)) {
    return { valid: false, rule: 'format' };
  }
  return { valid: true };
}

/**
 * Validates if the value is a valid URL.
 */
function validateUrl(value) {
  if (typeof value !== 'string') {
    return { valid: false, rule: 'type' };
  }
  try {
    const url = new URL(value);
    // Ensure URL has http or https protocol to be a valid web URL
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      return { valid: false, rule: 'format' };
    }
    return { valid: true };
  } catch (_) {
    return { valid: false, rule: 'format' };
  }
}

/**
 * Validates if the value is a valid ISO format date.
 */
function validateDate(value) {
  if (typeof value !== 'string') {
    // If a Date object is passed, check if it's a valid date
    if (value instanceof Date) {
      if (Number.isNaN(value.getTime())) {
        return { valid: false, rule: 'format' };
      }
      return { valid: true };
    }
    return { valid: false, rule: 'type' };
  }

  // If string, strictly verify ISO format first
  if (!ISO_DATE_REGEX.test(value)) {
    return { valid: false, rule: 'format' };
  }

  const timestamp = Date.parse(value);
  if (Number.isNaN(timestamp)) {
    return { valid: false, rule: 'format' };
  }

  // Prevent calendar days overflowing (e.g., February 30th)
  const parts = value.split('T')[0].split('-');
  const y = parseInt(parts[0], 10);
  const m = parseInt(parts[1], 10);
  const d = parseInt(parts[2], 10);

  if (m < 1 || m > 12) {
    return { valid: false, rule: 'format' };
  }

  const daysInMonth = new Date(y, m, 0).getDate();
  if (d < 1 || d > daysInMonth) {
    return { valid: false, rule: 'format' };
  }

  return { valid: true };
}

module.exports = {
  string: validateString,
  number: validateNumber,
  email: validateEmail,
  url: validateUrl,
  date: validateDate
};
