const Hotel = require('../models/Hotel');
const { sequelize } = require('../config/db');

beforeAll(async () => {
  await sequelize.sync({ force: true });
});

afterAll(async () => {
  await sequelize.close();
});

describe('Hotel Model', () => {
  // Test 1: Creación exitosa
  test('Debería crear un hotel con datos válidos', async () => {
    const hotelData = {
      nombre: 'Gran Hotel',
      ciudad: 'Madrid',
      pais: 'España',
      precio_noche: 120.50
    };
    const hotel = await Hotel.create(hotelData);
    expect(hotel.nombre).toBe(hotelData.nombre);
    expect(parseFloat(hotel.precio_noche)).toBe(120.50);
  });

  // Test 2: Valores por defecto
  test('Debería tener 3 estrellas y estar disponible por defecto', async () => {
    const hotel = await Hotel.create({
      nombre: 'Hotel Express',
      ciudad: 'Quito',
      pais: 'Ecuador',
      precio_noche: 50.00
    });
    expect(hotel.estrellas).toBe(3);
    expect(hotel.disponible).toBe(true);
  });

  // Test 3: Validación de campos obligatorios
  test('Debería fallar si falta el precio por noche', async () => {
    const hotelData = {
      nombre: 'Hotel Sin Precio',
      ciudad: 'Bogotá',
      pais: 'Colombia'
    };
    await expect(Hotel.create(hotelData)).rejects.toThrow();
  });
});
