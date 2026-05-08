const User = require('../models/User');
const { sequelize } = require('../config/db');

beforeAll(async () => {
  await sequelize.sync({ force: true });
});

afterAll(async () => {
  await sequelize.close();
});

describe('User Model', () => {
  // Test 1: Creación exitosa
  test('Debería crear un usuario con datos válidos', async () => {
    const userData = {
      nombre: 'Juan Perez',
      correo: 'juan@example.com',
      contrasena: 'password123',
      rol: 'CLIENTE'
    };
    const user = await User.create(userData);
    expect(user.nombre).toBe(userData.nombre);
    expect(user.correo).toBe(userData.correo);
    expect(user.rol).toBe('CLIENTE');
  });

  // Test 2: Validación de campos obligatorios
  test('Debería fallar si falta el correo (campo obligatorio)', async () => {
    const userData = {
      nombre: 'Sin Correo',
      contrasena: 'password123'
    };
    await expect(User.create(userData)).rejects.toThrow();
  });

  // Test 3: Unicidad del correo
  test('Debería fallar si el correo ya existe', async () => {
    await User.create({
      nombre: 'User 1',
      correo: 'duplicado@example.com',
      contrasena: 'password123'
    });

    const duplicateUser = {
      nombre: 'User 2',
      correo: 'duplicado@example.com',
      contrasena: 'password456'
    };

    await expect(User.create(duplicateUser)).rejects.toThrow();
  });
});
