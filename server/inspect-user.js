const mysql = require('mysql2/promise');

(async () => {
  const email = process.env.INSPECT_EMAIL;
  const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'pia_elms',
    connectionLimit: 10,
  });

  try {
    const [rows] = await pool.query('SELECT Email, PasswordHash, Role FROM Users WHERE Email = ?', [email]);
    console.log(JSON.stringify(rows, null, 2));
  } finally {
    await pool.end();
  }
})();
