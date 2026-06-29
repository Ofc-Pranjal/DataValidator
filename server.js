const express = require('express');
const path = require('path');
const validate = require('./index');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// API Endpoint to validate schema and data
app.post('/api/validate', (req, res) => {
  try {
    const { data, schema } = req.body;

    if (!schema) {
      return res.status(400).json({
        valid: false,
        errors: [{ field: '_root', rule: 'schema_missing', message: 'Schema configuration is required.' }]
      });
    }

    const result = validate(data, schema);
    return res.json(result);
  } catch (error) {
    return res.status(400).json({
      valid: false,
      errors: [{ field: '_root', rule: 'system_error', message: error.message }]
    });
  }
});

// Serve index.html for all other requests
app.get('*any', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`\n==================================================`);
  console.log(`🚀 DataValidater Playground Server is running!`);
  console.log(`👉 http://localhost:${PORT}`);
  console.log(`==================================================\n`);
});
