import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import axios from 'axios';
import LiquidGlass from '../components/LiquidGlass';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { MapPin, Navigation as NavIcon } from 'lucide-react';

const pinIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
});

function LocationPicker({ position, setPosition }) {
  const map = useMapEvents({
    click(e) {
      setPosition({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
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
    <Marker position={[position.lat, position.lng]} icon={pinIcon}></Marker>
  ) : null;
}

export default function Register() {
  const [searchParams] = useSearchParams();
  const defaultRole = searchParams.get('role') || 'DONOR';
  
  const [role, setRole] = useState(defaultRole);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [position, setPosition] = useState({ lat: 18.5204, lng: 73.8567 }); // Default Pune
  const [locating, setLocating] = useState(false);
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeRescues, setActiveRescues] = useState('...');
  const navigate = useNavigate();

  useEffect(() => {
    // Fetch live rescues count
    axios.get('/api/v1/stats/public')
      .then(res => setActiveRescues(res.data.active_rescues))
      .catch(() => setActiveRescues('0')); // fallback to 0
  }, []);

  const handleGetCurrentLocation = () => {
    if ("geolocation" in navigator) {
      setLocating(true);
      navigator.geolocation.getCurrentPosition((pos) => {
        setPosition({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocating(false);
      }, (err) => {
        setLocating(false);
        alert("Could not detect location: " + err.message + ". Please click on the map.");
      }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 });
    } else {
      alert("Geolocation is not supported by your browser.");
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const payload = {
        name,
        email,
        password,
        phone_number: phone,
        role: role
      };

      if (role !== 'VOLUNTEER') {
        payload.lat = position.lat;
        payload.lng = position.lng;
      }
      if (role === 'NGO') {
        payload.address = address;
      }

      const response = await axios.post('/api/v1/auth/register', payload);
      
      // Auto-login after register
      const loginRes = await axios.post('/api/v1/auth/login', { email, password });
      localStorage.setItem('token', loginRes.data.access_token);
      localStorage.setItem('role', loginRes.data.role);

      if (role === 'DONOR') navigate('/donor');
      else if (role === 'VOLUNTEER') navigate('/volunteer');
      else if (role === 'NGO') navigate('/ngo');
      
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center py-4 sm:py-8 px-4 sm:px-0">
      <LiquidGlass className="w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden border border-white/20">
        <div className="flex flex-col md:flex-row w-full h-full">
          {/* Left Side: Graphic */}
          <div 
            className="w-full md:w-5/12 relative min-h-[250px] md:min-h-full bg-cover bg-center overflow-hidden hidden md:block"
            style={{ backgroundImage: `url('/bg-food-donation.jpg')` }}
          >
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-green-900/80 to-black/80">
              <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-green-500/20 blur-3xl"></div>
              <div className="absolute bottom-0 right-0 w-full h-1/2 bg-gradient-to-t from-black/80 to-transparent"></div>
            </div>
            <div className="relative z-10 p-8 md:p-12 h-full flex flex-col justify-center text-white">
              <h2 className="text-4xl font-black mb-6 leading-tight">Rescue Food.<br/>Save Lives.</h2>
              <p className="text-green-50 text-lg leading-relaxed font-medium">Join our network of Donors, Volunteers, and NGOs working together to eliminate food waste and feed our community.</p>
              
              <div className="mt-12 space-y-4">
                <div className="flex items-center space-x-3 bg-white/10 backdrop-blur-sm p-3 rounded-xl border border-white/20">
                  <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
                  <p className="text-sm font-bold">{activeRescues} Active Rescues right now</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side: Form */}
          <div className="w-full md:w-7/12 p-8 flex flex-col bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl max-h-[85vh] overflow-y-auto">
            <div className="mt-auto mb-auto">
              <div>
              <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white">Create an Account</h2>
            </div>

            <form className="mt-6 space-y-4" onSubmit={handleRegister}>
              {error && (
                <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm font-bold border border-red-100">{error}</div>
              )}
              
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">I want to register as a:</label>
                <select value={role} onChange={e => setRole(e.target.value)} className="w-full px-4 py-2 bg-gray-50 dark:bg-slate-800 border rounded-xl font-bold dark:text-white">
                  <option value="DONOR">Restaurant / Donor</option>
                  <option value="NGO">NGO / Food Bank</option>
                  <option value="VOLUNTEER">Volunteer / Rider</option>
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Full Name / Org Name</label>
                  <input required type="text" value={name} onChange={e => setName(e.target.value)} className="w-full px-4 py-2 bg-gray-50 dark:bg-slate-800 border rounded-xl dark:text-white" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Phone Number</label>
                  <input required type="tel" value={phone} onChange={e => setPhone(e.target.value)} className="w-full px-4 py-2 bg-gray-50 dark:bg-slate-800 border rounded-xl dark:text-white" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Email</label>
                  <input required type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full px-4 py-2 bg-gray-50 dark:bg-slate-800 border rounded-xl dark:text-white" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Password</label>
                  <input required type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full px-4 py-2 bg-gray-50 dark:bg-slate-800 border rounded-xl dark:text-white" />
                </div>
              </div>

              {role !== 'VOLUNTEER' && (
                <div className="mt-4">
                  {role === 'NGO' && (
                    <div className="mb-3">
                      <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">
                        Organization Address (shown to volunteers)
                      </label>
                      <input
                        type="text"
                        value={address}
                        onChange={e => setAddress(e.target.value)}
                        placeholder="e.g. Sunrise NGO, 12 MG Road, Pune - 411001"
                        className="w-full px-4 py-2 bg-gray-50 dark:bg-slate-800 border rounded-xl dark:text-white text-sm"
                      />
                      <p className="text-xs text-gray-500 mt-1">This address will be shown to volunteers so they know where to deliver food.</p>
                    </div>
                  )}
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1 flex justify-between items-center">
                    <span>{role === 'NGO' ? '📍 Pin Your Fixed Drop-off Location on Map' : '📍 Pin Your Location'}</span>
                    <button
                      type="button"
                      disabled={locating}
                      onClick={handleGetCurrentLocation}
                      className="text-xs flex items-center text-blue-600 dark:text-blue-400 hover:text-blue-800 font-bold transition-all disabled:opacity-50"
                    >
                      <NavIcon className={`w-3.5 h-3.5 mr-1 ${locating ? 'animate-spin' : ''}`}/>
                      {locating ? 'Detecting Location...' : 'Use My Location'}
                    </button>
                  </label>
                  <p className="text-xs text-gray-500 mb-2">
                    {role === 'NGO'
                      ? 'Click on the map to mark your NGO\'s fixed food collection point. Volunteers will navigate here.'
                      : 'Click on the map to set your location.'
                    }
                  </p>
                  <div className="h-48 rounded-xl overflow-hidden border border-gray-300 dark:border-slate-700 z-0 relative">
                    <MapContainer center={[position.lat, position.lng]} zoom={13} style={{ height: '100%', width: '100%' }}>
                      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                      <LocationPicker position={position} setPosition={setPosition} />
                    </MapContainer>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">📌 Pinned at: {position.lat.toFixed(5)}, {position.lng.toFixed(5)}</p>
                </div>
              )}

              <button type="submit" disabled={loading} className="w-full py-3 mt-4 text-sm font-black rounded-xl text-white bg-green-600 hover:bg-green-700 transition-all">
                {loading ? 'Creating Account...' : 'Register Now'}
              </button>
              
              <p className="text-center text-sm text-gray-600 dark:text-gray-400 mt-4 font-medium">
                Already have an account? <Link to="/login" className="text-green-600 font-bold hover:underline">Sign In</Link>
              </p>
            </form>
            </div>
          </div>
        </div>
      </LiquidGlass>
    </div>
  );
}
