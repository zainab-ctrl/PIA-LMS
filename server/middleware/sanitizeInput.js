const sanitizeHtml = require('sanitize-html');

function sanitizeInput(req, res, next) {
  const sanitizeValue = (value) => {
    if (typeof value === 'string') {
      return sanitizeHtml(value, {
        allowedTags: [],
        allowedAttributes: {},
      });
    }

    if (Array.isArray(value)) {
      return value.map(sanitizeValue);
    }

    if (value && typeof value === 'object') {
      const sanitized = {};
      for (const [key, item] of Object.entries(value)) {
        sanitized[key] = sanitizeValue(item);
      }
      return sanitized;
    }

    return value;
  };

  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeValue(req.body);
  }

  next();
}

module.exports = sanitizeInput;
