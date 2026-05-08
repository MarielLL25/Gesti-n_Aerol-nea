const { User, Flight, Booking, Hotel, Car } = require('../models');
const { sequelize } = require('../config/db');

// ── USUARIOS ──────────────────────────────────────────
const getAllUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['contrasena'] }
    });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener usuarios' });
  }
};

const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, correo, rol } = req.body;
    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });
    await user.update({ nombre, correo, rol });
    const { contrasena: _, ...userData } = user.toJSON();
    res.json(userData);
  } catch (error) {
    res.status(500).json({ message: 'Error al actualizar usuario' });
  }
};

const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });
    await user.destroy();
    res.json({ message: 'Usuario eliminado exitosamente' });
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar usuario' });
  }
};

const getUserBookingHistory = async (req, res) => {
  try {
    const { id } = req.params;
    const bookings = await Booking.findAll({
      where: { id_usuario: id },
      include: [{ model: Flight, attributes: ['id_vuelo', 'origen', 'destino', 'fecha_salida', 'precio'] }],
      order: [['fecha_reserva', 'DESC']]
    });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener historial de reservas' });
  }
};

// ── VUELOS ────────────────────────────────────────────
const updateFlight = async (req, res) => {
  try {
    const { id } = req.params;
    const flight = await Flight.findByPk(id);
    if (!flight) return res.status(404).json({ message: 'Vuelo no encontrado' });
    await flight.update(req.body);
    res.json(flight);
  } catch (error) {
    res.status(500).json({ message: 'Error al actualizar vuelo' });
  }
};

const deleteFlight = async (req, res) => {
  try {
    const { id } = req.params;
    const flight = await Flight.findByPk(id);
    if (!flight) return res.status(404).json({ message: 'Vuelo no encontrado' });
    await flight.destroy();
    res.json({ message: 'Vuelo eliminado exitosamente' });
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar vuelo' });
  }
};

// ── RESERVAS ──────────────────────────────────────────
const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.findAll({
      include: [
        { model: User, attributes: ['id_usuario', 'nombre', 'correo'] },
        { model: Flight, attributes: ['id_vuelo', 'origen', 'destino', 'fecha_salida'] }
      ]
    });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener reservas' });
  }
};

const updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;

    const booking = await Booking.findByPk(id);
    if (!booking) return res.status(404).json({ message: 'Reserva no encontrada' });

    // If cancelling, restore seats
    if (estado === 'CANCELADA' && booking.estado !== 'CANCELADA') {
      const flight = await Flight.findByPk(booking.id_vuelo);
      if (flight) {
        await flight.update({
          asientos_disponibles: flight.asientos_disponibles + booking.cantidad_asientos
        });
      }
    }

    await booking.update({ estado });
    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: 'Error al actualizar reserva' });
  }
};

// ── STATS ──────────────────────────────────────────────
const getStats = async (req, res) => {
  try {
    const [totalUsers, totalFlights, totalBookings, totalHotels, totalCars, revenueResult] = await Promise.all([
      User.count(),
      Flight.count(),
      Booking.count({ where: { estado: 'CONFIRMADA' } }),
      Hotel.count(),
      Car.count(),
      sequelize.query(`
        SELECT SUM(v.precio * r.cantidad_asientos) as total
        FROM reservas r JOIN vuelos v ON r.id_vuelo = v.id_vuelo
        WHERE r.estado = 'CONFIRMADA'
      `, { type: sequelize.QueryTypes.SELECT })
    ]);

    res.json({
      totalUsers,
      totalFlights,
      totalBookings,
      totalHotels,
      totalCars,
      revenue: revenueResult[0]?.total || 0
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener estadísticas' });
  }
};

// ── HOTELES ───────────────────────────────────────────
const createHotel = async (req, res) => {
  try {
    const hotel = await Hotel.create(req.body);
    res.status(201).json(hotel);
  } catch (error) {
    res.status(500).json({ message: 'Error al crear hotel' });
  }
};

const updateHotel = async (req, res) => {
  try {
    const { id } = req.params;
    const hotel = await Hotel.findByPk(id);
    if (!hotel) return res.status(404).json({ message: 'Hotel no encontrado' });
    await hotel.update(req.body);
    res.json(hotel);
  } catch (error) {
    res.status(500).json({ message: 'Error al actualizar hotel' });
  }
};

const deleteHotel = async (req, res) => {
  try {
    const { id } = req.params;
    const hotel = await Hotel.findByPk(id);
    if (!hotel) return res.status(404).json({ message: 'Hotel no encontrado' });
    await hotel.destroy();
    res.json({ message: 'Hotel eliminado exitosamente' });
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar hotel' });
  }
};

// ── CARROS ────────────────────────────────────────────
const createCar = async (req, res) => {
  try {
    const car = await Car.create(req.body);
    res.status(201).json(car);
  } catch (error) {
    res.status(500).json({ message: 'Error al crear carro' });
  }
};

const updateCar = async (req, res) => {
  try {
    const { id } = req.params;
    const car = await Car.findByPk(id);
    if (!car) return res.status(404).json({ message: 'Carro no encontrado' });
    await car.update(req.body);
    res.json(car);
  } catch (error) {
    res.status(500).json({ message: 'Error al actualizar carro' });
  }
};

const deleteCar = async (req, res) => {
  try {
    const { id } = req.params;
    const car = await Car.findByPk(id);
    if (!car) return res.status(404).json({ message: 'Carro no encontrado' });
    await car.destroy();
    res.json({ message: 'Carro eliminado exitosamente' });
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar carro' });
  }
};

module.exports = {
  getAllUsers, updateUser, deleteUser, getUserBookingHistory,
  updateFlight, deleteFlight,
  getAllBookings, updateBookingStatus,
  getStats,
  createHotel, updateHotel, deleteHotel,
  createCar, updateCar, deleteCar
};
