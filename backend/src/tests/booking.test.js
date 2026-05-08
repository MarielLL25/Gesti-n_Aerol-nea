const Booking = require('../models/Booking');
const User = require('../models/User');
const Flight = require('../models/Flight');
const { sequelize } = require('../config/db');

beforeAll(async () => {
  await sequelize.sync({ force: true });
});

afterAll(async () => {
  await sequelize.close();
});

describe('Booking Model', () => {
  let userId, flightId;

  beforeEach(async () => {
    const user = await User.create({ nombre: 'Test', correo: `test${Date.now()}@test.com`, contrasena: '123' });
    const flight = await Flight.create({ 
      origen: 'A', destino: 'B', fecha_salida: new Date(), fecha_llegada: new Date(), 
      precio: 100, asientos_disponibles: 10 
    });
    userId = user.id_usuario;
    flightId = flight.id_vuelo;
  });

  // Test 1: Creación exitosa
  test('Debería crear una reserva con IDs válidos', async () => {
    const booking = await Booking.create({
      id_usuario: userId,
      id_vuelo: flightId,
      cantidad_asientos: 2
    });
    expect(booking.id_usuario).toBe(userId);
    expect(booking.id_vuelo).toBe(flightId);
    expect(booking.cantidad_asientos).toBe(2);
  });

  // Test 2: Estado por defecto
  test('Debería tener "PENDIENTE" como estado por defecto', async () => {
    const booking = await Booking.create({
      id_usuario: userId,
      id_vuelo: flightId,
      cantidad_asientos: 1
    });
    expect(booking.estado).toBe('PENDIENTE');
  });

  // Test 3: Validación de campos obligatorios
  test('Debería fallar si falta la cantidad de asientos', async () => {
    await expect(Booking.create({
      id_usuario: userId,
      id_vuelo: flightId
    })).rejects.toThrow();
  });
});
