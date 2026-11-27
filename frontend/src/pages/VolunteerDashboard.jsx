import { MapPin, Navigation, KeyRound, CheckCircle2 } from 'lucide-react';
import { useState, useEffect, Fragment } from 'react';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import { sendNotification, requestNotificationPermission } from '../utils/notifications';

// Fix Leaflet's broken default icon path in Vite/Webpack builds
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Haversine distance calculator in km
function calculateDistance(lat1, lon1, lat2, lon2) {
  if (!lat1 || !lon1 || !lat2 || !lon2) return '1.5';
  const pLat1 = parseFloat(lat1);
  const pLon1 = parseFloat(lon1);
  const pLat2 = parseFloat(lat2);
  const pLon2 = parseFloat(lon2);
  if (isNaN(pLat1) || isNaN(pLon1) || isNaN(pLat2) || isNaN(pLon2)) return '1.5';
  const R = 6371;
  const dLat = (pLat2 - pLat1) * Math.PI / 180;
  const dLon = (pLon2 - pLon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(pLat1 * Math.PI / 180) * Math.cos(pLat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return (R * c).toFixed(1);
}

function MapRecenter({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] && center[1]) {
      map.flyTo(center, map.getZoom());
    }
  }, [center, map]);
  return null;
}

// Create custom icons lazily (inside component or at call time)
function getIcons() {
  const donorIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
  });
  const ngoIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
  });
  const volunteerIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
  });
  return { donorIcon, ngoIcon, volunteerIcon };
}

export default function VolunteerDashboard() {
  const { donorIcon, ngoIcon, volunteerIcon } = getIcons();
  const [activeTask, setActiveTask] = useState(null); 
  const [otp, setOtp] = useState('');
  const [delivered, setDelivered] = useState(false);
  const [nearbyDonations, setNearbyDonations] = useState([]);
  const [historyData, setHistoryData] = useState({ history: [], total_rescued: 0, total_deliveries: 0 });

  // Live Volunteer Geolocation (defaults to Pune initially)
  const [volunteerLocation, setVolunteerLocation] = useState({ lat: 18.5204, lng: 73.8567 });

  const fetchDonations = async (lat = volunteerLocation.lat, lng = volunteerLocation.lng) => {
    try {
      // 1. Load instantly from cache for immediate UI
      const cached = localStorage.getItem('volunteer_cache');
      if (cached) {
        const parsed = JSON.parse(cached);
        setActiveTask(parsed.activeTask);
        setNearbyDonations(parsed.nearbyDonations);
        setHistoryData(parsed.historyData);
      }

      // 2. Fetch fresh data in the background
      const token = localStorage.getItem('token');
      const activeRes = await axios.get('/api/v1/deliveries/volunteer/active', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      let freshActiveTask = null;
      let freshNearby = [];

      if (activeRes.data) {
        freshActiveTask = activeRes.data;
        setActiveTask(freshActiveTask);
      } else {
        setActiveTask(null);
        const res = await axios.get(`/api/v1/donations/nearby?lat=${lat}&lng=${lng}&radius=15`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        freshNearby = res.data.donations;
        setNearbyDonations(freshNearby);
        
        // Push notification logic with audio chime
        if (window.prevVolNearbyCount !== undefined && freshNearby.length > window.prevVolNearbyCount) {
          sendNotification({
            title: '🔔 New Food Rescue Available!',
            body: 'An NGO accepted a food donation near you! Open the map to accept and start delivery.'
          });
        }
        window.prevVolNearbyCount = freshNearby.length;
      }
      
      const histRes = await axios.get('/api/v1/deliveries/volunteer/history', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const freshHistory = histRes.data;
      setHistoryData(freshHistory);

      // 3. Save to cache
      localStorage.setItem('volunteer_cache', JSON.stringify({
        activeTask: freshActiveTask,
        nearbyDonations: freshNearby,
        historyData: freshHistory
      }));
      
    } catch (err) {
      console.error("Failed to fetch donations:", err);
    }
  };

  useEffect(() => {
    requestNotificationPermission();

    // Fetch live user GPS location
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const currentPos = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setVolunteerLocation(currentPos);
          fetchDonations(currentPos.lat, currentPos.lng);
        },
        (err) => {
          console.warn("Could not get GPS location, using default:", err.message);
          fetchDonations();
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    } else {
      fetchDonations();
    }

    const interval = setInterval(() => {
      fetchDonations(volunteerLocation.lat, volunteerLocation.lng);
    }, 10000); // Auto-refresh every 10 seconds

    return () => clearInterval(interval);
  }, []);

  const handleAccept = async (donationId) => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(`/api/v1/donations/${donationId}/accept`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setActiveTask({...res.data, status: 'VOLUNTEER_ASSIGNED'});
      fetchDonations();
    } catch (err) {
      alert("Failed to accept task: " + (err.response?.data?.error || err.message));
    }
  };
  
  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    if (!activeTask) return;
    
    try {
      const token = localStorage.getItem('token');
      if (activeTask.status === 'VOLUNTEER_ASSIGNED') {
        // Step 1: Verify Pickup OTP
        await axios.post(`/api/v1/deliveries/${activeTask.delivery_id}/pickup`, { otp }, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setActiveTask({...activeTask, status: 'IN_TRANSIT'});
        setOtp('');
      } else if (activeTask.status === 'IN_TRANSIT') {
        // Step 2: Verify Dropoff OTP
        await axios.post(`/api/v1/deliveries/${activeTask.delivery_id}/complete`, { otp }, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setDelivered(true);
      }
    } catch (err) {
      alert("Verification Failed: " + (err.response?.data?.error || err.message));
    }
  };

  const center = activeTask 
    ? (activeTask.ngo_lat && activeTask.ngo_lng && !isNaN(parseFloat(activeTask.ngo_lat))
        ? [(parseFloat(activeTask.donor_lat) + parseFloat(activeTask.ngo_lat)) / 2, (parseFloat(activeTask.donor_lng) + parseFloat(activeTask.ngo_lng)) / 2]
        : (activeTask.donor_lat && !isNaN(parseFloat(activeTask.donor_lat)) ? [parseFloat(activeTask.donor_lat), parseFloat(activeTask.donor_lng)] : [volunteerLocation.lat, volunteerLocation.lng]))
    : [volunteerLocation.lat, volunteerLocation.lng];

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white">Volunteer Map</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Find and accept nearby food rescues</p>
        </div>
        {activeTask && !delivered && (
          <span className="bg-green-100 text-green-700 font-bold px-4 py-2 rounded-lg flex items-center">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse mr-2"></span>
            ACTIVE DELIVERY
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 flex items-center space-x-3">
              <div className="p-3 bg-green-100 text-green-600 rounded-lg"><CheckCircle2 className="w-6 h-6" /></div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider">Total Rescued</p>
                <p className="text-xl font-black text-gray-900 dark:text-white">{historyData.total_rescued} <span className="text-sm font-medium text-gray-500 dark:text-gray-400">trays</span></p>
              </div>
            </div>
            <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 flex items-center space-x-3">
              <div className="p-3 bg-blue-100 text-blue-600 rounded-lg"><Navigation className="w-6 h-6" /></div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider">Completed Deliveries</p>
                <p className="text-xl font-black text-gray-900 dark:text-white">{historyData.total_deliveries}</p>
              </div>
            </div>
          </div>
        
          <div className="bg-gray-200 dark:bg-slate-700 rounded-2xl h-[500px] overflow-hidden border border-gray-300 dark:border-slate-600 relative shadow-sm z-0">
            <MapContainer center={[volunteerLocation.lat, volunteerLocation.lng]} zoom={13} style={{ height: '100%', width: '100%' }}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <MapRecenter center={[volunteerLocation.lat, volunteerLocation.lng]} />
              
              <Marker position={[volunteerLocation.lat, volunteerLocation.lng]} icon={volunteerIcon}>
                <Popup><b>You are here!</b></Popup>
              </Marker>

              {!activeTask && nearbyDonations.map(donation => {
                const hasDonorCoords = donation.pickup_lat && donation.pickup_lng && !isNaN(parseFloat(donation.pickup_lat)) && !isNaN(parseFloat(donation.pickup_lng));
                const hasNgoCoords = donation.ngo_lat && donation.ngo_lng && !isNaN(parseFloat(donation.ngo_lat)) && !isNaN(parseFloat(donation.ngo_lng));
                if (!hasDonorCoords) return null;
                return (
                  <Fragment key={donation.id}>
                    <Marker position={[parseFloat(donation.pickup_lat), parseFloat(donation.pickup_lng)]} icon={donorIcon}>
                      <Popup>
                        <b>Pickup:</b> {donation.food_description}
                      </Popup>
                    </Marker>
                    {hasNgoCoords && (
                      <>
                        <Marker position={[parseFloat(donation.ngo_lat), parseFloat(donation.ngo_lng)]} icon={ngoIcon}>
                          <Popup>
                            <b>Drop-off:</b> {donation.ngo_name}
                            {donation.ngo_address && <div className="text-xs text-gray-500 mt-1">{donation.ngo_address}</div>}
                          </Popup>
                        </Marker>
                        <Polyline positions={[
                          [parseFloat(donation.pickup_lat), parseFloat(donation.pickup_lng)],
                          [parseFloat(donation.ngo_lat), parseFloat(donation.ngo_lng)]
                        ]} color="blue" weight={3} dashArray="5, 5" />
                      </>
                    )}
                  </Fragment>
                );
              })}
              
              {activeTask && (
                <>
                  {activeTask.donor_lat && activeTask.donor_lng && !isNaN(parseFloat(activeTask.donor_lat)) && (
                    <Marker position={[parseFloat(activeTask.donor_lat), parseFloat(activeTask.donor_lng)]} icon={donorIcon}>
                      <Popup><b>Pickup:</b> {activeTask.donor_name}</Popup>
                    </Marker>
                  )}
                  {activeTask.ngo_lat && activeTask.ngo_lng && !isNaN(parseFloat(activeTask.ngo_lat)) && (
                    <>
                      <Marker position={[parseFloat(activeTask.ngo_lat), parseFloat(activeTask.ngo_lng)]} icon={ngoIcon}>
                        <Popup>
                          <b>Drop-off:</b> {activeTask.ngo_name}
                          {activeTask.ngo_address && <div className="text-xs text-gray-500 mt-1">{activeTask.ngo_address}</div>}
                        </Popup>
                      </Marker>
                      {activeTask.donor_lat && activeTask.donor_lng && !isNaN(parseFloat(activeTask.donor_lat)) && (
                        <Polyline positions={[
                          [parseFloat(activeTask.donor_lat), parseFloat(activeTask.donor_lng)],
                          [parseFloat(activeTask.ngo_lat), parseFloat(activeTask.ngo_lng)]
                        ]} color="blue" weight={5} dashArray="10, 10" />
                      )}
                    </>
                  )}
                </>
              )}
            </MapContainer>
          </div>
          
          {!activeTask && (
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 p-6">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Your Impact History</h2>
              {historyData.history.length === 0 ? (
                <p className="text-gray-500 dark:text-gray-400 text-center py-6">You haven't completed any deliveries yet. Start accepting tasks to build your impact!</p>
              ) : (
                <div className="space-y-4">
                  {historyData.history.map(delivery => (
                    <div key={delivery.delivery_id} className="flex justify-between items-center p-4 bg-gray-50 dark:bg-slate-900 rounded-xl border border-gray-100 dark:border-slate-700">
                      <div>
                        <h4 className="font-bold text-gray-900 dark:text-white">{delivery.food_description}</h4>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Delivered to: {delivery.ngo_name}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-green-700 bg-green-100 text-xs font-bold px-2 py-1 rounded">DELIVERED</span>
                        <p className="text-xs text-gray-400 mt-2">{new Date(delivery.delivered_at).toLocaleDateString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="space-y-4">
          {!activeTask && <h2 className="text-lg font-bold text-gray-900 dark:text-white">Nearby Pickups</h2>}
          
          {!activeTask ? (
            nearbyDonations.length > 0 ? (
              nearbyDonations.map(donation => (
                <div key={donation.id} className="bg-white dark:bg-slate-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 hover:border-green-500 transition-colors cursor-pointer">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-gray-900 dark:text-white">{donation.food_description} ({donation.quantity})</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center mt-1">
                        <MapPin className="w-4 h-4 mr-1" /> {calculateDistance(volunteerLocation.lat, volunteerLocation.lng, donation.pickup_lat, donation.pickup_lng)} km away
                      </p>
                      <p className="text-xs text-blue-600 dark:text-blue-400 mt-1 font-semibold">
                        🏢 Drop-off: {donation.ngo_name}
                      </p>
                    </div>
                    <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded">URGENT</span>
                  </div>
                  <button 
                    onClick={() => handleAccept(donation.id)}
                    title="Accept this food rescue task"
                    className="mt-4 w-full flex justify-center items-center space-x-2 bg-gray-900 text-white dark:bg-gray-700 dark:hover:bg-gray-600 py-3 rounded-lg font-bold hover:bg-gray-800 transition-colors"
                  >
                    <Navigation className="w-5 h-5" />
                    <span>Accept Task</span>
                  </button>
                </div>
              ))
            ) : (
              <p className="text-gray-500 dark:text-gray-400 p-4 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700">No nearby donations available right now.</p>
            )
          ) : (
            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-md border-2 border-green-500">
              <h3 className="font-black text-xl text-gray-900 dark:text-white mb-2">Delivery Instructions</h3>
              <div className="bg-blue-50 dark:bg-slate-900/60 p-4 rounded-xl border border-blue-100 dark:border-slate-700 mb-6 space-y-3">
                <div className="pb-3 border-b border-blue-200/50 dark:border-slate-700">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-xs uppercase font-extrabold text-blue-800 dark:text-blue-400 tracking-wider">Step 1: Pickup from Donor</span>
                      <p className="text-sm font-bold text-gray-900 dark:text-white mt-0.5">{activeTask.donor_name}</p>
                    </div>
                    {activeTask.donor_lat && activeTask.donor_lng && (
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&origin=${volunteerLocation.lat},${volunteerLocation.lng}&destination=${activeTask.donor_lat},${activeTask.donor_lng}`}
                        target="_blank" rel="noreferrer"
                        className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-2.5 py-1.5 rounded-md font-bold flex items-center transition-colors shadow-sm"
                        title="Navigate to Donor Pickup"
                      >
                        <Navigation className="w-3.5 h-3.5 mr-1" /> Navigate Pickup
                      </a>
                    )}
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-xs uppercase font-extrabold text-green-800 dark:text-green-400 tracking-wider">Step 2: Drop-off at NGO</span>
                      <p className="text-sm font-bold text-gray-900 dark:text-white mt-0.5">{activeTask.ngo_name}</p>
                      {activeTask.ngo_address && (
                        <p className="text-xs text-gray-600 dark:text-gray-300 mt-0.5 flex items-center">
                          <MapPin className="w-3.5 h-3.5 mr-1 text-green-600 shrink-0" /> {activeTask.ngo_address}
                        </p>
                      )}
                    </div>
                    {activeTask.ngo_lat && activeTask.ngo_lng ? (
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&origin=${volunteerLocation.lat},${volunteerLocation.lng}&destination=${activeTask.ngo_lat},${activeTask.ngo_lng}`}
                        target="_blank" rel="noreferrer"
                        className="text-xs bg-green-600 hover:bg-green-700 text-white px-2.5 py-1.5 rounded-md font-bold flex items-center transition-colors shadow-sm"
                        title="Navigate to NGO Drop-off"
                      >
                        <Navigation className="w-3.5 h-3.5 mr-1" /> Navigate Drop-off
                      </a>
                    ) : (
                      activeTask.ngo_address && (
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(activeTask.ngo_address)}`}
                          target="_blank" rel="noreferrer"
                          className="text-xs bg-gray-800 hover:bg-gray-900 text-white px-2.5 py-1.5 rounded-md font-bold flex items-center transition-colors shadow-sm"
                          title="Search NGO Address on Google Maps"
                        >
                          <Navigation className="w-3.5 h-3.5 mr-1" /> Maps Search
                        </a>
                      )
                    )}
                  </div>
                </div>

                {activeTask.ngo_lat && activeTask.ngo_lng && activeTask.donor_lat && activeTask.donor_lng && (
                  <div className="pt-2 border-t border-blue-200/50 dark:border-slate-700">
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&origin=${volunteerLocation.lat},${volunteerLocation.lng}&destination=${activeTask.ngo_lat},${activeTask.ngo_lng}&waypoints=${activeTask.donor_lat},${activeTask.donor_lng}`}
                      target="_blank" rel="noreferrer"
                      className="w-full flex justify-center items-center space-x-2 bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700 text-white py-2 rounded-lg font-bold transition-all shadow-md text-xs sm:text-sm"
                    >
                      <Navigation className="w-4 h-4" />
                      <span>Full Route (Volunteer → Donor → NGO)</span>
                    </a>
                  </div>
                )}
              </div>
              
              {!delivered ? (
                <form onSubmit={handleVerifyOTP} className="space-y-4">
                  <div className="bg-gray-50 dark:bg-slate-900 p-4 rounded-xl border border-gray-200 dark:border-slate-600">
                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                      {activeTask.status === 'VOLUNTEER_ASSIGNED' ? "Step 1: Donor Pickup OTP" : "Step 2: NGO Dropoff OTP"}
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <KeyRound className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type="text"
                        maxLength="4"
                        required
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        className="block w-full pl-10 pr-3 py-3 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-green-500 focus:border-green-500 text-xl font-bold tracking-widest"
                        placeholder="----"
                      />
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                      {activeTask.status === 'VOLUNTEER_ASSIGNED' 
                        ? `Ask ${activeTask.donor_name} for the 4-digit code.` 
                        : `Ask ${activeTask.ngo_name} for the 4-digit code.`}
                    </p>
                  </div>
                  <button type="submit" title="Verify OTP to proceed" className={`w-full text-white py-3 rounded-lg font-bold transition-colors ${activeTask.status === 'VOLUNTEER_ASSIGNED' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-green-600 hover:bg-green-700'}`}>
                    Verify & Continue
                  </button>
                </form>
              ) : (
                <div className="text-center py-8">
                  <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
                  <h3 className="text-2xl font-black text-gray-900 dark:text-white">Delivered!</h3>
                  <p className="text-gray-500 dark:text-gray-400 mt-2 mb-6">Thank you for rescuing food today.</p>
                  <button 
                    onClick={() => {
                      setActiveTask(null);
                      setDelivered(false);
                      setOtp('');
                      fetchDonations();
                    }}
                    title="Find nearby food rescues"
                    className="w-full bg-gray-900 text-white py-3 rounded-lg font-bold hover:bg-gray-800 transition-colors"
                  >
                    Find Another Task
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
