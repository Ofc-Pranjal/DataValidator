# DataValidater

A lightweight, flexible, and zero-dependency JavaScript data validation library that validates objects against schemas. It features built-in support for strings, numbers, emails, URLs, and dates, with extensive options for customized error messages.

---

## Features
- **Zero dependencies**: Extremely lightweight.
- **Robust type safety**: Validates primitive types and formatting.
- **Configurable constraints**: Custom boundaries for strings (length) and numbers (value bounds).
- **Flexible error messages**: Fully customizable per-rule or per-field messages, with descriptive defaults.
- **Strict date validation**: Prevents calendar overflow errors (e.g. validating February 30th as invalid).

---

## Installation

Since the library is package-ready, you can import it directly into your Node.js project:

```javascript
const validate = require('./index');
```

---

## Basic Usage

Define a schema specifying the expected types and requirements of your data structure, and run `validate(data, schema)`:

```javascript
const validate = require('./index');

const schema = {
  name: { type: 'string', required: true, min: 2, max: 50 },
  email: { type: 'email', required: true },
  age: { type: 'number', min: 18, max: 120 },
  website: { type: 'url', required: false }
};

const data = {
  name: 'John Doe',
  email: 'john.doe@example.com',
  age: 28,
  website: 'https://example.com'
};

const result = validate(data, schema);

console.log(result);
// Output: { valid: true, errors: [] }
```

---

## API Reference

### `validate(data, schema)`

- **`data`**: `Object` - The object instance to validate.
- **`schema`**: `Object` - The configuration defining the data constraints.
- **Returns**: `{ valid: boolean, errors: Array<ErrorDetail> }`
  - Where `ErrorDetail` is structured as:
    ```typescript
    {
      field: string;
      rule: string;
      message: string;
    }
    ```

---

## Supported Types & Rules

### 1. `string`
Validates that the input is a string and conforms to optional length boundaries.
- `min`: `number` - Minimum length of the string.
- `max`: `number` - Maximum length of the string.

### 2. `number`
Validates that the input is a valid number (non-NaN) and satisfies value boundaries.
- `min`: `number` - Minimum numeric value.
- `max`: `number` - Maximum numeric value.

### 3. `email`
Validates that the string has a proper email format (e.g. `user@example.com`).

### 4. `url`
Validates that the string is a valid absolute HTTP or HTTPS URL (e.g. `https://google.com`).

### 5. `date`
Validates that the input is a valid ISO 8601 string representation of a date (e.g. `YYYY-MM-DD`, `YYYY-MM-DDTHH:mm:ssZ`) or a native JavaScript `Date` instance. Includes calendar checking to prevent overflow dates like February 30th.

---

## Custom Error Messages

You can customize error messages at a granular level using either a general field message or rule-specific messages.

### Rule-Specific Custom Messages
Pass a `messages` object mapping validation rules to custom strings:

```javascript
const schema = {
  age: {
    type: 'number',
    min: 18,
    messages: {
      type: 'Age must be a numeric value.',
      min: 'You must be at least 18 years old to sign up.',
      required: 'Age is a mandatory field.'
    }
  }
};
```

### General Custom Message
Use the `message` field as a fallback for any failed validation rules on that field:

```javascript
const schema = {
  website: {
    type: 'url',
    message: 'Please provide a valid website address.'
  }
};
```

---

## Testing

The library has a complete Jest test suite covering over 10 test scenarios for every supported type.

To run the tests:
```bash
npm test
```
