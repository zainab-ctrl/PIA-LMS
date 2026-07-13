const http = require('http');

const data = JSON.stringify({ email: 'admin@pia.aero', password: 'Admin@123' });
const req = http.request(
  {
    host: 'localhost',
    port: 5000,
    path: '/api/auth/login',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(data),
    },
  },
  (res) => {
    let body = '';
    res.on('data', (chunk) => {
      body += chunk;
    });
    res.on('end', () => {
      console.log(res.statusCode);
      console.log(body);
    });
  }
);

req.on('error', (err) => {
  console.error(err);
  process.exit(1);
});

req.write(data);
req.end();
