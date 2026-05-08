const { Booking, Flight, User } = require('../models');
const { sequelize } = require('../config/db');

const createBooking = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id_usuario, id_vuelo, cantidad_asientos } = req.body;

    // Check flight availability
    const flight = await Flight.findByPk(id_vuelo, { transaction: t });
    if (!flight) {
      await t.rollback();
      return res.status(404).json({ message: 'Vuelo no encontrado' });
    }

    if (flight.asientos_disponibles < cantidad_asientos) {
      await t.rollback();
      return res.status(400).json({ message: 'No hay suficientes asientos disponibles' });
    }

    // Create booking
    const booking = await Booking.create({
      id_usuario,
      id_vuelo,
      cantidad_asientos,
      estado: 'CONFIRMADA'
    }, { transaction: t });

    // Update flight seats
    await flight.update({
      asientos_disponibles: flight.asientos_disponibles - cantidad_asientos
    }, { transaction: t });

    await t.commit();
    res.status(201).json(booking);
  } catch (error) {
    await t.rollback();
    console.error(error);
    res.status(500).json({ message: 'Error al realizar la reserva' });
  }
};

const getUserBookings = async (req, res) => {
  try {
    const bookings = await Booking.findAll({
      where: { id_usuario: req.params.userId },
      include: [Flight]
    });
    res.json(bookings);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener las reservas' });
  }
};

module.exports = {
  createBooking,
  getUserBookings
};
