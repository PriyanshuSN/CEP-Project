import { useState, useEffect } from 'react';
import { MapPin, Navigation as NavIcon, X, Save } from 'lucide-react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import axios from 'axios';

// Fix Leaflet default icon in Vite builds
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const pinIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
});

function AddressMapPicker({ position, setPosition }) {
  const map = useMapEvents({
    click(e) {
      setPosition({ lat: e.latlng.lat, lng: e.latlng.lng });
    }
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 200);
    return () => clearTimeout(timer);
  }, [map]);

  useEffect(() => {
    if (position && position.lat && position.lng) {
      map.flyTo([position.lat, position.lng], Math.max(map.getZoom(), 15), {
        animate: true,
        duration: 1.5
      });
    }
  }, [position, map]);

  return position && position.lat && position.lng ? (
    <Marker position={[position.lat, position.lng]} icon={pinIcon} />
  ) : null;
}

export default function UpdateAddressModal({ isOpen, onClose, currentProfile, onUpdated }) {
  const [address, setAddress] = useState('');
  const [position, setPosition] = useState({ lat: 18.5204, lng: 73.8567 });
  const [locating, setLocating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen && currentProfile) {
      setAddress(currentProfile.address || '');
      if (currentProfile.lat && currentProfile.lng) {
        setPosition({
          lat: parseFloat(currentProfile.lat),
          lng: parseFloat(currentProfile.lng)
        });
      }
      setError('');
    }
  }, [isOpen, currentProfile]);

  if (!isOpen) return null;

  const isNgo = currentProfile?.role === 'NGO';

  const handleUseMyLocation = () => {
    if ("geolocation" in navigator) {
      setLocating(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setPosition({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          setLocating(false);
        },
        (err) => {
          setLocating(false);
          setError("Could not detect location: " + err.message + ". Please click on the map.");
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    } else {
      setError("Geolocation is not supported by your browser.");
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!address.trim()) {
      setError("Please enter your street address or landmark.");
      return;
    }
    setSaving(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const res = await axios.put('/api/v1/auth/me', {
        address: address.trim(),
        lat: position.lat,
        lng: position.lng
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      onUpdated(res.data);
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || err.message || "Failed to update address.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl max-h-[92vh] overflow-y-auto border border-gray-200 dark:border-slate-700">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-xl font-black text-gray-900 dark:text-white flex items-center gap-2">
              <MapPin className="w-5 h-5 text-green-600" />
              <span>{isNgo ? 'Update Fixed Drop-off Address' : 'Update Default Pickup Address'}</span>
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              {isNgo
                ? 'Update your NGO\'s permanent food collection address and map pin.'
                : 'Save or change your default pickup address for future donations.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-400 hover:text-gray-600 dark:hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">
              {isNgo ? 'Organization Address' : 'Pickup Address'}
            </label>
            <input
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder={isNgo ? 'e.g. Sunrise NGO, 12 MG Road, Pune - 411001' : 'e.g. Spice Garden Restaurant, FC Road, Pune'}
              className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-xl dark:text-white text-sm focus:ring-2 focus:ring-green-500 outline-none"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300">
                📍 Pin Exact Location on Map
              </label>
              <button
                type="button"
                disabled={locating}
                onClick={handleUseMyLocation}
                className="text-xs flex items-center text-blue-600 dark:text-blue-400 hover:text-blue-800 font-bold transition-all disabled:opacity-50"
              >
                <NavIcon className={`w-3.5 h-3.5 mr-1 ${locating ? 'animate-spin' : ''}`} />
                {locating ? 'Detecting Location...' : 'Use My Location'}
              </button>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
              Click anywhere on the map to move the pin to your exact location.
            </p>
            <div className="h-52 rounded-xl overflow-hidden border border-gray-300 dark:border-slate-600 relative z-0">
              <MapContainer center={[position.lat, position.lng]} zoom={14} style={{ height: '100%', width: '100%' }}>
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <AddressMapPicker position={position} setPosition={setPosition} />
              </MapContainer>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              📌 Pinned at: {position.lat.toFixed(5)}, {position.lng.toFixed(5)}
            </p>
          </div>

          <div className="flex space-x-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-100 hover:bg-gray-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-gray-800 dark:text-white py-2.5 rounded-xl font-bold text-sm transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2.5 rounded-xl font-bold text-sm transition-all shadow-md disabled:opacity-50 flex items-center justify-center space-x-1.5"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Save Address'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
