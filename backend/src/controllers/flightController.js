const { Flight } = require('../models');

const getAllFlights = async (req, res) => {
  try {
    const flights = await Flight.findAll();
    res.json(flights);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener los vuelos' });
  }
};

const getFlightById = async (req, res) => {
  try {
    const flight = await Flight.findByPk(req.params.id);
    if (!flight) {
      return res.status(404).json({ message: 'Vuelo no encontrado' });
    }
    res.json(flight);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener el vuelo' });
  }
};

const createFlight = async (req, res) => {
  try {
    const newFlight = await Flight.create(req.body);
    res.status(201).json(newFlight);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al crear el vuelo' });
  }
};

module.exports = {
  getAllFlights,
  getFlightById,
  createFlight
};
