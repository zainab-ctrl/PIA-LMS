const swaggerJSDoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'PIA LMS API',
      version: '1.0.0',
      description: 'Authentication and learning management APIs for PIA LMS',
    },
    servers: [{ url: 'http://localhost:5000' }],
  },
  apis: ['./routes/*.js', './controllers/*.js'],
};

module.exports = swaggerJSDoc(options);
