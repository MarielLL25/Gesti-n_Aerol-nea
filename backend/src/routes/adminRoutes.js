const express = require('express');
const router = express.Router();
const { verifyToken, isAdmin } = require('../middlewares/authMiddleware');
const {
  getAllUsers, updateUser, deleteUser, getUserBookingHistory,
  updateFlight, deleteFlight,
  getAllBookings, updateBookingStatus,
  getStats,
  createHotel, updateHotel, deleteHotel,
  createCar, updateCar, deleteCar
} = require('../controllers/adminController');
const { createFlight } = require('../controllers/flightController');

// All admin routes require auth + admin role
router.use(verifyToken, isAdmin);

// Stats
router.get('/stats', getStats);

// Users
router.get('/users', getAllUsers);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);
router.get('/users/:id/bookings', getUserBookingHistory);

// Flights (admin CRUD)
router.post('/flights', createFlight);
router.put('/flights/:id', updateFlight);
router.delete('/flights/:id', deleteFlight);

// Bookings
router.get('/bookings', getAllBookings);
router.put('/bookings/:id/status', updateBookingStatus);

// Hotels
router.post('/hotels', createHotel);
router.put('/hotels/:id', updateHotel);
router.delete('/hotels/:id', deleteHotel);

// Cars
router.post('/cars', createCar);
router.put('/cars/:id', updateCar);
router.delete('/cars/:id', deleteCar);

module.exports = router;
