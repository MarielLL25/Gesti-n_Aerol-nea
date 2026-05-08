const { Flight } = require('./src/models');
const { sequelize } = require('./src/config/db');
require('dotenv').config();

const flights = [
  {
    numero_vuelo: 'SK-101',
    aerolinea: 'Skyline Airways',
    origen: 'MEX',
    ciudad_origen: 'Ciudad de México',
    pais_origen: 'México',
    destino: 'JFK',
    ciudad_destino: 'New York',
    pais_destino: 'Estados Unidos',
    terminal: 'T1',
    puerta_embarque: 'A-12',
    fecha_salida: '2026-06-15 08:30:00',
    fecha_llegada: '2026-06-15 14:15:00',
    duracion_estimada: 345,
    tipo_vuelo: 'INTERNACIONAL',
    estado_vuelo: 'PROGRAMADO',
    precio: 450.00,
    asientos_disponibles: 180
  },
  {
    numero_vuelo: 'AM-402',
    aerolinea: 'Aeroméxico',
    origen: 'MEX',
    ciudad_origen: 'Ciudad de México',
    pais_origen: 'México',
    destino: 'MAD',
    ciudad_destino: 'Madrid',
    pais_destino: 'España',
    terminal: 'T2',
    puerta_embarque: 'B-05',
    fecha_salida: '2026-06-16 20:00:00',
    fecha_llegada: '2026-06-17 13:30:00',
    duracion_estimada: 630,
    tipo_vuelo: 'INTERNACIONAL',
    estado_vuelo: 'PROGRAMADO',
    precio: 850.00,
    asientos_disponibles: 250
  },
  {
    numero_vuelo: 'VB-221',
    aerolinea: 'Volaris',
    origen: 'GDL',
    ciudad_origen: 'Guadalajara',
    pais_origen: 'México',
    destino: 'CUN',
    ciudad_destino: 'Cancún',
    pais_destino: 'México',
    terminal: 'T1',
    puerta_embarque: 'C-08',
    fecha_salida: '2026-06-18 10:45:00',
    fecha_llegada: '2026-06-18 13:20:00',
    duracion_estimada: 155,
    tipo_vuelo: 'NACIONAL',
    estado_vuelo: 'PROGRAMADO',
    precio: 120.00,
    asientos_disponibles: 140
  },
  {
    numero_vuelo: 'IB-680',
    aerolinea: 'Iberia',
    origen: 'MAD',
    ciudad_origen: 'Madrid',
    pais_origen: 'España',
    destino: 'EZE',
    ciudad_destino: 'Buenos Aires',
    pais_destino: 'Argentina',
    terminal: 'T4S',
    puerta_embarque: 'R-22',
    fecha_salida: '2026-06-20 23:55:00',
    fecha_llegada: '2026-06-21 08:30:00',
    duracion_estimada: 755,
    tipo_vuelo: 'INTERNACIONAL',
    estado_vuelo: 'PROGRAMADO',
    precio: 1100.00,
    asientos_disponibles: 300
  },
  {
    numero_vuelo: 'LH-456',
    aerolinea: 'Lufthansa',
    origen: 'FRA',
    ciudad_origen: 'Frankfurt',
    pais_origen: 'Alemania',
    destino: 'NRT',
    ciudad_destino: 'Tokio',
    pais_destino: 'Japón',
    terminal: 'T1',
    puerta_embarque: 'Z-15',
    fecha_salida: '2026-06-22 13:10:00',
    fecha_llegada: '2026-06-23 07:45:00',
    duracion_estimada: 695,
    tipo_vuelo: 'INTERNACIONAL',
    estado_vuelo: 'PROGRAMADO',
    precio: 1350.00,
    asientos_disponibles: 280
  },
  {
    numero_vuelo: 'SK-777',
    aerolinea: 'Skyline Airways',
    origen: 'LAX',
    ciudad_origen: 'Los Ángeles',
    pais_origen: 'Estados Unidos',
    destino: 'HND',
    ciudad_destino: 'Tokio',
    pais_destino: 'Japón',
    terminal: 'TBIT',
    puerta_embarque: 'G-144',
    fecha_salida: '2026-06-25 11:00:00',
    fecha_llegada: '2026-06-26 15:20:00',
    duracion_estimada: 740,
    tipo_vuelo: 'INTERNACIONAL',
    estado_vuelo: 'EN_VUELO',
    precio: 950.00,
    asientos_disponibles: 12
  }
];

async function seed() {
  try {
    await sequelize.authenticate();
    console.log('Conectado a la base de datos...');
    
    // Limpiar tabla opcionalmente
    // await Flight.destroy({ where: {} });
    
    await Flight.bulkCreate(flights);
    console.log('✅ Se han insertado 6 vuelos profesionales con éxito.');
    
    await sequelize.close();
  } catch (error) {
    console.error('❌ Error al insertar información:', error);
  }
}

seed();
