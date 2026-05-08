const { sequelize } = require('./src/config/db');
const Hotel = require('./src/models/Hotel');
const Car = require('./src/models/Car');

async function migrate() {
  try {
    console.log('Sincronizando modelos de Hoteles y Carros...');
    await Hotel.sync({ alter: true });
    await Car.sync({ alter: true });
    console.log('Migración completada exitosamente.');
    process.exit(0);
  } catch (error) {
    console.error('Error en la migración:', error);
    process.exit(1);
  }
}

migrate();
