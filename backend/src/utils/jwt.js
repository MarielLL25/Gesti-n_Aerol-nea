const jwt = require('jsonwebtoken');
require('dotenv').config();

const generateToken = (user) => {
  return jwt.sign(
    { id: user.id_usuario, rol: user.rol },
    process.env.JWT_SECRET || 'secret_key',
    { expiresIn: '24h' }
  );
};

module.exports = { generateToken };
