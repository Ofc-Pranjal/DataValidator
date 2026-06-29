const validate = require('../index');

describe('Data Validator Library', () => {
  
  // ==========================================
  // Root and Schema-level Validations
  // ==========================================
  describe('Schema & Data Root Checks', () => {
    test('should throw error for invalid schema', () => {
      expect(() => validate({}, null)).toThrow();
      expect(() => validate({}, 'invalid-schema')).toThrow();
    });

    test('should return invalid result if data is not an object', () => {
      const schema = { name: { type: 'string' } };
      expect(validate(null, schema)).toEqual({
        valid: false,
        errors: [{ field: '_root', rule: 'type', message: 'Data to validate must be an object.' }]
      });
      expect(validate(42, schema)).toEqual({
        valid: false,
        errors: [{ field: '_root', rule: 'type', message: 'Data to validate must be an object.' }]
      });
      expect(validate([], schema)).toEqual({
        valid: false,
        errors: [{ field: '_root', rule: 'type', message: 'Data to validate must be an object.' }]
      });
    });

    test('should throw error for invalid field schema definitions', () => {
      expect(() => validate({ name: 'test' }, { name: null })).toThrow();
      expect(() => validate({ name: 'test' }, { name: { type: '' } })).toThrow();
      expect(() => validate({ name: 'test' }, { name: { type: 'unknown-type' } })).toThrow();
    });
  });

  // ==========================================
  // String Type Validations (12 Tests)
  // ==========================================
  describe('String Validations', () => {
    const stringSchema = {
      bio: { type: 'string', min: 5, max: 20 }
    };

    test('1. should validate a correct string', () => {
      const res = validate({ bio: 'Hello' }, stringSchema);
      expect(res.valid).toBe(true);
      expect(res.errors).toHaveLength(0);
    });

    test('2. should validate a string at the min boundary', () => {
      const res = validate({ bio: '12345' }, stringSchema);
      expect(res.valid).toBe(true);
    });

    test('3. should validate a string at the max boundary', () => {
      const res = validate({ bio: '12345678901234567890' }, stringSchema);
      expect(res.valid).toBe(true);
    });

    test('4. should fail when string is too short', () => {
      const res = validate({ bio: '1234' }, stringSchema);
      expect(res.valid).toBe(false);
      expect(res.errors[0]).toEqual({
        field: 'bio',
        rule: 'min',
        message: "Field 'bio' must be at least 5 characters long."
      });
    });

    test('5. should fail when string is too long', () => {
      const res = validate({ bio: '123456789012345678901' }, stringSchema);
      expect(res.valid).toBe(false);
      expect(res.errors[0]).toEqual({
        field: 'bio',
        rule: 'max',
        message: "Field 'bio' must be at most 20 characters long."
      });
    });

    test('6. should fail if value is a number instead of string', () => {
      const res = validate({ bio: 12345 }, stringSchema);
      expect(res.valid).toBe(false);
      expect(res.errors[0].rule).toBe('type');
    });

    test('7. should fail if value is an object instead of string', () => {
      const res = validate({ bio: {} }, stringSchema);
      expect(res.valid).toBe(false);
      expect(res.errors[0].rule).toBe('type');
    });

    test('8. should pass if optional string is not provided', () => {
      const optionalSchema = { bio: { type: 'string', required: false } };
      const res = validate({}, optionalSchema);
      expect(res.valid).toBe(true);
    });

    test('9. should fail if required string is missing', () => {
      const requiredSchema = { name: { type: 'string', required: true } };
      const res = validate({}, requiredSchema);
      expect(res.valid).toBe(false);
      expect(res.errors[0]).toEqual({
        field: 'name',
        rule: 'required',
        message: "Field 'name' is required."
      });
    });

    test('10. should support custom message for min limit', () => {
      const customSchema = {
        bio: {
          type: 'string',
          min: 5,
          messages: { min: 'Bio is too short, needs 5+ chars' }
        }
      };
      const res = validate({ bio: 'abc' }, customSchema);
      expect(res.valid).toBe(false);
      expect(res.errors[0].message).toBe('Bio is too short, needs 5+ chars');
    });

    test('11. should support custom message for max limit', () => {
      const customSchema = {
        bio: {
          type: 'string',
          max: 5,
          messages: { max: 'Bio is too long' }
        }
      };
      const res = validate({ bio: 'abcdef' }, customSchema);
      expect(res.valid).toBe(false);
      expect(res.errors[0].message).toBe('Bio is too long');
    });

    test('12. should support general custom message fallback', () => {
      const customSchema = {
        bio: {
          type: 'string',
          min: 10,
          message: 'Invalid biography'
        }
      };
      const res = validate({ bio: 'short' }, customSchema);
      expect(res.valid).toBe(false);
      expect(res.errors[0].message).toBe('Invalid biography');
    });
  });

  // ==========================================
  // Number Type Validations (11 Tests)
  // ==========================================
  describe('Number Validations', () => {
    const numberSchema = {
      age: { type: 'number', min: 18, max: 65 }
    };

    test('1. should validate a correct number within range', () => {
      const res = validate({ age: 30 }, numberSchema);
      expect(res.valid).toBe(true);
    });

    test('2. should validate a correct floating point number', () => {
      const res = validate({ age: 18.5 }, numberSchema);
      expect(res.valid).toBe(true);
    });

    test('3. should validate number at the min boundary', () => {
      const res = validate({ age: 18 }, numberSchema);
      expect(res.valid).toBe(true);
    });

    test('4. should validate number at the max boundary', () => {
      const res = validate({ age: 65 }, numberSchema);
      expect(res.valid).toBe(true);
    });

    test('5. should fail when number is too small', () => {
      const res = validate({ age: 17 }, numberSchema);
      expect(res.valid).toBe(false);
      expect(res.errors[0]).toEqual({
        field: 'age',
        rule: 'min',
        message: "Field 'age' must be at least 18."
      });
    });

    test('6. should fail when number is too large', () => {
      const res = validate({ age: 66 }, numberSchema);
      expect(res.valid).toBe(false);
      expect(res.errors[0]).toEqual({
        field: 'age',
        rule: 'max',
        message: "Field 'age' must be at most 65."
      });
    });

    test('7. should fail for non-numeric type (string)', () => {
      const res = validate({ age: '30' }, numberSchema);
      expect(res.valid).toBe(false);
      expect(res.errors[0].rule).toBe('type');
    });

    test('8. should fail for NaN', () => {
      const res = validate({ age: NaN }, numberSchema);
      expect(res.valid).toBe(false);
      expect(res.errors[0].rule).toBe('type');
    });

    test('9. should pass if optional number is missing', () => {
      const optionalSchema = { age: { type: 'number', required: false } };
      const res = validate({}, optionalSchema);
      expect(res.valid).toBe(true);
    });

    test('10. should fail if required number is missing', () => {
      const requiredSchema = { age: { type: 'number', required: true } };
      const res = validate({}, requiredSchema);
      expect(res.valid).toBe(false);
      expect(res.errors[0].rule).toBe('required');
    });

    test('11. should support custom error messages for numbers', () => {
      const customSchema = {
        age: {
          type: 'number',
          min: 18,
          messages: {
            type: 'Age must be a numeric value',
            min: 'Must be an adult'
          }
        }
      };
      expect(validate({ age: 'young' }, customSchema).errors[0].message).toBe('Age must be a numeric value');
      expect(validate({ age: 16 }, customSchema).errors[0].message).toBe('Must be an adult');
    });
  });

  // ==========================================
  // Email Type Validations (11 Tests)
  // ==========================================
  describe('Email Validations', () => {
    const emailSchema = {
      email: { type: 'email', required: true }
    };

    test('1. should validate a simple email address', () => {
      const res = validate({ email: 'john@example.com' }, emailSchema);
      expect(res.valid).toBe(true);
    });

    test('2. should validate an email with a subdomain', () => {
      const res = validate({ email: 'jane.doe@sub.domain.co' }, emailSchema);
      expect(res.valid).toBe(true);
    });

    test('3. should validate an email with a plus tag', () => {
      const res = validate({ email: 'developer+testing@gmail.com' }, emailSchema);
      expect(res.valid).toBe(true);
    });

    test('4. should fail when email lacks an @ symbol', () => {
      const res = validate({ email: 'invalid.email.com' }, emailSchema);
      expect(res.valid).toBe(false);
      expect(res.errors[0].rule).toBe('format');
      expect(res.errors[0].message).toBe("Field 'email' must be a valid email address.");
    });

    test('5. should fail when email lacks a domain name', () => {
      const res = validate({ email: 'invalid@' }, emailSchema);
      expect(res.valid).toBe(false);
      expect(res.errors[0].rule).toBe('format');
    });

    test('6. should fail when email lacks a TLD', () => {
      const res = validate({ email: 'invalid@domain' }, emailSchema);
      expect(res.valid).toBe(false);
      expect(res.errors[0].rule).toBe('format');
    });

    test('7. should fail when email contains spaces', () => {
      const res = validate({ email: 'john doe@example.com' }, emailSchema);
      expect(res.valid).toBe(false);
    });

    test('8. should fail for non-string email type', () => {
      const res = validate({ email: 12345 }, emailSchema);
      expect(res.valid).toBe(false);
      expect(res.errors[0].rule).toBe('type');
    });

    test('9. should fail when required email is missing', () => {
      const res = validate({}, emailSchema);
      expect(res.valid).toBe(false);
      expect(res.errors[0].rule).toBe('required');
    });

    test('10. should pass when optional email is missing', () => {
      const optionalSchema = { email: { type: 'email', required: false } };
      const res = validate({}, optionalSchema);
      expect(res.valid).toBe(true);
    });

    test('11. should support custom error messages for emails', () => {
      const customSchema = {
        email: {
          type: 'email',
          messages: {
            format: 'Please input a valid email address structure.'
          }
        }
      };
      const res = validate({ email: 'not-valid' }, customSchema);
      expect(res.valid).toBe(false);
      expect(res.errors[0].message).toBe('Please input a valid email address structure.');
    });
  });

  // ==========================================
  // URL Type Validations (11 Tests)
  // ==========================================
  describe('URL Validations', () => {
    const urlSchema = {
      website: { type: 'url', required: true }
    };

    test('1. should validate a valid HTTP URL', () => {
      const res = validate({ website: 'http://google.com' }, urlSchema);
      expect(res.valid).toBe(true);
    });

    test('2. should validate a valid HTTPS URL', () => {
      const res = validate({ website: 'https://example.org' }, urlSchema);
      expect(res.valid).toBe(true);
    });

    test('3. should validate a URL with paths and queries', () => {
      const res = validate({ website: 'https://example.org/path/subpath?query=value&page=1#section' }, urlSchema);
      expect(res.valid).toBe(true);
    });

    test('4. should fail for URL without a host', () => {
      const res = validate({ website: 'https://' }, urlSchema);
      expect(res.valid).toBe(false);
      expect(res.errors[0].rule).toBe('format');
    });

    test('5. should fail for URL with unsupported protocol (ftp)', () => {
      const res = validate({ website: 'ftp://files.example.com' }, urlSchema);
      expect(res.valid).toBe(false);
      expect(res.errors[0].rule).toBe('format');
    });

    test('6. should fail for a plain random string', () => {
      const res = validate({ website: 'random-string-no-url' }, urlSchema);
      expect(res.valid).toBe(false);
      expect(res.errors[0].message).toBe("Field 'website' must be a valid URL.");
    });

    test('7. should fail for a non-string URL', () => {
      const res = validate({ website: true }, urlSchema);
      expect(res.valid).toBe(false);
      expect(res.errors[0].rule).toBe('type');
    });

    test('8. should fail when required URL is missing', () => {
      const res = validate({}, urlSchema);
      expect(res.valid).toBe(false);
      expect(res.errors[0].rule).toBe('required');
    });

    test('9. should pass when optional URL is missing', () => {
      const optionalSchema = { website: { type: 'url', required: false } };
      const res = validate({}, optionalSchema);
      expect(res.valid).toBe(true);
    });

    test('10. should fail when optional URL is present but invalid', () => {
      const optionalSchema = { website: { type: 'url', required: false } };
      const res = validate({ website: 'not-a-url' }, optionalSchema);
      expect(res.valid).toBe(false);
      expect(res.errors[0].rule).toBe('format');
    });

    test('11. should support custom URL error messages', () => {
      const customSchema = {
        website: {
          type: 'url',
          messages: {
            format: 'The website must be a valid HTTP or HTTPS address.'
          }
        }
      };
      const res = validate({ website: 'ftp://domain.com' }, customSchema);
      expect(res.valid).toBe(false);
      expect(res.errors[0].message).toBe('The website must be a valid HTTP or HTTPS address.');
    });
  });

  // ==========================================
  // Date Type Validations (12 Tests)
  // ==========================================
  describe('Date Validations', () => {
    const dateSchema = {
      joined: { type: 'date', required: true }
    };

    test('1. should validate a valid YYYY-MM-DD date string', () => {
      const res = validate({ joined: '2026-06-29' }, dateSchema);
      expect(res.valid).toBe(true);
    });

    test('2. should validate a valid ISO date-time string with Z', () => {
      const res = validate({ joined: '2026-06-29T11:34:00Z' }, dateSchema);
      expect(res.valid).toBe(true);
    });

    test('3. should validate a valid ISO date-time string with offset', () => {
      const res = validate({ joined: '2026-06-29T11:34:00+05:30' }, dateSchema);
      expect(res.valid).toBe(true);
    });

    test('4. should validate a valid ISO date-time string with milliseconds', () => {
      const res = validate({ joined: '2026-06-29T11:34:00.999Z' }, dateSchema);
      expect(res.valid).toBe(true);
    });

    test('5. should fail for non-ISO standard date strings (US format)', () => {
      const res = validate({ joined: '06/29/2026' }, dateSchema);
      expect(res.valid).toBe(false);
      expect(res.errors[0].rule).toBe('format');
      expect(res.errors[0].message).toBe("Field 'joined' must be a valid ISO format date.");
    });

    test('6. should fail for date string containing invalid calendar days', () => {
      const res = validate({ joined: '2026-02-30' }, dateSchema);
      expect(res.valid).toBe(false);
      expect(res.errors[0].rule).toBe('format');
    });

    test('7. should fail for date string containing invalid month', () => {
      const res = validate({ joined: '2026-13-10' }, dateSchema);
      expect(res.valid).toBe(false);
    });

    test('8. should validate a valid native Date object', () => {
      const res = validate({ joined: new Date() }, dateSchema);
      expect(res.valid).toBe(true);
    });

    test('9. should fail for an invalid native Date object', () => {
      const res = validate({ joined: new Date('invalid-date-string') }, dateSchema);
      expect(res.valid).toBe(false);
      expect(res.errors[0].rule).toBe('format');
    });

    test('10. should fail when required date is missing', () => {
      const res = validate({}, dateSchema);
      expect(res.valid).toBe(false);
      expect(res.errors[0].rule).toBe('required');
    });

    test('11. should pass when optional date is missing', () => {
      const optionalSchema = { joined: { type: 'date', required: false } };
      const res = validate({}, optionalSchema);
      expect(res.valid).toBe(true);
    });

    test('12. should support custom date messages', () => {
      const customSchema = {
        joined: {
          type: 'date',
          messages: {
            format: 'Joined date must be in proper ISO format (YYYY-MM-DD).'
          }
        }
      };
      const res = validate({ joined: '29-06-2026' }, customSchema);
      expect(res.valid).toBe(false);
      expect(res.errors[0].message).toBe('Joined date must be in proper ISO format (YYYY-MM-DD).');
    });
  });
});
