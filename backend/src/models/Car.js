const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Car = sequelize.define('Car', {
  id_carro: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  marca: {
    type: DataTypes.STRING,
    allowNull: false
  },
  modelo: {
    type: DataTypes.STRING,
    allowNull: false
  },
  tipo: {
    type: DataTypes.STRING, // SUV, Compact, Luxury
    allowNull: false
  },
  transmision: {
    type: DataTypes.STRING, // Manual, Automático
    defaultValue: 'Automático'
  },
  precio_dia: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  pasajeros: {
    type: DataTypes.INTEGER,
    defaultValue: 5
  },
  ciudad: {
    type: DataTypes.STRING,
    allowNull: false
  },
  imagen_url: {
    type: DataTypes.STRING
  },
  disponible: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName: 'carros',
  timestamps: false
});

module.exports = Car;
