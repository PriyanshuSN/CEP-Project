import { Package, CheckCircle, MapPin, Navigation as NavIcon, Building2, X, Edit3 } from 'lucide-react';
import { useState, useEffect } from 'react';
import axios from 'axios';
import DeliveryStepper from '../components/DeliveryStepper';
import UpdateAddressModal from '../components/UpdateAddressModal';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { sendNotification, requestNotificationPermission } from '../utils/notifications';

// Fix Leaflet marker icon in Vite production
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const dropoffIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
});

function CustomLocationPicker({ position, setPosition }) {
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
    <Marker position={[position.lat, position.lng]} icon={dropoffIcon} />
  ) : null;
}

export default function NGODashboard() {
  const [deliveries, setDeliveries] = useState([]);
  const [availableDonations, setAvailableDonations] = useState([]);
  const [historyData, setHistoryData] = useState({ history: [], total_received: 0, total_deliveries: 0 });
  const [ngoProfile, setNgoProfile] = useState(null);
  const [showAddressModal, setShowAddressModal] = useState(false);

  // Acceptance Modal State
  const [selectedDonation, setSelectedDonation] = useState(null);
  const [locationMode, setLocationMode] = useState('PERMANENT'); // 'PERMANENT' | 'CUSTOM'
  const [customAddress, setCustomAddress] = useState('');
  const [customPosition, setCustomPosition] = useState({ lat: 18.5204, lng: 73.8567 });
  const [locating, setLocating] = useState(false);
  const [accepting, setAccepting] = useState(false);

  // Fetch NGO profile to get registered permanent address/coords
  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('/api/v1/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNgoProfile(res.data);
      if (res.data.lat && res.data.lng) {
        setCustomPosition({
          lat: parseFloat(res.data.lat),
          lng: parseFloat(res.data.lng)
        });
      }
    } catch (err) {
      console.warn("Could not load NGO profile:", err);
    }
  };

  const fetchDeliveries = async () => {
    try {
      const token = localStorage.getItem('token');
      
      const [res, availRes, histRes] = await Promise.all([
        axios.get('/api/v1/deliveries/ngo', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('/api/v1/donations/available/ngo', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('/api/v1/deliveries/ngo/history', { headers: { Authorization: `Bearer ${token}` } })
      ]);
      
      setDeliveries(res.data.deliveries);
      
      const freshAvailable = availRes.data.donations;
      setAvailableDonations(freshAvailable);
      
      // Audio ping & push notification when new donation is posted
      const prevCount = window.prevNgoAvailableCount;
      if (prevCount !== undefined && freshAvailable.length > prevCount) {
        const newest = freshAvailable[0];
        sendNotification({
          title: '🔔 New Food Donation Available!',
          body: newest 
            ? `${newest.food_description} (${newest.quantity}) from ${newest.donor_name}. Accept it to start rescue!`
            : 'A new food donation has been posted nearby!'
        });
      }
      window.prevNgoAvailableCount = freshAvailable.length;
      
      setHistoryData(histRes.data);
    } catch (err) {
      console.error("Failed to fetch data", err);
    }
  };

  useEffect(() => {
    requestNotificationPermission();
    fetchProfile();
    fetchDeliveries();
    const interval = setInterval(fetchDeliveries, 10000);
    return () => clearInterval(interval);
  }, []);

  const openAcceptModal = (donation) => {
    setSelectedDonation(donation);
    setLocationMode('PERMANENT');
    setCustomAddress('');
    if (ngoProfile && ngoProfile.lat && ngoProfile.lng) {
      setCustomPosition({
        lat: parseFloat(ngoProfile.lat),
        lng: parseFloat(ngoProfile.lng)
      });
    }
  };

  const handleUseMyLocation = () => {
    if ("geolocation" in navigator) {
      setLocating(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setCustomPosition({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          setLocating(false);
        },
        (err) => {
          setLocating(false);
          alert("Could not detect location: " + err.message + ". Please click on the map.");
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    } else {
      alert("Geolocation is not supported by your browser.");
    }
  };

  const confirmAcceptDonation = async (e) => {
    e.preventDefault();
    if (!selectedDonation) return;

    setAccepting(true);
    try {
      const token = localStorage.getItem('token');
      const payload = {};

      if (locationMode === 'CUSTOM') {
        payload.dropoff_lat = customPosition.lat;
        payload.dropoff_lng = customPosition.lng;
        payload.dropoff_address = customAddress.trim() || undefined;
      }

      await axios.post(`/api/v1/donations/${selectedDonation.id}/ngo_accept`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      sendNotification({
        title: '✅ Donation Claimed Successfully!',
        body: `You accepted ${selectedDonation.food_description}. A volunteer rider will be dispatched for pickup.`
      });

      setSelectedDonation(null);
      fetchDeliveries();
    } catch (err) {
      alert("Failed to accept donation: " + (err.response?.data?.error || err.message));
    } finally {
      setAccepting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white">NGO Dashboard</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Track incoming deliveries and claim surplus food rescues</p>
          <div className="flex items-center flex-wrap gap-2 mt-2">
            <span className="text-xs text-gray-600 dark:text-gray-300 flex items-center bg-gray-100 dark:bg-slate-700 px-2.5 py-1 rounded-md">
              <MapPin className="w-3.5 h-3.5 mr-1 text-green-600 shrink-0" />
              {ngoProfile?.address ? ngoProfile.address : 'No permanent address saved'}
            </span>
            <button
              type="button"
              onClick={() => setShowAddressModal(true)}
              className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center"
            >
              <Edit3 className="w-3.5 h-3.5 mr-1" />
              {ngoProfile?.address ? 'Change Address' : 'Add Address'}
            </button>
          </div>
        </div>
        <div className="flex space-x-2 shrink-0">
          <span className="bg-green-100 text-green-700 text-sm font-bold px-4 py-2 rounded-lg flex items-center">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse mr-2"></span>
            Receiving Active
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 flex items-center space-x-4">
          <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center text-green-600">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider">Total Food Received</p>
            <p className="text-2xl font-black text-gray-900 dark:text-white">{historyData.total_received} <span className="text-sm font-medium text-gray-500 dark:text-gray-400">trays</span></p>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 flex items-center space-x-4">
          <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
            <Package className="text-blue-500 w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider">Completed Intakes</p>
            <p className="text-2xl font-black text-gray-900 dark:text-white">{historyData.total_deliveries}</p>
          </div>
        </div>
      </div>

      {/* Available Donations Section */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden mb-6">
        <div className="p-6 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center bg-gray-50 dark:bg-slate-900">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Available Donations</h2>
          <span className="bg-green-100 text-green-700 text-sm font-bold px-3 py-1 rounded-full">{availableDonations.length} Pending</span>
        </div>
        <div className="p-6 space-y-6">
          {availableDonations.length === 0 ? (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">No new donations available right now.</p>
          ) : (
            availableDonations.map(donation => (
              <div key={donation.id} className="p-6 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-600 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center hover:border-green-500 transition-colors">
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-white text-lg">{donation.food_description} ({donation.quantity})</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 font-medium mt-1">Donor: {donation.donor_name}</p>
                </div>
                <button
                  onClick={() => openAcceptModal(donation)}
                  className="mt-4 md:mt-0 bg-green-600 text-white px-6 py-2.5 rounded-lg font-bold hover:bg-green-700 transition-all shadow-md flex items-center space-x-1.5"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>Accept Request</span>
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Incoming Deliveries Section */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden">
        <div className="p-6 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center bg-gray-50 dark:bg-slate-900">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Incoming Deliveries</h2>
          <span className="bg-blue-100 text-blue-700 text-sm font-bold px-3 py-1 rounded-full">{deliveries.length} Active</span>
        </div>
        
        <div className="p-6 space-y-6">
          {deliveries.length === 0 ? (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">No incoming deliveries right now. You will see them here when a volunteer accepts a rescue bound for your location.</p>
          ) : (
            deliveries.map(delivery => (
              <div key={delivery.delivery_id} className="p-6 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-600 shadow-sm hover:border-green-500 transition-colors">
                <div className="flex flex-col md:flex-row justify-between md:items-center mb-8 gap-4">
                  <div className="flex items-center space-x-4">
                    <div className="p-4 bg-blue-50 rounded-full border border-blue-100">
                      <Package className="text-blue-500 w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 dark:text-white text-xl">{delivery.food_description}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Assigned Volunteer: <span className="font-bold text-gray-700 dark:text-gray-300">{delivery.volunteer_name}</span> ({delivery.volunteer_phone})
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4">
                    <span className="text-sm font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
                      {delivery.status.replace('_', ' ')}
                    </span>
                    <div className="bg-green-50 px-4 py-2 rounded-lg border border-green-200 text-center">
                      <p className="text-xs text-green-600 font-bold uppercase tracking-wider mb-1">Drop-off OTP</p>
                      <p className="text-2xl font-black tracking-widest text-green-900">{delivery.otp_code}</p>
                    </div>
                  </div>
                </div>

                <DeliveryStepper deliveryId={delivery.delivery_id} initialStatus={delivery.status} />
              </div>
            ))
          )}
        </div>
      </div>

      {/* Acceptance Modal: Choose Drop-off Location */}
      {selectedDonation && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl max-h-[92vh] overflow-y-auto border border-gray-200 dark:border-slate-700">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xl font-black text-gray-900 dark:text-white">Accept Food Donation</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {selectedDonation.food_description} • {selectedDonation.quantity} from {selectedDonation.donor_name}
                </p>
              </div>
              <button 
                onClick={() => setSelectedDonation(null)}
                className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-400 hover:text-gray-600 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={confirmAcceptDonation} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                  Where should the volunteer deliver this food?
                </label>
                
                {/* Option 1: Registered Permanent Location */}
                <div 
                  onClick={() => setLocationMode('PERMANENT')}
                  className={`p-4 rounded-xl border-2 cursor-pointer transition-all mb-3 ${
                    locationMode === 'PERMANENT' 
                      ? 'border-green-600 bg-green-50/50 dark:bg-green-900/20' 
                      : 'border-gray-200 dark:border-slate-700 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    <input 
                      type="radio" 
                      name="locationMode" 
                      checked={locationMode === 'PERMANENT'} 
                      onChange={() => setLocationMode('PERMANENT')}
                      className="mt-1 text-green-600 focus:ring-green-500"
                    />
                    <div className="flex-1">
                      <div className="flex items-center space-x-1.5">
                        <Building2 className="w-4 h-4 text-green-600" />
                        <span className="font-bold text-sm text-gray-900 dark:text-white">Registered Permanent Location</span>
                      </div>
                      <p className="text-xs text-gray-600 dark:text-gray-300 mt-1 font-medium">
                        {ngoProfile?.address || ngoProfile?.name || "Your registered drop-off center"}
                      </p>
                      {ngoProfile?.lat && ngoProfile?.lng && (
                        <p className="text-[11px] text-gray-400 mt-0.5">
                          GPS: {parseFloat(ngoProfile.lat).toFixed(4)}, {parseFloat(ngoProfile.lng).toFixed(4)}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Option 2: Different Delivery Location */}
                <div 
                  onClick={() => setLocationMode('CUSTOM')}
                  className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    locationMode === 'CUSTOM' 
                      ? 'border-green-600 bg-green-50/50 dark:bg-green-900/20' 
                      : 'border-gray-200 dark:border-slate-700 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    <input 
                      type="radio" 
                      name="locationMode" 
                      checked={locationMode === 'CUSTOM'} 
                      onChange={() => setLocationMode('CUSTOM')}
                      className="mt-1 text-green-600 focus:ring-green-500"
                    />
                    <div className="flex-1">
                      <div className="flex items-center space-x-1.5">
                        <MapPin className="w-4 h-4 text-blue-600" />
                        <span className="font-bold text-sm text-gray-900 dark:text-white">Deliver to a Different Location</span>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        Specify a temporary distribution camp, shelter, or another address for this specific batch.
                      </p>
                    </div>
                  </div>

                  {locationMode === 'CUSTOM' && (
                    <div className="mt-4 pt-3 border-t border-gray-200 dark:border-slate-700 space-y-3" onClick={e => e.stopPropagation()}>
                      <div>
                        <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                          Drop-off Address Name (e.g. Community Kitchen #2)
                        </label>
                        <input
                          type="text"
                          required
                          value={customAddress}
                          onChange={e => setCustomAddress(e.target.value)}
                          placeholder="e.g. Shelter Home, 45 Main Street, Camp Area"
                          className="w-full text-xs px-3 py-2 bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-lg dark:text-white focus:ring-2 focus:ring-green-500 outline-none"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <label className="text-xs font-bold text-gray-700 dark:text-gray-300">
                            Pin Drop-off Point on Map
                          </label>
                          <button
                            type="button"
                            disabled={locating}
                            onClick={handleUseMyLocation}
                            className="text-xs flex items-center text-blue-600 dark:text-blue-400 hover:text-blue-800 font-bold transition-all disabled:opacity-50"
                          >
                            <NavIcon className={`w-3 h-3 mr-1 ${locating ? 'animate-spin' : ''}`}/>
                            {locating ? 'Detecting...' : 'Use My Location'}
                          </button>
                        </div>
                        <p className="text-[11px] text-gray-400 mb-1.5">Click on the map to mark where the rider should deliver.</p>
                        <div className="h-44 rounded-xl overflow-hidden border border-gray-300 dark:border-slate-600 relative z-0">
                          <MapContainer center={[customPosition.lat, customPosition.lng]} zoom={14} style={{ height: '100%', width: '100%' }}>
                            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                            <CustomLocationPicker position={customPosition} setPosition={setCustomPosition} />
                          </MapContainer>
                        </div>
                        <p className="text-[11px] text-gray-400 mt-1">
                          📌 Pinned: {customPosition.lat.toFixed(5)}, {customPosition.lng.toFixed(5)}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedDonation(null)}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-gray-800 dark:text-white py-2.5 rounded-xl font-bold transition-colors text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={accepting}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2.5 rounded-xl font-bold transition-all shadow-md disabled:opacity-50 text-sm flex justify-center items-center space-x-1.5"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>{accepting ? 'Claiming...' : 'Confirm & Accept'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <UpdateAddressModal
        isOpen={showAddressModal}
        onClose={() => setShowAddressModal(false)}
        currentProfile={ngoProfile}
        onUpdated={(updated) => {
          setNgoProfile(updated);
          if (updated.lat && updated.lng) {
            setCustomPosition({ lat: parseFloat(updated.lat), lng: parseFloat(updated.lng) });
          }
        }}
      />
    </div>
  );
}
