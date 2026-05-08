const User = require('./User');
const Flight = require('./Flight');
const Booking = require('./Booking');
const Hotel = require('./Hotel');
const Car = require('./Car');

// Associations
User.hasMany(Booking, { foreignKey: 'id_usuario' });
Booking.belongsTo(User, { foreignKey: 'id_usuario' });

Flight.hasMany(Booking, { foreignKey: 'id_vuelo' });
Booking.belongsTo(Flight, { foreignKey: 'id_vuelo' });

module.exports = {
  User,
  Flight,
  Booking,
  Hotel,
  Car
};
