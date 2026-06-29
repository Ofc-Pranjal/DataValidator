const validators = require('./lib/validators');
const { getErrorMessage } = require('./lib/errors');

/**
 * Validates data against a schema.
 *
 * @param {Object} data - The data object to validate.
 * @param {Object} schema - The validation schema configuration.
 * @returns {Object} { valid: boolean, errors: Array }
 */
function validate(data, schema) {
  if (schema === null || schema === undefined || typeof schema !== 'object') {
    throw new Error('Schema must be a valid configuration object.');
  }

  if (data === null || data === undefined || typeof data !== 'object' || Array.isArray(data)) {
    return {
      valid: false,
      errors: [
        {
          field: '_root',
          rule: 'type',
          message: 'Data to validate must be an object.'
        }
      ]
    };
  }

  const errors = [];

  for (const field of Object.keys(schema)) {
    const fieldSchema = schema[field];
    
    // Safety check for invalid schema field definitions
    if (!fieldSchema || typeof fieldSchema !== 'object') {
      throw new Error(`Schema definition for field '${field}' must be an object.`);
    }

    const value = data[field];
    const exists = value !== undefined && value !== null;
    const isRequired = fieldSchema.required === true;

    if (!exists) {
      if (isRequired) {
        const failure = { rule: 'required' };
        errors.push({
          field,
          rule: 'required',
          message: getErrorMessage(field, fieldSchema, failure)
        });
      }
      // If it doesn't exist and isn't required, we skip further validation for this field
      continue;
    }

    const type = fieldSchema.type;
    if (!type) {
      throw new Error(`Type is not defined in schema for field '${field}'.`);
    }

    const validator = validators[type];
    if (!validator) {
      throw new Error(`Unknown type '${type}' in schema for field '${field}'.`);
    }

    const result = validator(value, fieldSchema);
    if (!result.valid) {
      errors.push({
        field,
        rule: result.rule,
        message: getErrorMessage(field, fieldSchema, result)
      });
    }
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

module.exports = validate;
