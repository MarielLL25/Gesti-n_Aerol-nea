const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Flight = sequelize.define('Flight', {
  id_vuelo: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  origen: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  pais_origen: {
    type: DataTypes.STRING(100),
    allowNull: false,
    defaultValue: ''
  },
  ciudad_origen: {
    type: DataTypes.STRING(100),
    allowNull: false,
    defaultValue: ''
  },
  destino: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  pais_destino: {
    type: DataTypes.STRING(100),
    allowNull: false,
    defaultValue: ''
  },
  ciudad_destino: {
    type: DataTypes.STRING(100),
    allowNull: false,
    defaultValue: ''
  },
  aerolinea: {
    type: DataTypes.STRING(100),
    allowNull: false,
    defaultValue: ''
  },
  numero_vuelo: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: ''
  },
  terminal: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  puerta_embarque: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  fecha_salida: {
    type: DataTypes.DATE,
    allowNull: false
  },
  fecha_llegada: {
    type: DataTypes.DATE,
    allowNull: false
  },
  duracion_estimada: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  tipo_vuelo: {
    type: DataTypes.ENUM('NACIONAL', 'INTERNACIONAL'),
    allowNull: false,
    defaultValue: 'INTERNACIONAL'
  },
  estado_vuelo: {
    type: DataTypes.ENUM('PROGRAMADO', 'EN_VUELO', 'RETRASADO', 'CANCELADO', 'FINALIZADO'),
    allowNull: false,
    defaultValue: 'PROGRAMADO'
  },
  precio: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  asientos_disponibles: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  fecha_creacion: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'vuelos',
  timestamps: false
});

module.exports = Flight;
