/**
 * Error formatting and resolution module.
 */

/**
 * Resolves the error message for a validation failure.
 *
 * @param {string} field - The name of the field.
 * @param {Object} fieldSchema - The schema configuration for the field.
 * @param {Object} failure - The validation failure details ({ rule, limit }).
 * @returns {string} The error message.
 */
function getErrorMessage(field, fieldSchema, failure) {
  const { rule, limit } = failure;
  const { type, messages = {}, message: generalMessage } = fieldSchema;

  // 1. Check for specific rule message
  if (messages[rule]) {
    return messages[rule];
  }

  // 2. Check for general field message
  if (generalMessage) {
    return generalMessage;
  }

  // 3. Fallback to default message based on rule
  switch (rule) {
    case 'required':
      return `Field '${field}' is required.`;
    case 'type':
      return `Field '${field}' must be of type ${type}.`;
    case 'min':
      if (type === 'string') {
        return `Field '${field}' must be at least ${limit} characters long.`;
      }
      if (type === 'number') {
        return `Field '${field}' must be at least ${limit}.`;
      }
      return `Field '${field}' is below the minimum limit.`;
    case 'max':
      if (type === 'string') {
        return `Field '${field}' must be at most ${limit} characters long.`;
      }
      if (type === 'number') {
        return `Field '${field}' must be at most ${limit}.`;
      }
      return `Field '${field}' exceeds the maximum limit.`;
    case 'format':
      if (type === 'email') {
        return `Field '${field}' must be a valid email address.`;
      }
      if (type === 'url') {
        return `Field '${field}' must be a valid URL.`;
      }
      if (type === 'date') {
        return `Field '${field}' must be a valid ISO format date.`;
      }
      return `Field '${field}' format is invalid.`;
    default:
      return `Field '${field}' is invalid.`;
  }
}

module.exports = {
  getErrorMessage
};
