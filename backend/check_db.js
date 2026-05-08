const { sequelize } = require('./src/config/db');

async function check() {
  try {
    const [results] = await sequelize.query('SHOW TABLES');
    console.log('Tablas en la base de datos:');
    console.log(results);
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

check();
