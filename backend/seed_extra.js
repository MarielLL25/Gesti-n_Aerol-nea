const { sequelize } = require('./src/config/db');
const Hotel = require('./src/models/Hotel');
const Car = require('./src/models/Car');

async function seed() {
  try {
    await sequelize.sync();
    // Limpiar tablas para evitar duplicados
    await Hotel.destroy({ where: {}, truncate: false }); 
    await Car.destroy({ where: {}, truncate: false });

    await Hotel.bulkCreate([
      { nombre: 'Grand Plaza Madrid', ciudad: 'Madrid', pais: 'España', estrellas: 5, precio_noche: 250, descripcion: 'Lujo en el corazón de Madrid.', imagen_url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80' },
      { nombre: 'Skyline Tokyo', ciudad: 'Tokio', pais: 'Japón', estrellas: 4, precio_noche: 180, descripcion: 'Vistas increíbles a la ciudad.', imagen_url: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80' },
      { nombre: 'Parisian Dream', ciudad: 'París', pais: 'Francia', estrellas: 5, precio_noche: 320, descripcion: 'Elegancia francesa cerca de la Torre Eiffel.', imagen_url: 'https://images.unsplash.com/photo-1551882547-ff43c63faf76?auto=format&fit=crop&w=800&q=80' }
    ]);

    await Car.bulkCreate([
      { marca: 'Tesla', modelo: 'Model 3', tipo: 'Lujo', transmision: 'Automático', precio_dia: 120, pasajeros: 5, ciudad: 'Madrid', imagen_url: 'https://images.unsplash.com/photo-1536700503339-1e4b06520771?auto=format&fit=crop&w=800&q=80' },
      { marca: 'Toyota', modelo: 'RAV4', tipo: 'SUV', transmision: 'Automático', precio_dia: 85, pasajeros: 5, ciudad: 'Nueva York', imagen_url: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=800&q=80' },
      { marca: 'Mini', modelo: 'Cooper', tipo: 'Compacto', transmision: 'Manual', precio_dia: 65, pasajeros: 4, ciudad: 'París', imagen_url: 'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=800&q=80' }
    ]);

    console.log('Semillas de Hoteles y Carros plantadas.');
    process.exit(0);
  } catch (error) {
    console.error('Error al sembrar:', error);
    process.exit(1);
  }
}

seed();
