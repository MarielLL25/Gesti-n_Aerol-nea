const { sequelize } = require('./src/config/db');
require('dotenv').config();

async function migrate() {
  try {
    await sequelize.authenticate();
    console.log('Conectado. Ejecutando migración...');

    const columns = [
        { name: 'pais_origen', type: "VARCHAR(100) NOT NULL DEFAULT '' AFTER origen" },
        { name: 'ciudad_origen', type: "VARCHAR(100) NOT NULL DEFAULT '' AFTER pais_origen" },
        { name: 'pais_destino', type: "VARCHAR(100) NOT NULL DEFAULT '' AFTER destino" },
        { name: 'ciudad_destino', type: "VARCHAR(100) NOT NULL DEFAULT '' AFTER pais_destino" },
        { name: 'aerolinea', type: "VARCHAR(100) NOT NULL DEFAULT '' AFTER ciudad_destino" },
        { name: 'numero_vuelo', type: "VARCHAR(20) NOT NULL DEFAULT '' AFTER aerolinea" },
        { name: 'terminal', type: "VARCHAR(20) DEFAULT NULL AFTER numero_vuelo" },
        { name: 'puerta_embarque', type: "VARCHAR(20) DEFAULT NULL AFTER terminal" },
        { name: 'duracion_estimada', type: "INT DEFAULT NULL AFTER fecha_llegada" },
        { name: 'tipo_vuelo', type: "ENUM('NACIONAL','INTERNACIONAL') NOT NULL DEFAULT 'INTERNACIONAL' AFTER duracion_estimada" },
        { name: 'estado_vuelo', type: "ENUM('PROGRAMADO','EN_VUELO','RETRASADO','CANCELADO','FINALIZADO') NOT NULL DEFAULT 'PROGRAMADO' AFTER tipo_vuelo" }
    ];

    for (const col of columns) {
        try {
            await sequelize.query(`ALTER TABLE vuelos ADD COLUMN ${col.name} ${col.type}`);
            console.log(`✅ Columna ${col.name} agregada.`);
        } catch (e) {
            if (e.message.includes('Duplicate column name')) {
                console.log(`ℹ️ Columna ${col.name} ya existe.`);
            } else {
                throw e;
            }
        }
    }

    console.log('✅ Migración completada.');
    await sequelize.close();
  } catch (error) {
    console.error('❌ Error en la migración:', error.message);
  }
}

migrate();
