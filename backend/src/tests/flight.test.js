const Flight = require('../models/Flight');
const { sequelize } = require('../config/db');

beforeAll(async () => {
  await sequelize.sync({ force: true });
});

afterAll(async () => {
  await sequelize.close();
});

describe('Flight Model', () => {
  // Test 1: Creación exitosa
  test('Debería crear un vuelo con datos válidos', async () => {
    const flightData = {
      origen: 'MEX',
      destino: 'JFK',
      fecha_salida: new Date(),
      fecha_llegada: new Date(),
      precio: 500.00,
      asientos_disponibles: 150
    };
    const flight = await Flight.create(flightData);
    expect(flight.origen).toBe(flightData.origen);
    expect(flight.destino).toBe(flightData.destino);
    expect(parseFloat(flight.precio)).toBe(500.00);
  });

  // Test 2: Valores por defecto
  test('Debería tener "PROGRAMADO" como estado por defecto', async () => {
    const flightData = {
      origen: 'BOG',
      destino: 'MIA',
      fecha_salida: new Date(),
      fecha_llegada: new Date(),
      precio: 300.00,
      asientos_disponibles: 100
    };
    const flight = await Flight.create(flightData);
    expect(flight.estado_vuelo).toBe('PROGRAMADO');
  });

  // Test 3: Validación de campos numéricos
  test('Debería fallar si los asientos_disponibles no son proporcionados', async () => {
    const flightData = {
      origen: 'SCL',
      destino: 'LIM',
      fecha_salida: new Date(),
      fecha_llegada: new Date(),
      precio: 250.00
      // asientos_disponibles is missing
    };
    await expect(Flight.create(flightData)).rejects.toThrow();
  });
});
