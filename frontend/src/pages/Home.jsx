import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import './Home.css';

// ── Modal de Reserva (Con Simulación de Pago) ──────────────────
const BookingModal = ({ flight, user, onClose, onSuccess }) => {
  const [step, setStep] = useState(1); // 1: Seats, 2: Payment, 3: Success
  const [method, setMethod] = useState('CARD'); // CARD or PAYPAL
  const [cantidad, setCantidad] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [cardData, setCardData] = useState({ number: '', name: '', expiry: '', cvc: '' });

  const totalNum = Number(flight.precio) * cantidad;
  const total = totalNum.toLocaleString('es-MX', { style: 'currency', currency: 'USD' });

  const handleNext = () => {
    if (cantidad < 1) { setError('Debes reservar al menos 1 asiento.'); return; }
    if (cantidad > flight.asientos_disponibles) { setError(`Solo hay ${flight.asientos_disponibles} asientos disponibles.`); return; }
    setError('');
    setStep(2);
  };

  const handleBook = async () => {
    setLoading(true);
    setError('');
    // Simulación de "procesamiento de pago"
    setTimeout(async () => {
      try {
        await api.post('/api/bookings', {
          id_usuario: user.id,
          id_vuelo: flight.id_vuelo,
          cantidad_asientos: cantidad,
        });
        setStep(3);
        setTimeout(onSuccess, 2000);
      } catch (e) {
        setError(e.response?.data?.message || 'Error al realizar la reserva.');
        setLoading(false);
      }
    }, 1500);
  };

  return (
    <div className="bk-overlay" onClick={onClose}>
      <div className="bk-modal" onClick={e => e.stopPropagation()}>
        
        {step < 3 && (
          <div className="bk-header">
            <div className="bk-route">
              <span className="bk-city">{flight.origen.substring(0, 3).toUpperCase()}</span>
              <span className="bk-arrow">✈</span>
              <span className="bk-city">{flight.destino.substring(0, 3).toUpperCase()}</span>
            </div>
            <p className="bk-names">{flight.origen} → {flight.destino}</p>
            <div className="step-indicator">
              <div className={`step-dot ${step >= 1 ? 'active' : ''}`}>1</div>
              <div className="step-line"></div>
              <div className={`step-dot ${step >= 2 ? 'active' : ''}`}>2</div>
            </div>
          </div>
        )}

        {step === 1 && (
          <>
            <div className="bk-info-grid">
              <div className="bk-info-item"><span>Fecha</span><strong>{new Date(flight.fecha_salida).toLocaleDateString()}</strong></div>
              <div className="bk-info-item"><span>Precio Unit.</span><strong>${Number(flight.precio).toLocaleString()}</strong></div>
              <div className="bk-info-item"><span>Disponibles</span><strong>{flight.asientos_disponibles}</strong></div>
            </div>
            <div className="bk-seats-section">
              <label className="bk-label">¿Cuántos asientos deseas?</label>
              <div className="bk-counter">
                <button className="bk-counter-btn" onClick={() => setCantidad(c => Math.max(1, c - 1))}>−</button>
                <span className="bk-counter-val">{cantidad}</span>
                <button className="bk-counter-btn" onClick={() => setCantidad(c => Math.min(flight.asientos_disponibles, c + 1))}>+</button>
              </div>
              {error && <p className="bk-error">⚠ {error}</p>}
            </div>
            <div className="bk-total"><span>Total estimado</span><strong>{total}</strong></div>
            <div className="bk-actions">
              <button className="bk-cancel" onClick={onClose}>Cancelar</button>
              <button className="bk-confirm" onClick={handleNext}>Siguiente: Pago 💳</button>
            </div>
          </>
        )}

        {step === 2 && (
          <div className="payment-section">
            <h4 className="payment-title">Método de Pago</h4>
            <div className="payment-methods">
              <button className={`pay-method-btn ${method === 'CARD' ? 'active' : ''}`} onClick={() => setMethod('CARD')}>💳 Tarjeta</button>
              <button className={`pay-method-btn ${method === 'PAYPAL' ? 'active' : ''}`} onClick={() => setMethod('PAYPAL')}>🅿 PayPal</button>
            </div>

            {method === 'CARD' ? (
              <div className="card-form">
                <input type="text" placeholder="Número de Tarjeta" value={cardData.number} onChange={e => setCardData({...cardData, number: e.target.value})} />
                <input type="text" placeholder="Nombre en la Tarjeta" value={cardData.name} onChange={e => setCardData({...cardData, name: e.target.value})} />
                <div style={{ display: 'flex', gap: 10 }}>
                  <input type="text" placeholder="MM/YY" value={cardData.expiry} onChange={e => setCardData({...cardData, expiry: e.target.value})} />
                  <input type="password" placeholder="CVC" value={cardData.cvc} onChange={e => setCardData({...cardData, cvc: e.target.value})} />
                </div>
              </div>
            ) : (
              <div className="paypal-fake">
                <p>Serás redirigido a PayPal para confirmar el pago de <strong>{total}</strong>.</p>
                <div className="paypal-logo-fake">PayPal</div>
              </div>
            )}

            {error && <p className="bk-error">⚠ {error}</p>}
            
            <div className="bk-actions">
              <button className="bk-cancel" onClick={() => setStep(1)}>Atrás</button>
              <button className="bk-confirm" onClick={handleBook} disabled={loading}>
                {loading ? 'Procesando Pago...' : `Pagar ${total}`}
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="success-simulation">
            <div className="success-icon-anim">✔️</div>
            <h3>¡Pago Confirmado!</h3>
            <p>Tu reserva ha sido procesada exitosamente.</p>
            <div className="success-ticket-hint">Recibirás tu boleto digital por correo.</div>
          </div>
        )}
      </div>
    </div>
  );
};

// ── Hotel Booking Modal ──────────────────────────────────
const HotelBookingModal = ({ hotel, onClose, onFinish }) => {
  const [nights, setNights] = useState(1);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const total = nights * hotel.precio_noche;

  const handleBook = async () => {
    setLoading(true);
    await new Promise(r => setTimeout(r, 1500)); // Simulación
    setLoading(false);
    setStep(3);
    setTimeout(() => {
      onFinish();
      onClose();
    }, 2500);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="booking-modal" onClick={e => e.stopPropagation()}>
        <button className="bk-close" onClick={onClose}>&times;</button>
        
        {step === 1 && (
          <div className="bk-content">
            <div className="bk-header">
              <span className="bk-badge">Hotel</span>
              <h2>{hotel.nombre}</h2>
              <p>{hotel.ciudad}, {hotel.pais}</p>
            </div>
            
            <div className="bk-form">
              <label>Número de Noches</label>
              <div className="seats-selector">
                <button onClick={() => setNights(Math.max(1, nights - 1))}>-</button>
                <span>{nights}</span>
                <button onClick={() => setNights(nights + 1)}>+</button>
              </div>
            </div>

            <div className="bk-summary">
              <div className="summary-row"><span>Precio/Noche</span><span>${hotel.precio_noche}</span></div>
              <div className="summary-row total"><span>Total</span><span>${total}</span></div>
            </div>

            <button className="bk-next" onClick={() => setStep(2)}>Proceder al Pago</button>
          </div>
        )}

        {step === 2 && (
          <div className="bk-content">
            <div className="bk-header">
              <h2>Método de Pago</h2>
              <p>Simulación de cargo por ${total}</p>
            </div>
            <div className="card-form">
              <input type="text" placeholder="Número de Tarjeta" defaultValue="4242 4242 4242 4242" />
              <input type="text" placeholder="Nombre" defaultValue="JUAN CARLOS" />
            </div>
            <button className="bk-confirm" onClick={handleBook} disabled={loading}>
              {loading ? 'Procesando...' : 'Confirmar Reserva'}
            </button>
          </div>
        )}

        {step === 3 && (
          <div className="success-simulation">
            <div className="success-icon-anim">🏨</div>
            <h3>¡Reserva Exitosa!</h3>
            <p>Tu estancia en {hotel.nombre} ha sido confirmada.</p>
          </div>
        )}
      </div>
    </div>
  );
};

// ── Car Booking Modal ──────────────────────────────────
const CarBookingModal = ({ car, onClose, onFinish }) => {
  const [days, setDays] = useState(1);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const total = days * car.precio_dia;

  const handleBook = async () => {
    setLoading(true);
    await new Promise(r => setTimeout(r, 1500)); // Simulación
    setLoading(false);
    setStep(3);
    setTimeout(() => {
      onFinish();
      onClose();
    }, 2500);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="booking-modal" onClick={e => e.stopPropagation()}>
        <button className="bk-close" onClick={onClose}>&times;</button>
        
        {step === 1 && (
          <div className="bk-content">
            <div className="bk-header">
              <span className="bk-badge car">Vehículo</span>
              <h2>{car.marca} {car.modelo}</h2>
              <p>{car.tipo} · {car.transmision}</p>
            </div>
            
            <div className="bk-form">
              <label>Días de Alquiler</label>
              <div className="seats-selector">
                <button onClick={() => setDays(Math.max(1, days - 1))}>-</button>
                <span>{days}</span>
                <button onClick={() => setDays(days + 1)}>+</button>
              </div>
            </div>

            <div className="bk-summary">
              <div className="summary-row"><span>Precio/Día</span><span>${car.precio_dia}</span></div>
              <div className="summary-row total"><span>Total</span><span>${total}</span></div>
            </div>

            <button className="bk-next" onClick={() => setStep(2)}>Proceder al Pago</button>
          </div>
        )}

        {step === 2 && (
          <div className="bk-content">
            <div className="bk-header">
              <h2>Confirmar Alquiler</h2>
              <p>Depósito de garantía incluido en el total de ${total}</p>
            </div>
            <div className="card-form">
              <input type="text" placeholder="Licencia de Conducir" defaultValue="ABC123456" />
              <input type="text" placeholder="Número de Tarjeta" defaultValue="4242 4242 4242 4242" />
            </div>
            <button className="bk-confirm" onClick={handleBook} disabled={loading}>
              {loading ? 'Procesando...' : 'Confirmar Alquiler'}
            </button>
          </div>
        )}

        {step === 3 && (
          <div className="success-simulation">
            <div className="success-icon-anim">🚗</div>
            <h3>¡Alquiler Confirmado!</h3>
            <p>Tu {car.marca} te espera en la ciudad de {car.ciudad}.</p>
          </div>
        )}
      </div>
    </div>
  );
};

// ── Success Toast ────────────────────────────────────────
const Toast = ({ message, onClose }) => {
  useEffect(() => {
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div className="toast">
      <span>✅</span>
      <span>{message}</span>
    </div>
  );
};

// ── Home ─────────────────────────────────────────────────
const Home = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedFlight, setSelectedFlight] = useState(null);
  const [selectedHotel, setSelectedHotel] = useState(null);
  const [selectedCar, setSelectedCar] = useState(null);
  const [toast, setToast] = useState('');
  const [search, setSearch] = useState('');
  const [date, setDate] = useState('');
  const [type, setType] = useState('ALL');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [activeTab, setActiveTab] = useState('Vuelos'); // Vuelos, Hoteles, Carros
  const [hotels, setHotels] = useState([]);
  const [cars, setCars] = useState([]);

  const fetchData = useCallback(async () => {
    try {
      const [f, h, c] = await Promise.all([
        api.get('/api/flights'),
        api.get('/api/hotels'),
        api.get('/api/cars')
      ]);
      setFlights(f.data);
      setHotels(h.data);
      setCars(c.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleLogout = () => { logout(); navigate('/login'); };

  const handleBookingSuccess = () => {
    setSelectedFlight(null);
    setToast('¡Reserva confirmada exitosamente! 🎉');
    fetchData(); // refresh
  };

  const filteredFlights = flights.filter(f => {
    const matchesSearch = 
      f.origen.toLowerCase().includes(search.toLowerCase()) ||
      f.destino.toLowerCase().includes(search.toLowerCase()) ||
      f.aerolinea?.toLowerCase().includes(search.toLowerCase()) ||
      f.numero_vuelo?.toLowerCase().includes(search.toLowerCase()) ||
      f.ciudad_origen?.toLowerCase().includes(search.toLowerCase()) ||
      f.ciudad_destino?.toLowerCase().includes(search.toLowerCase()) ||
      f.pais_origen?.toLowerCase().includes(search.toLowerCase()) ||
      f.pais_destino?.toLowerCase().includes(search.toLowerCase());

    const matchesDate = !date || f.fecha_salida.startsWith(date);
    const matchesType = type === 'ALL' || f.tipo_vuelo === type;
    const matchesMinPrice = !minPrice || Number(f.precio) >= Number(minPrice);
    const matchesMaxPrice = !maxPrice || Number(f.precio) <= Number(maxPrice);

    return matchesSearch && matchesDate && matchesType && matchesMinPrice && matchesMaxPrice;
  });

  const filteredHotels = hotels.filter(h => {
    const matchesSearch = 
      h.nombre.toLowerCase().includes(search.toLowerCase()) ||
      h.ciudad.toLowerCase().includes(search.toLowerCase());
    const matchesMinPrice = !minPrice || Number(h.precio_noche) >= Number(minPrice);
    const matchesMaxPrice = !maxPrice || Number(h.precio_noche) <= Number(maxPrice);
    return matchesSearch && matchesMinPrice && matchesMaxPrice;
  });

  const filteredCars = cars.filter(c => {
    const matchesSearch = 
      c.marca.toLowerCase().includes(search.toLowerCase()) ||
      c.modelo.toLowerCase().includes(search.toLowerCase()) ||
      c.ciudad.toLowerCase().includes(search.toLowerCase());
    const matchesMinPrice = !minPrice || Number(c.precio_dia) >= Number(minPrice);
    const matchesMaxPrice = !maxPrice || Number(c.precio_dia) <= Number(maxPrice);
    return matchesSearch && matchesMinPrice && matchesMaxPrice;
  });

  const initials = user?.nombre
    ? user.nombre.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
    : 'U';

  return (
    <div className="home-dashboard">
      {/* ── Navbar ── */}
      <nav className="navbar">
        <div className="logo"><span>✈</span> SKYLINE AIRWAYS</div>
        <div className="nav-user">
          {user?.rol === 'ADMINISTRADOR' && (
            <button onClick={() => navigate('/admin')} className="admin-nav-btn">⚙ Admin</button>
          )}
          <div className="user-info">
            <span className="user-name">{user?.nombre}</span>
            <span className="user-rol">{user?.rol}</span>
          </div>
          <div className="user-avatar">{initials}</div>
          <button onClick={handleLogout} className="logout-btn">Salir</button>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="hero-section">
        <h1>Tu próximo destino te espera ✈</h1>
        <p>Encuentra los mejores vuelos y reserva con un solo clic.</p>
        <div className="search-engine-card">
          <div className="se-tabs">
            <button className={`se-tab ${activeTab === 'Vuelos' ? 'active' : ''}`} onClick={() => setActiveTab('Vuelos')}>✈ Vuelos</button>
            <button className={`se-tab ${activeTab === 'Hoteles' ? 'active' : ''}`} onClick={() => setActiveTab('Hoteles')}>🏨 Hoteles</button>
            <button className={`se-tab ${activeTab === 'Carros' ? 'active' : ''}`} onClick={() => setActiveTab('Carros')}>🚗 Autos</button>
          </div>
          
          <div className="se-filters">
            <div className="se-field main">
              <label><span className="se-icon">📍</span> {activeTab === 'Vuelos' ? 'Destino o Aerolínea' : activeTab === 'Hoteles' ? 'Nombre o Ciudad' : 'Marca o Ciudad'}</label>
              <input 
                type="text" 
                placeholder={activeTab === 'Vuelos' ? 'Ej: Madrid, Tokio, Emirates...' : activeTab === 'Hoteles' ? 'Ej: Grand Plaza, Madrid...' : 'Ej: Tesla, Toyota, París...'}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {activeTab === 'Vuelos' && (
              <div className="se-field">
                <label><span className="se-icon">📅</span> Fecha de Salida</label>
                <input 
                  type="date" 
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>
            )}

            {activeTab === 'Vuelos' && (
              <div className="se-field">
                <label><span className="se-icon">🛂</span> Tipo de Vuelo</label>
                <select value={type} onChange={(e) => setType(e.target.value)}>
                  <option value="ALL">Cualquiera</option>
                  <option value="NACIONAL">Nacional</option>
                  <option value="INTERNACIONAL">Internacional</option>
                </select>
              </div>
            )}

            <div className="se-field price">
              <label><span className="se-icon">💰</span> {activeTab === 'Vuelos' ? 'Presupuesto' : activeTab === 'Hoteles' ? 'Precio/Noche' : 'Precio/Día'}</label>
              <div className="se-price-range">
                <input type="number" placeholder="Min" value={minPrice} onChange={e => setMinPrice(e.target.value)} />
                <input type="number" placeholder="Max" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} />
              </div>
            </div>

            <div className="se-actions">
              <button className="se-btn-search" onClick={() => console.log('Buscando...')}>Buscar {activeTab}</button>
              <button className="se-btn-clear" onClick={() => { setSearch(''); setDate(''); setType('ALL'); setMinPrice(''); setMaxPrice(''); }}>
                Limpiar
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats ── */}
      <div className="stats-bar">
        <div className="stat-item">
          <span className="stat-value">{activeTab === 'Vuelos' ? filteredFlights.length : activeTab === 'Hoteles' ? filteredHotels.length : filteredCars.length}</span>
          <span className="stat-label">{activeTab} encontrados</span>
        </div>
        <div className="stat-item">
          <span className="stat-value">120+</span>
          <span className="stat-label">Destinos</span>
        </div>
        <div className="stat-item">
          <span className="stat-value">98%</span>
          <span className="stat-label">Satisfacción</span>
        </div>
      </div>

      {/* ── Main ── */}
      <main className="main-content">
        <div className="section-header">
          <h2 className="section-title">
            {activeTab} Disponibles <span className="badge">{activeTab === 'Vuelos' ? filteredFlights.length : activeTab === 'Hoteles' ? filteredHotels.length : filteredCars.length}</span>
          </h2>
        </div>

        {loading ? (
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <p>Buscando las mejores opciones para ti...</p>
          </div>
        ) : (
          <div className="flights-grid">
            {activeTab === 'Vuelos' && filteredFlights.map(flight => (
              <div key={flight.id_vuelo} className="flight-card">
                <div className="flight-header">
                  <div className="flight-id-box">
                    <span className="flight-id">{flight.numero_vuelo || `SK-${flight.id_vuelo}`}</span>
                    <span className="flight-airline">{flight.aerolinea || 'Skyline Airways'}</span>
                  </div>
                  <span className="flight-price">
                    ${Number(flight.precio).toLocaleString()} <span>USD</span>
                  </span>
                </div>

                <div className="route">
                  <div className="city">
                    <span className="city-code">{flight.origen.substring(0, 3).toUpperCase()}</span>
                    <span className="city-name">{flight.ciudad_origen || flight.origen}</span>
                  </div>
                  <div className="route-line">
                    <span className="plane-icon">✈</span>
                    <div className="route-line-bar"></div>
                    <span className="flight-status-mini">{flight.estado_vuelo}</span>
                  </div>
                  <div className="city dest">
                    <span className="city-code">{flight.destino.substring(0, 3).toUpperCase()}</span>
                    <span className="city-name">{flight.ciudad_destino || flight.destino}</span>
                  </div>
                </div>

                <div className="flight-details">
                  <div className="detail-item">
                    <span>Salida</span>
                    <strong>{new Date(flight.fecha_salida).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })} · {new Date(flight.fecha_salida).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</strong>
                  </div>
                  <div className="detail-item">
                    <span>Disponibilidad</span>
                    <strong className={flight.asientos_disponibles <= 10 ? 'seats-low' : ''}>
                      {flight.asientos_disponibles <= 10
                        ? `⚠ ${flight.asientos_disponibles} Libres`
                        : `${flight.asientos_disponibles} Asientos`}
                    </strong>
                  </div>
                </div>

                <button
                  className="book-btn"
                  disabled={flight.asientos_disponibles === 0 || flight.estado_vuelo === 'CANCELADO'}
                  onClick={() => setSelectedFlight(flight)}
                >
                  {flight.estado_vuelo === 'CANCELADO' ? '🚫 Vuelo Cancelado' : 
                   flight.asientos_disponibles === 0 ? '🚫 Agotado' : 'Reservar ahora'}
                </button>
              </div>
            ))}

            {activeTab === 'Hoteles' && filteredHotels.map(hotel => (
              <div key={hotel.id_hotel} className="flight-card">
                <img src={hotel.imagen_url} alt={hotel.nombre} style={{ width: '100%', height: 180, objectFit: 'cover', borderRadius: 12, marginBottom: 16 }} />
                <div className="flight-header">
                  <div className="flight-id-box">
                    <span className="flight-id">{'★'.repeat(hotel.estrellas)}</span>
                    <span className="flight-airline">{hotel.ciudad}, {hotel.pais}</span>
                  </div>
                  <span className="flight-price">${Number(hotel.precio_noche).toLocaleString()} <span style={{fontSize: '0.7rem'}}>Noche</span></span>
                </div>
                <h3 style={{ margin: '12px 0 8px', fontSize: '1.2rem', fontWeight: 800 }}>{hotel.nombre}</h3>
                <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: 20, lineHeight: 1.5 }}>{hotel.descripcion}</p>
                <button className="book-btn" onClick={() => setSelectedHotel(hotel)}>Ver Disponibilidad</button>
              </div>
            ))}

            {activeTab === 'Carros' && filteredCars.map(car => (
              <div key={car.id_carro} className="flight-card">
                <img src={car.imagen_url} alt={car.modelo} style={{ width: '100%', height: 180, objectFit: 'cover', borderRadius: 12, marginBottom: 16 }} />
                <div className="flight-header">
                  <div className="flight-id-box">
                    <span className="flight-id">{car.tipo}</span>
                    <span className="flight-airline">{car.marca} · {car.transmision}</span>
                  </div>
                  <span className="flight-price">${Number(car.precio_dia).toLocaleString()} <span style={{fontSize: '0.7rem'}}>Día</span></span>
                </div>
                <h3 style={{ margin: '12px 0 8px', fontSize: '1.2rem', fontWeight: 800 }}>{car.modelo}</h3>
                <div className="flight-details" style={{ marginBottom: 20 }}>
                  <div className="detail-item"><span>Capacidad</span><strong>{car.pasajeros} Personas</strong></div>
                  <div className="detail-item"><span>Ciudad</span><strong>{car.ciudad}</strong></div>
                </div>
                <button className="book-btn" onClick={() => setSelectedCar(car)}>Alquilar Vehículo</button>
              </div>
            ))}

            {(activeTab === 'Vuelos' ? filteredFlights.length : activeTab === 'Hoteles' ? filteredHotels.length : filteredCars.length) === 0 && (
              <div className="loading-state" style={{ gridColumn: '1 / -1' }}>
                <p style={{ fontSize: '2rem' }}>🔍</p>
                <p>No se encontraron {activeTab.toLowerCase()} que coincidan con tu búsqueda.</p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* ── Booking Modal ── */}
      {selectedFlight && (
        <BookingModal
          flight={selectedFlight}
          user={user}
          onClose={() => setSelectedFlight(null)}
          onSuccess={handleBookingSuccess}
        />
      )}

      {selectedHotel && (
        <HotelBookingModal 
          hotel={selectedHotel}
          onClose={() => setSelectedHotel(null)}
          onFinish={() => setToast('¡Hotel reservado con éxito!')}
        />
      )}

      {selectedCar && (
        <CarBookingModal 
          car={selectedCar}
          onClose={() => setSelectedCar(null)}
          onFinish={() => setToast('¡Vehículo alquilado con éxito!')}
        />
      )}

      {/* ── Toast ── */}
      {toast && <Toast message={toast} onClose={() => setToast('')} />}
    </div>
  );
};

export default Home;
