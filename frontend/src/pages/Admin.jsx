import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import './Admin.css';

// ── Helpers ─────────────────────────────────────────────
const toDatetimeLocal = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const tzoffset = date.getTimezoneOffset() * 60000; 
  const localISOTime = (new Date(date.getTime() - tzoffset)).toISOString().slice(0, 16);
  return localISOTime;
};

const StatusBadge = ({ status }) => (
  <span className={`status-badge ${status}`}>{status}</span>
);

const SeatsBar = ({ available, total = 200 }) => {
  const pct = Math.min(100, Math.round((available / total) * 100));
  const color = available <= 10 ? '#ef4444' : available <= 30 ? '#f59e0b' : '#22c55e';
  return (
    <div style={{ width: '100%' }}>
      <div style={{ height: 6, background: '#e2e8f0', borderRadius: 10, overflow: 'hidden' }}>
        <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: 10 }} />
      </div>
      <div style={{ marginTop: 4, fontSize: '0.75rem', fontWeight: 800, color, textAlign: 'right' }}>{available} LIBRES</div>
    </div>
  );
};

// ── Modal Vuelo REFINED ─────────────────────────────────
const FlightModal = ({ flight, onClose, onSaved }) => {
  const isEdit = !!flight?.id_vuelo;
  const [form, setForm] = useState({
    numero_vuelo: flight?.numero_vuelo || '',
    aerolinea: flight?.aerolinea || '',
    origen: flight?.origen || '',
    ciudad_origen: flight?.ciudad_origen || '',
    pais_origen: flight?.pais_origen || '',
    destino: flight?.destino || '',
    ciudad_destino: flight?.ciudad_destino || '',
    pais_destino: flight?.pais_destino || '',
    terminal: flight?.terminal || '',
    puerta_embarque: flight?.puerta_embarque || '',
    fecha_salida: toDatetimeLocal(flight?.fecha_salida),
    fecha_llegada: toDatetimeLocal(flight?.fecha_llegada),
    duracion_estimada: flight?.duracion_estimada || '',
    tipo_vuelo: flight?.tipo_vuelo || 'INTERNACIONAL',
    estado_vuelo: flight?.estado_vuelo || 'PROGRAMADO',
    precio: flight?.precio || '',
    asientos_disponibles: flight?.asientos_disponibles || '',
  });
  const [saving, setSaving] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const save = async () => {
    setSaving(true);
    try {
      isEdit
        ? await api.put(`/api/admin/flights/${flight.id_vuelo}`, form)
        : await api.post('/api/admin/flights', form);
      onSaved();
    } catch (e) {
      alert('Error al guardar el vuelo. Revisa los campos.');
    } finally { setSaving(false); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={e => e.stopPropagation()}>
        <div className="modal-header-prof">
          <h3>{isEdit ? 'Editar Vuelo' : 'Crear Nuevo Vuelo'}</h3>
          <button className="btn-cancel-prof" style={{ padding: 0, fontSize: '1.5rem' }} onClick={onClose}>&times;</button>
        </div>

        <div className="modal-body-prof">
          <div className="section-tag">✈️ Identificación</div>
          <div className="form-grid-prof">
            <div className="form-group-prof">
              <label>Número de Vuelo</label>
              <input type="text" value={form.numero_vuelo} onChange={e => set('numero_vuelo', e.target.value)} placeholder="SK-101" />
            </div>
            <div className="form-group-prof">
              <label>Aerolínea</label>
              <input type="text" value={form.aerolinea} onChange={e => set('aerolinea', e.target.value)} placeholder="Skyline" />
            </div>
            <div className="form-group-prof">
              <label>Tipo</label>
              <select value={form.tipo_vuelo} onChange={e => set('tipo_vuelo', e.target.value)}>
                <option value="NACIONAL">Nacional</option>
                <option value="INTERNACIONAL">Internacional</option>
              </select>
            </div>
            <div className="form-group-prof">
              <label>Estado</label>
              <select value={form.estado_vuelo} onChange={e => set('estado_vuelo', e.target.value)}>
                <option value="PROGRAMADO">Programado</option>
                <option value="EN_VUELO">En Vuelo</option>
                <option value="RETRASADO">Retrasado</option>
                <option value="CANCELADO">Cancelado</option>
                <option value="FINALIZADO">Finalizado</option>
              </select>
            </div>
          </div>

          <div className="section-tag">📍 Origen y Destino</div>
          <div className="form-grid-prof">
            <div className="form-group-prof">
              <label>Origen (IATA)</label>
              <input type="text" value={form.origen} onChange={e => set('origen', e.target.value)} placeholder="MEX" />
            </div>
            <div className="form-group-prof">
              <label>Ciudad Origen</label>
              <input type="text" value={form.ciudad_origen} onChange={e => set('ciudad_origen', e.target.value)} />
            </div>
            <div className="form-group-prof">
              <label>Destino (IATA)</label>
              <input type="text" value={form.destino} onChange={e => set('destino', e.target.value)} placeholder="JFK" />
            </div>
            <div className="form-group-prof">
              <label>Ciudad Destino</label>
              <input type="text" value={form.ciudad_destino} onChange={e => set('ciudad_destino', e.target.value)} />
            </div>
          </div>

          <div className="section-tag">📅 Programación</div>
          <div className="form-grid-prof">
            <div className="form-group-prof full">
              <label>Salida</label>
              <input type="datetime-local" value={form.fecha_salida} onChange={e => set('fecha_salida', e.target.value)} />
            </div>
            <div className="form-group-prof full">
              <label>Llegada</label>
              <input type="datetime-local" value={form.fecha_llegada} onChange={e => set('fecha_llegada', e.target.value)} />
            </div>
          </div>

          <div className="section-tag">💰 Comercial</div>
          <div className="form-grid-prof">
            <div className="form-group-prof">
              <label>Precio (USD)</label>
              <input type="number" value={form.precio} onChange={e => set('precio', e.target.value)} />
            </div>
            <div className="form-group-prof">
              <label>Asientos</label>
              <input type="number" value={form.asientos_disponibles} onChange={e => set('asientos_disponibles', e.target.value)} />
            </div>
          </div>
        </div>

        <div className="modal-footer-prof">
          <button className="btn-cancel-prof" onClick={onClose}>Cancelar</button>
          <button className="btn-save-prof" onClick={save} disabled={saving}>
            {saving ? 'Guardando...' : isEdit ? 'Actualizar' : 'Crear Vuelo'}
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Modal Hotel ──────────────────────────────────────────
const HotelModal = ({ hotel, onClose, onSaved }) => {
  const isEdit = !!hotel?.id_hotel;
  const [form, setForm] = useState({
    nombre: hotel?.nombre || '',
    ciudad: hotel?.ciudad || '',
    pais: hotel?.pais || '',
    estrellas: hotel?.estrellas || 3,
    precio_noche: hotel?.precio_noche || '',
    descripcion: hotel?.descripcion || '',
    imagen_url: hotel?.imagen_url || '',
  });
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const save = async () => {
    setSaving(true);
    try {
      isEdit
        ? await api.put(`/api/admin/hotels/${hotel.id_hotel}`, form)
        : await api.post('/api/admin/hotels', form);
      onSaved();
    } catch (e) { alert('Error al guardar el hotel.'); }
    finally { setSaving(false); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={e => e.stopPropagation()}>
        <div className="modal-header-prof">
          <h3>{isEdit ? 'Editar Hotel' : 'Registrar Hotel'}</h3>
          <button className="btn-cancel-prof" style={{ padding: 0, fontSize: '1.5rem' }} onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body-prof">
          <div className="form-grid-prof">
            <div className="form-group-prof full">
              <label>Nombre del Hotel</label>
              <input type="text" value={form.nombre} onChange={e => set('nombre', e.target.value)} />
            </div>
            <div className="form-group-prof">
              <label>Ciudad</label>
              <input type="text" value={form.ciudad} onChange={e => set('ciudad', e.target.value)} />
            </div>
            <div className="form-group-prof">
              <label>País</label>
              <input type="text" value={form.pais} onChange={e => set('pais', e.target.value)} />
            </div>
            <div className="form-group-prof">
              <label>Estrellas</label>
              <select value={form.estrellas} onChange={e => set('estrellas', e.target.value)}>
                <option value="1">1 Estrella</option>
                <option value="2">2 Estrellas</option>
                <option value="3">3 Estrellas</option>
                <option value="4">4 Estrellas</option>
                <option value="5">5 Estrellas</option>
              </select>
            </div>
            <div className="form-group-prof">
              <label>Precio Noche (USD)</label>
              <input type="number" value={form.precio_noche} onChange={e => set('precio_noche', e.target.value)} />
            </div>
            <div className="form-group-prof full">
              <label>Descripción</label>
              <textarea value={form.descripcion} onChange={e => set('descripcion', e.target.value)} style={{ padding: 12, borderRadius: 12, border: '1.5px solid #e2e8f0', minHeight: 80 }} />
            </div>
            <div className="form-group-prof full">
              <label>Imagen URL</label>
              <input type="text" value={form.imagen_url} onChange={e => set('imagen_url', e.target.value)} />
            </div>
          </div>
        </div>
        <div className="modal-footer-prof">
          <button className="btn-cancel-prof" onClick={onClose}>Cancelar</button>
          <button className="btn-save-prof" onClick={save} disabled={saving}>{saving ? 'Guardando...' : 'Guardar Hotel'}</button>
        </div>
      </div>
    </div>
  );
};

// ── Modal Carro ──────────────────────────────────────────
const CarModal = ({ car, onClose, onSaved }) => {
  const isEdit = !!car?.id_carro;
  const [form, setForm] = useState({
    marca: car?.marca || '',
    modelo: car?.modelo || '',
    tipo: car?.tipo || 'SUV',
    transmision: car?.transmision || 'Automático',
    precio_dia: car?.precio_dia || '',
    pasajeros: car?.pasajeros || 5,
    ciudad: car?.ciudad || '',
    imagen_url: car?.imagen_url || '',
  });
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const save = async () => {
    setSaving(true);
    try {
      isEdit
        ? await api.put(`/api/admin/cars/${car.id_carro}`, form)
        : await api.post('/api/admin/cars', form);
      onSaved();
    } catch (e) { alert('Error al guardar el vehículo.'); }
    finally { setSaving(false); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={e => e.stopPropagation()}>
        <div className="modal-header-prof">
          <h3>{isEdit ? 'Editar Vehículo' : 'Registrar Vehículo'}</h3>
          <button className="btn-cancel-prof" style={{ padding: 0, fontSize: '1.5rem' }} onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body-prof">
          <div className="form-grid-prof">
            <div className="form-group-prof">
              <label>Marca</label>
              <input type="text" value={form.marca} onChange={e => set('marca', e.target.value)} />
            </div>
            <div className="form-group-prof">
              <label>Modelo</label>
              <input type="text" value={form.modelo} onChange={e => set('modelo', e.target.value)} />
            </div>
            <div className="form-group-prof">
              <label>Tipo</label>
              <select value={form.tipo} onChange={e => set('tipo', e.target.value)}>
                <option value="Compacto">Compacto</option>
                <option value="SUV">SUV</option>
                <option value="Lujo">Lujo</option>
                <option value="Deportivo">Deportivo</option>
              </select>
            </div>
            <div className="form-group-prof">
              <label>Transmisión</label>
              <select value={form.transmision} onChange={e => set('transmision', e.target.value)}>
                <option value="Manual">Manual</option>
                <option value="Automático">Automático</option>
              </select>
            </div>
            <div className="form-group-prof">
              <label>Precio Día (USD)</label>
              <input type="number" value={form.precio_dia} onChange={e => set('precio_dia', e.target.value)} />
            </div>
            <div className="form-group-prof">
              <label>Pasajeros</label>
              <input type="number" value={form.pasajeros} onChange={e => set('pasajeros', e.target.value)} />
            </div>
            <div className="form-group-prof">
              <label>Ciudad</label>
              <input type="text" value={form.ciudad} onChange={e => set('ciudad', e.target.value)} />
            </div>
            <div className="form-group-prof full">
              <label>Imagen URL</label>
              <input type="text" value={form.imagen_url} onChange={e => set('imagen_url', e.target.value)} />
            </div>
          </div>
        </div>
        <div className="modal-footer-prof">
          <button className="btn-cancel-prof" onClick={onClose}>Cancelar</button>
          <button className="btn-save-prof" onClick={save} disabled={saving}>{saving ? 'Guardando...' : 'Guardar Vehículo'}</button>
        </div>
      </div>
    </div>
  );
};

// ── Admin Dashboard ─────────────────────────────────────
const Admin = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [flights, setFlights] = useState([]);
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [flightModal, setFlightModal] = useState(null);
  const [hotelModal, setHotelModal] = useState(null);
  const [carModal, setCarModal] = useState(null);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [s, f, u, b, h, c] = await Promise.all([
        api.get('/api/admin/stats'),
        api.get('/api/flights'),
        api.get('/api/admin/users'),
        api.get('/api/admin/bookings'),
        api.get('/api/hotels'),
        api.get('/api/cars'),
      ]);
      setStats(s.data);
      setFlights(f.data);
      setUsers(u.data);
      setBookings(b.data);
      setHotels(h.data);
      setCars(c.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleLogout = () => { logout(); navigate('/login'); };

  const deleteFlight = async (id) => {
    if (!confirm('¿Eliminar este vuelo?')) return;
    await api.delete(`/api/admin/flights/${id}`);
    load();
  };

  const deleteHotel = async (id) => {
    if (!confirm('¿Eliminar este hotel?')) return;
    await api.delete(`/api/admin/hotels/${id}`);
    load();
  };

  const deleteCar = async (id) => {
    if (!confirm('¿Eliminar este vehículo?')) return;
    await api.delete(`/api/admin/cars/${id}`);
    load();
  };

  const updateBooking = async (id, estado) => {
    await api.put(`/api/admin/bookings/${id}/status`, { estado });
    load();
  };

  const filteredFlights = flights.filter(f => 
    f.numero_vuelo?.toLowerCase().includes(search.toLowerCase()) ||
    f.origen?.toLowerCase().includes(search.toLowerCase()) ||
    f.destino?.toLowerCase().includes(search.toLowerCase())
  );

  const filteredHotels = hotels.filter(h =>
    h.nombre?.toLowerCase().includes(search.toLowerCase()) ||
    h.ciudad?.toLowerCase().includes(search.toLowerCase())
  );

  const filteredCars = cars.filter(c =>
    c.marca?.toLowerCase().includes(search.toLowerCase()) ||
    c.modelo?.toLowerCase().includes(search.toLowerCase()) ||
    c.ciudad?.toLowerCase().includes(search.toLowerCase())
  );

  const TABS = [
    { id: 'overview', label: 'Dashboard', icon: '📊' },
    { id: 'flights', label: 'Vuelos', icon: '✈️' },
    { id: 'hotels', label: 'Hoteles', icon: '🏨' },
    { id: 'cars', label: 'Carros', icon: '🚗' },
    { id: 'users', label: 'Clientes', icon: '👥' },
    { id: 'bookings', label: 'Reservas', icon: '🎫' },
  ];

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="sidebar-logo"><span>✈️</span> SKYLINE</div>
        <nav className="sidebar-nav">
          {TABS.map(t => (
            <button key={t.id} className={`sidebar-btn ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
              {t.icon} {t.label}
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <button className="sidebar-back-btn logout" onClick={handleLogout}>Cerrar Sesión</button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <h1>{TABS.find(t => t.id === tab)?.label}</h1>
          <div className="admin-user-pill">
            <div className="user-avatar-sm">{user?.nombre?.charAt(0)}</div>
            <span>{user?.nombre}</span>
          </div>
        </header>

        <div className="admin-content">
          {tab === 'overview' && (
            <>
              <div className="stats-grid">
                <div className="stat-card blue"><div className="stat-icon">👥</div><div className="stat-info"><span>Clientes</span><strong>{stats?.totalUsers}</strong></div></div>
                <div className="stat-card purple"><div className="stat-icon">✈️</div><div className="stat-info"><span>Vuelos</span><strong>{stats?.totalFlights}</strong></div></div>
                <div className="stat-card green"><div className="stat-icon">🏨</div><div className="stat-info"><span>Hoteles</span><strong>{stats?.totalHotels}</strong></div></div>
                <div className="stat-card orange"><div className="stat-icon">🚗</div><div className="stat-info"><span>Carros</span><strong>{stats?.totalCars}</strong></div></div>
              </div>

              <div className="table-card">
                <div style={{ padding: 24, fontWeight: 800 }}>Últimas Reservas</div>
                <table className="table-prof">
                  <thead><tr><th>Ref</th><th>Pasajero</th><th>Vuelo</th><th>Estado</th></tr></thead>
                  <tbody>
                    {bookings.slice(0, 5).map(b => (
                      <tr key={b.id_reserva}>
                        <td className="td-prof">#{b.id_reserva}</td>
                        <td className="td-prof">{b.User?.nombre}</td>
                        <td className="td-prof">{b.Flight?.origen} ➔ {b.Flight?.destino}</td>
                        <td className="td-prof"><span className={`badge-status ${b.estado}`}>{b.estado}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {tab === 'flights' && (
            <div className="flights-section">
              <div className="flights-header">
                <h3>Gestión de Flota</h3>
                <div className="flights-actions">
                  <div className="search-box-prof">
                    <span className="search-icon-prof">🔍</span>
                    <input 
                      type="text" 
                      placeholder="Buscar número, origen o destino..." 
                      value={search} 
                      onChange={e => setSearch(e.target.value)} 
                      className="search-input-prof" 
                    />
                  </div>
                  <button className="btn-add-flight-prof" onClick={() => setFlightModal({})}>+ Crear Vuelo</button>
                </div>
              </div>

              <div className="admin-flights-grid">
                {filteredFlights.map(f => (
                  <div key={f.id_vuelo} className="flight-admin-card">
                    <div className="fac-top">
                      <div className="fac-id-box">
                        <span className="fac-number">{f.numero_vuelo}</span>
                        <span className="fac-airline">{f.aerolinea}</span>
                      </div>
                      <StatusBadge status={f.estado_vuelo} />
                    </div>

                    <div className="fac-route">
                      <div className="fac-city"><strong>{f.origen}</strong><small>{f.ciudad_origen}</small></div>
                      <div className="fac-plane">
                        <span className="fac-plane-icon">✈️</span>
                        <div className="fac-line"></div>
                        <span style={{ fontSize: '0.6rem', fontWeight: 800, color: '#2563eb', marginTop: 15 }}>{f.tipo_vuelo}</span>
                      </div>
                      <div className="fac-city right"><strong>{f.destino}</strong><small>{f.ciudad_destino}</small></div>
                    </div>

                    <div className="fac-times">
                      <div className="fac-time-item"><span>Salida</span><strong>{new Date(f.fecha_salida).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</strong></div>
                      <div className="fac-time-item right"><span>Llegada</span><strong>{new Date(f.fecha_llegada).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</strong></div>
                    </div>

                    <div className="fac-bottom">
                      <div className="fac-price">${Number(f.precio).toLocaleString()}</div>
                      <div className="fac-seats"><SeatsBar available={f.asientos_disponibles} /></div>
                    </div>

                    <div className="fac-actions">
                      <button className="fac-btn-edit" onClick={() => setFlightModal(f)}>Editar</button>
                      <button className="fac-btn-del" onClick={() => deleteFlight(f.id_vuelo)}>🗑️</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'hotels' && (
            <div className="flights-section">
              <div className="flights-header">
                <h3>Gestión de Hoteles</h3>
                <div className="flights-actions">
                  <input type="text" placeholder="Buscar hotel..." value={search} onChange={e => setSearch(e.target.value)} className="search-input-prof" />
                  <button className="btn-add-flight-prof" onClick={() => setHotelModal({})}>+ Añadir Hotel</button>
                </div>
              </div>
              <div className="table-card">
                <table className="table-prof">
                  <thead><tr><th>ID</th><th>Nombre</th><th>Ciudad</th><th>Precio/Noche</th><th>Acciones</th></tr></thead>
                  <tbody>
                    {filteredHotels.map(h => (
                      <tr key={h.id_hotel}>
                        <td className="td-prof">#{h.id_hotel}</td>
                        <td className="td-prof">{h.nombre} {'★'.repeat(h.estrellas)}</td>
                        <td className="td-prof">{h.ciudad}</td>
                        <td className="td-prof">${h.precio_noche}</td>
                        <td className="td-prof">
                          <button className="fac-btn-edit" onClick={() => setHotelModal(h)}>Editar</button>
                          <button className="fac-btn-del" onClick={() => deleteHotel(h.id_hotel)}>🗑️</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'cars' && (
            <div className="flights-section">
              <div className="flights-header">
                <h3>Gestión de Vehículos</h3>
                <div className="flights-actions">
                  <input type="text" placeholder="Buscar vehículo..." value={search} onChange={e => setSearch(e.target.value)} className="search-input-prof" />
                  <button className="btn-add-flight-prof" onClick={() => setCarModal({})}>+ Añadir Vehículo</button>
                </div>
              </div>
              <div className="table-card">
                <table className="table-prof">
                  <thead><tr><th>ID</th><th>Marca/Modelo</th><th>Tipo</th><th>Precio/Día</th><th>Acciones</th></tr></thead>
                  <tbody>
                    {filteredCars.map(c => (
                      <tr key={c.id_carro}>
                        <td className="td-prof">#{c.id_carro}</td>
                        <td className="td-prof">{c.marca} {c.modelo}</td>
                        <td className="td-prof">{c.tipo} ({c.transmision})</td>
                        <td className="td-prof">${c.precio_dia}</td>
                        <td className="td-prof">
                          <button className="fac-btn-edit" onClick={() => setCarModal(c)}>Editar</button>
                          <button className="fac-btn-del" onClick={() => deleteCar(c.id_carro)}>🗑️</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'users' && (
            <div className="table-card">
              <table className="table-prof">
                <thead><tr><th>ID</th><th>Nombre</th><th>Email</th><th>Rol</th></tr></thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id_usuario}>
                      <td className="td-prof">#{u.id_usuario}</td>
                      <td className="td-prof">{u.nombre}</td>
                      <td className="td-prof">{u.correo}</td>
                      <td className="td-prof"><strong>{u.rol}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'bookings' && (
            <div className="table-card">
              <table className="table-prof">
                <thead><tr><th>ID</th><th>Usuario</th><th>Vuelo</th><th>Asientos</th><th>Estado</th><th>Acción</th></tr></thead>
                <tbody>
                  {bookings.map(b => (
                    <tr key={b.id_reserva}>
                      <td className="td-prof">#{b.id_reserva}</td>
                      <td className="td-prof">{b.User?.nombre}</td>
                      <td className="td-prof">{b.Flight?.numero_vuelo}</td>
                      <td className="td-prof">{b.cantidad_asientos}</td>
                      <td className="td-prof"><span className={`badge-status ${b.estado}`}>{b.estado}</span></td>
                      <td className="td-prof">
                        {b.estado === 'PENDIENTE' && (
                          <button className="btn-save-prof" style={{ padding: '6px 12px', fontSize: '0.8rem' }} onClick={() => updateBooking(b.id_reserva, 'CONFIRMADA')}>Confirmar</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {flightModal && (
        <FlightModal 
          flight={flightModal.id_vuelo ? flightModal : null} 
          onClose={() => setFlightModal(null)} 
          onSaved={() => { setFlightModal(null); load(); }} 
        />
      )}

      {hotelModal && (
        <HotelModal 
          hotel={hotelModal.id_hotel ? hotelModal : null} 
          onClose={() => setHotelModal(null)} 
          onSaved={() => { setHotelModal(null); load(); }} 
        />
      )}

      {carModal && (
        <CarModal 
          car={carModal.id_carro ? carModal : null} 
          onClose={() => setCarModal(null)} 
          onSaved={() => { setCarModal(null); load(); }} 
        />
      )}
    </div>
  );
};

export default Admin;
