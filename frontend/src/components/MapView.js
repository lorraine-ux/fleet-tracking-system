import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Tooltip } from 'react-leaflet';
import axios from 'axios';
import L from 'leaflet';

// default icon fix
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png')
});

export default function MapView({ user, onLogout }) {
  const [vehicles, setVehicles] = useState([]);
  const [positions, setPositions] = useState({});
  const [editing, setEditing] = useState(null); // vehicle being edited
  const [form, setForm] = useState({ name: '', plate: '' });
  const [loadingVehicles, setLoadingVehicles] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshIntervalMs] = useState(15000);
  const [search, setSearch] = useState({ lat: 5.36, lon: -4.01, radius: 5000 });
  const [searchResults, setSearchResults] = useState([]);
  const [selectedVehicle, setSelectedVehicle] = useState(null);

  const loadVehicles = async () => {
    try {
      setLoadingVehicles(true);
      const vRes = await axios.get('/api/vehicles');
      setVehicles(vRes.data);
      return vRes.data;
    } catch (e) {
      console.error("Failed to load vehicles", e);
    } finally {
      setLoadingVehicles(false);
    }
  };

  const loadPositions = async (vehicleList) => {
    try {
      const pos = {};
      for (let v of vehicleList) {
        const hRes = await axios.get(`/api/positions/history/${v.id}`);
        if (hRes.data.length) {
          pos[v.id] = hRes.data;
        }
      }
      setPositions(pos);
    } catch (e) {
      console.error("Failed to load positions", e);
    }
  };

  useEffect(() => {
    async function load() {
      await loadVehicles();
    }
    load();
  }, []);

  // Auto-refresh des données (véhicules + positions)
  useEffect(() => {
    if (!autoRefresh) return;
    const id = setInterval(async () => {
      const updated = await loadVehicles();
      if (updated) {
        await loadPositions(updated);
      }
    }, refreshIntervalMs);
    return () => clearInterval(id);
  }, [autoRefresh, refreshIntervalMs]);

  useEffect(() => {
    // whenever vehicles change, refresh positions
    loadPositions(vehicles);
  }, [vehicles]);

  const handleSelect = (v) => {
    setEditing(v);
    setSelectedVehicle(v);
    setForm({ name: v.name, plate: v.plate });
  };

  const handleDelete = async (v) => {
    if (window.confirm(`Supprimer le véhicule "${v.name}" ?`)) {
      await axios.delete(`/api/vehicles/${v.id}`);
      await loadVehicles();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await (editing
        ? axios.put(`/api/vehicles/${editing.id}`, form)
        : axios.post('/api/vehicles', form));

      const savedVehicle = res.data;
      setForm({ name: '', plate: '' });
      setEditing(null);

      const updatedVehicles = await loadVehicles();
      if (updatedVehicles) {
        // Sélectionner le véhicule qu'on vient de créer/modifier
        const current = updatedVehicles.find(v => v.plate === savedVehicle.plate);
        if (current) setSelectedVehicle(current);
        await loadPositions(updatedVehicles);
      }
    } catch (err) {
      if (err.response && err.response.status === 409) {
        alert("Cette plaque d'immatriculation existe déjà !");
      } else {
        alert("Erreur lors de l'enregistrement du véhicule");
      }
    }
  };

  // Simulation : ajouter un point GPS aléatoire pour le véhicule sélectionné
  const handleSimulatePosition = async () => {
    if (!selectedVehicle) {
      alert("Veuillez d'abord sélectionner un véhicule dans la liste.");
      return;
    }

    const hist = positions[selectedVehicle.id] || [];
    let baseLat = 5.36;
    let baseLon = -4.01;
    if (hist.length > 0) {
      const last = hist[hist.length - 1];
      baseLat = last.latitude;
      baseLon = last.longitude;
    }

    const latitude = baseLat + (Math.random() - 0.5) * 0.02;
    const longitude = baseLon + (Math.random() - 0.5) * 0.02;

    try {
      await axios.post('/api/positions', {
        vehicleId: selectedVehicle.id,
        latitude,
        longitude
      });
      console.log("Simulation point added for", selectedVehicle.plate);
      await loadPositions(vehicles);
    } catch (e) {
      console.error(e);
      alert("Erreur lors de la simulation de position");
    }
  };

  const handleSearchRadius = async () => {
    try {
      const { lat, lon, radius } = search;
      const res = await axios.get(`/api/positions/search/radius?lat=${lat}&lon=${lon}&radius=${radius}`);
      setSearchResults(res.data);
    } catch (e) {
      alert("Erreur lors de la recherche par rayon");
    }
  };

  const handleSearchNearest = async () => {
    try {
      const { lat, lon } = search;
      const res = await axios.get(`/api/positions/search/nearest?lat=${lat}&lon=${lon}`);
      setSearchResults(res.data ? [res.data] : []);
    } catch (e) {
      alert("Erreur lors de la recherche du véhicule le plus proche");
    }
  };

  return (
    <div style={{ height: '100vh' }}>
      {/* simple top bar with logout */}
      <div style={{ position: 'absolute', top: 10, right: 10, zIndex: 1000, display: 'flex', alignItems: 'center', gap: '10px' }}>
        <span style={{ background: 'white', padding: '4px 10px', borderRadius: '4px', boxShadow: '0 2px 4px rgba(0,0,0,0.2)', fontWeight: 'bold' }}>
          Bienvenue, {user.username}
        </span>
        <button onClick={onLogout} style={{ padding: '6px 12px', cursor: 'pointer' }}>
          Déconnexion
        </button>
      </div>
      {/* sidebar with vehicles */}
      <div style={{
        position: 'absolute', top: 50, left: 10, zIndex: 1000,
        background: 'white', padding: '10px', borderRadius: '4px',
        maxHeight: '90vh', overflowY: 'auto'
      }}>
        <h3>Ma Flotte Personnelle</h3>
        <form onSubmit={handleSubmit} style={{ marginBottom: '10px' }}>
          <input
            placeholder="Nom"
            value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })}
            required
            style={{ marginRight: '4px' }}
          />
          <input
            placeholder="Plaque"
            value={form.plate}
            onChange={e => setForm({ ...form, plate: e.target.value })}
            required
            style={{ marginRight: '4px' }}
          />
          <button type="submit">
            {editing ? 'Modifier' : 'Ajouter'}
          </button>
          {editing && <button type="button" onClick={() => { setEditing(null); setForm({ name: '', plate: '' }); }} style={{ marginLeft: '4px' }}>Annuler</button>}
        </form>
        {loadingVehicles && <p>Chargement...</p>}
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {vehicles.map(v => (
            <li key={v.id} style={{ marginBottom: '6px' }}>
              <strong>{v.name}</strong> ({v.plate})
              <button
                onClick={() => handleSelect(v)}
                style={{
                  marginLeft: '6px',
                  background: selectedVehicle && selectedVehicle.id === v.id ? '#1890ff' : '#eee',
                  color: selectedVehicle && selectedVehicle.id === v.id ? '#fff' : '#000',
                  border: 'none',
                  borderRadius: '4px',
                  padding: '2px 6px',
                  cursor: 'pointer'
                }}
              >
                Sélectionner
              </button>
              <button onClick={() => handleDelete(v)} style={{ marginLeft: '4px' }}>🗑️</button>
            </li>
          ))}
        </ul>

        <hr style={{ margin: '10px 0' }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={{ fontSize: '12px' }}>
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
              style={{ marginRight: '4px' }}
            />
            Rafraîchissement auto ({refreshIntervalMs / 1000}s)
          </label>
          <button onClick={handleSimulatePosition} style={{ fontSize: '12px' }}>
            Simuler une position pour le véhicule sélectionné
          </button>
        </div>

        <hr style={{ margin: '15px 0' }} />
        <h3>Recherche Géo</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', gap: '4px' }}>
            <input placeholder="Lat" type="number" step="any" value={search.lat} onChange={e => setSearch({ ...search, lat: e.target.value })} style={{ width: '45%' }} />
            <input placeholder="Lon" type="number" step="any" value={search.lon} onChange={e => setSearch({ ...search, lon: e.target.value })} style={{ width: '45%' }} />
          </div>
          <input placeholder="Rayon (m)" type="number" value={search.radius} onChange={e => setSearch({ ...search, radius: e.target.value })} />
          <div style={{ display: 'flex', gap: '4px' }}>
            <button onClick={handleSearchRadius} style={{ flex: 1 }}>Par Rayon</button>
            <button onClick={handleSearchNearest} style={{ flex: 1 }}>Plus Proche</button>
          </div>
          {searchResults.length > 0 && (
            <div style={{ marginTop: '10px', fontSize: '12px' }}>
              <strong>Résultats:</strong>
              <ul style={{ paddingLeft: '15px' }}>
                {searchResults.map((r, i) => (
                  <li key={i}>{r.name} - {Math.round(r.distance)}m</li>
                ))}
              </ul>
              <button onClick={() => setSearchResults([])} style={{ fontSize: '10px' }}>Effacer</button>
            </div>
          )}
        </div>
      </div>
      <MapContainer center={[5.36, -4.01]} zoom={13} style={{ height: '100%' }}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; OpenStreetMap contributors'
        />
        {vehicles.map((v) => {
          const hist = positions[v.id] || [];
          const coords = hist.map(p => [p.latitude, p.longitude]);
          const last = coords[coords.length - 1];
          return (
            <React.Fragment key={v.id}>
              {last && (
                <Marker position={last} key={`${v.id}-${hist.length}`}>
                  <Tooltip permanent direction="top">{v.plate}</Tooltip>
                </Marker>
              )}
              {coords.length > 1 && <Polyline positions={coords} color="blue" weight={4} opacity={0.6} />}
            </React.Fragment>
          );
        })}
        {/* Search Results Visuals */}
        {searchResults.map((r, i) => (
          <Marker
            key={`search-${i}`}
            position={[r.latitude, r.longitude]}
            icon={L.divIcon({
              className: 'search-marker',
              html: `<div style="background:rgba(255,0,0,0.4); border:2px solid red; border-radius:50%; width:20px; height:20px;"></div>`
            })}
          />
        ))}
      </MapContainer>
    </div >
  );
}
