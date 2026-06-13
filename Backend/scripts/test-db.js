/**
 * Quick database connectivity test — run: npm run db:test
 */
require('dotenv').config();
const { Sequelize } = require('sequelize');

const instance = process.env.DB_INSTANCE || '';
const dialectOptions = {
  encrypt: true,
  trustServerCertificate: process.env.DB_TRUST_CERT !== 'false',
};
if (instance) dialectOptions.instanceName = instance;

const sequelize = new Sequelize({
  dialect: 'mssql',
  host: process.env.DB_HOST || 'localhost',
  port: instance ? undefined : parseInt(process.env.DB_PORT || '1433', 10),
  database: process.env.DB_NAME || 'DistrictGrievancePortal',
  username: process.env.DB_USER || 'sa',
  password: process.env.DB_PASSWORD || '',
  dialectOptions: { options: dialectOptions },
  logging: false,
});

console.log('Testing connection with:');
console.log('  Host:', process.env.DB_HOST);
console.log('  Instance:', instance || '(default)');
console.log('  Port:', instance ? '(via SQL Browser)' : process.env.DB_PORT || '1433');
console.log('  Database:', process.env.DB_NAME);
console.log('  User:', process.env.DB_USER);
console.log('');

sequelize.authenticate()
  .then(() => { console.log('SUCCESS — Database connected!'); process.exit(0); })
  .catch((err) => {
    console.error('FAILED —', err.parent?.code || err.message);
    if (err.parent?.code === 'ESOCKET') {
      console.error('\nESOCKET fix checklist:');
      console.error('  1. Start SQL Server: services.msc → "SQL Server (SQLEXPRESS)" → Running');
      console.error('  2. Start SQL Browser: services.msc → "SQL Server Browser" → Running');
      console.error('  3. For SQLEXPRESS add to .env: DB_INSTANCE=SQLEXPRESS');
      console.error('  4. Or set fixed port: DB_PORT=49690 (find via SQL Server Configuration Manager)');
      console.error('  5. Enable TCP/IP: SQL Server Configuration Manager → Protocols → TCP/IP → Enabled');
    }
    if (err.parent?.code === 'ELOGIN') {
      console.error('\nELOGIN fix: Check DB_USER and DB_PASSWORD in .env');
    }
    process.exit(1);
  });
