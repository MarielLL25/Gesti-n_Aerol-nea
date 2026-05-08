const Car = require('../models/Car');
const { sequelize } = require('../config/db');

beforeAll(async () => {
  await sequelize.sync({ force: true });
});

afterAll(async () => {
  await sequelize.close();
});

describe('Car Model', () => {
  // Test 1: Creación exitosa
  test('Debería crear un carro con datos válidos', async () => {
    const carData = {
      marca: 'Toyota',
      modelo: 'Corolla',
      tipo: 'Sedan',
      precio_dia: 45.00,
      ciudad: 'Miami'
    };
    const car = await Car.create(carData);
    expect(car.marca).toBe(carData.marca);
    expect(parseFloat(car.precio_dia)).toBe(45.00);
  });

  // Test 2: Valores por defecto
  test('Debería tener transmisión automática y 5 pasajeros por defecto', async () => {
    const car = await Car.create({
      marca: 'Ford',
      modelo: 'Fiesta',
      tipo: 'Compacto',
      precio_dia: 30.00,
      ciudad: 'Orlando'
    });
    expect(car.transmision).toBe('Automático');
    expect(car.pasajeros).toBe(5);
  });

  // Test 3: Validación de campos obligatorios
  test('Debería fallar si falta el tipo de vehículo', async () => {
    const carData = {
      marca: 'Tesla',
      modelo: 'Model 3',
      precio_dia: 100.00,
      ciudad: 'San Francisco'
      // tipo is missing
    };
    await expect(Car.create(carData)).rejects.toThrow();
  });
});
