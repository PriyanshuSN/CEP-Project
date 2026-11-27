import { useState, useEffect, useMemo } from 'react';
import { PlusCircle, Clock, CheckCircle, XCircle, FileText, MapPin, Navigation as NavIcon, Edit3 } from 'lucide-react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import DeliveryStepper from '../components/DeliveryStepper';
import UpdateAddressModal from '../components/UpdateAddressModal';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { sendNotification, requestNotificationPermission } from '../utils/notifications';

// Fix Leaflet default icon in Vite builds
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const pinIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
});

function PickupLocationPicker({ position, setPosition }) {
  const map = useMapEvents({
    click(e) {
      setPosition({ lat: e.latlng.lat, lng: e.latlng.lng });
    }
  });

  useEffect(() => {
    // Invalidate size to ensure Leaflet renders correctly inside dynamic modals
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

export default function DonorDashboard() {
  const [showModal, setShowModal] = useState(false);
  const [description, setDescription] = useState('');
  const [quantity, setQuantity] = useState('');
  const [prepTime, setPrepTime] = useState('');
  const [expiryTime, setExpiryTime] = useState('');
  const [myDonations, setMyDonations] = useState([]);
  const [totalRescued, setTotalRescued] = useState(0);
  const [pickupPosition, setPickupPosition] = useState({ lat: 18.5204, lng: 73.8567 });
  const [locating, setLocating] = useState(false);
  const [donorProfile, setDonorProfile] = useState(null);
  const [showAddressModal, setShowAddressModal] = useState(false);

  const [activeTab, setActiveTab] = useState('active');

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('/api/v1/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDonorProfile(res.data);
      if (res.data.lat && res.data.lng) {
        setPickupPosition({
          lat: parseFloat(res.data.lat),
          lng: parseFloat(res.data.lng)
        });
      }
    } catch (err) {
      console.warn("Could not load donor profile:", err);
    }
  };

  const fetchMyDonations = async () => {
    try {
      // 1. Load instantly from cache for immediate UI (Offline support)
      const cached = localStorage.getItem('donor_cache');
      if (cached) {
        const parsed = JSON.parse(cached);
        setMyDonations(parsed.donations);
        setTotalRescued(parsed.totalRescued);
      }

      // 2. Fetch fresh data in the background
      const token = localStorage.getItem('token');
      const res = await axios.get('/api/v1/donations/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const freshDonations = res.data.donations;
      setMyDonations(freshDonations);
      
      let sum = 0;
      freshDonations.forEach(d => {
        if (d.status === 'DELIVERED') {
          const qty = parseInt(d.quantity);
          if (!isNaN(qty)) sum += qty;
        }
      });
      setTotalRescued(sum);

      // 3. Status change notification detector with audio chime
      if (window.prevDonorDonations) {
        freshDonations.forEach(fresh => {
          const old = window.prevDonorDonations.find(o => o.id === fresh.id);
          if (old && old.status !== fresh.status) {
            if (fresh.status === 'MATCHED_NGO') {
              sendNotification({
                title: '🎉 Donation Accepted!',
                body: `An NGO accepted your donation of "${fresh.food_description}". A volunteer will be assigned for pickup soon!`
              });
            } else if (fresh.status === 'VOLUNTEER_ASSIGNED') {
              sendNotification({
                title: '🛵 Volunteer Assigned!',
                body: `A rider is coming to pick up "${fresh.food_description}". Give them OTP code: ${fresh.pickup_otp || '----'}`
              });
            } else if (fresh.status === 'DELIVERED') {
              sendNotification({
                title: '💚 Food Delivered!',
                body: `Your donation of "${fresh.food_description}" has successfully reached the NGO!`
              });
            }
          }
        });
      }
      window.prevDonorDonations = freshDonations;

      // 4. Update the cache with fresh data
      localStorage.setItem('donor_cache', JSON.stringify({
        donations: freshDonations,
        totalRescued: sum
      }));
      
    } catch (err) {
      console.error("Failed to fetch donations:", err);
    }
  };

  useEffect(() => {
    requestNotificationPermission();
    fetchProfile();
    fetchMyDonations();
    const interval = setInterval(fetchMyDonations, 10000); // Auto-refresh every 10 seconds
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post('/api/v1/donations', {
        food_description: description,
        quantity: quantity,
        preparation_time: new Date(prepTime).toISOString(),
        expiry_time: new Date(expiryTime).toISOString(),
        pickup_lat: pickupPosition.lat,
        pickup_lng: pickupPosition.lng
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert("Donation created successfully!");
      setShowModal(false);
      setDescription('');
      setQuantity('');
      setPrepTime('');
      setExpiryTime('');
      fetchMyDonations();
    } catch (err) {
      alert("Error creating donation: " + (err.response?.data?.error || err.message));
    }
  };

  const handleUseMyLocation = () => {
    if ("geolocation" in navigator) {
      setLocating(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setPickupPosition({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          setLocating(false);
        },
        (err) => {
          setLocating(false);
          alert("Could not detect location: " + err.message + ". Please click on the map to pin your location.");
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    } else {
      alert("Geolocation is not supported by your browser.");
    }
  };

  const handleCancel = async (donationId) => {
    if (!window.confirm("Are you sure you want to cancel this donation?")) return;
    try {
      const token = localStorage.getItem('token');
      await axios.post(`/api/v1/donations/${donationId}/cancel`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchMyDonations();
    } catch (err) {
      alert("Error cancelling donation: " + (err.response?.data?.error || err.message));
    }
  };
  
  const activeDonations = useMemo(() => myDonations.filter(d => ['AVAILABLE', 'MATCHED_NGO', 'VOLUNTEER_ASSIGNED', 'IN_TRANSIT'].includes(d.status)), [myDonations]);
  const pastDonations = useMemo(() => myDonations.filter(d => ['DELIVERED', 'CANCELLED'].includes(d.status)), [myDonations]);

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white">Donor Dashboard</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Manage your surplus food donations</p>
          <div className="flex items-center flex-wrap gap-2 mt-2">
            <span className="text-xs text-gray-600 dark:text-gray-300 flex items-center bg-gray-100 dark:bg-slate-700 px-2.5 py-1 rounded-md">
              <MapPin className="w-3.5 h-3.5 mr-1 text-green-600 shrink-0" />
              {donorProfile?.address ? donorProfile.address : 'No default pickup address saved'}
            </span>
            <button
              type="button"
              onClick={() => setShowAddressModal(true)}
              className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center"
            >
              <Edit3 className="w-3.5 h-3.5 mr-1" />
              {donorProfile?.address ? 'Change Address' : 'Add Address'}
            </button>
          </div>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          title="Create a new food donation"
          className="flex items-center space-x-2 bg-green-600 text-white px-5 py-2.5 rounded-lg font-bold hover:bg-green-700 transition-colors shrink-0"
        >
          <PlusCircle className="w-5 h-5" />
          <span>New Donation</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 flex items-center space-x-4">
          <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center text-green-600">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Total Rescued</p>
            <p className="text-2xl font-black text-gray-900 dark:text-white">{totalRescued} <span className="text-sm font-medium text-gray-500 dark:text-gray-400">trays</span></p>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 flex items-center space-x-4">
          <div className="w-12 h-12 rounded-full bg-yellow-100 flex items-center justify-center text-yellow-600">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Active Donations</p>
            <p className="text-2xl font-black text-gray-900 dark:text-white">{activeDonations.length}</p>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden">
        <div className="border-b border-gray-100 dark:border-slate-700 bg-gray-50 dark:bg-slate-900 px-6 py-4 flex space-x-6">
          <button 
            onClick={() => setActiveTab('active')}
            title="View currently active donations"
            className={`font-bold pb-4 -mb-4 border-b-2 transition-colors ${activeTab === 'active' ? 'border-green-600 text-green-700 dark:text-green-500' : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'}`}
          >
            Active Donations
          </button>
          <button 
            onClick={() => setActiveTab('history')}
            title="View past completed or cancelled donations"
            className={`font-bold pb-4 -mb-4 border-b-2 transition-colors ${activeTab === 'history' ? 'border-green-600 text-green-700 dark:text-green-500' : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'}`}
          >
            History
          </button>
        </div>
        
        <div className="p-6">
          {(activeTab === 'active' ? activeDonations : pastDonations).length === 0 ? (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">
              {activeTab === 'active' ? "You don't have any active donations right now." : "No past history found."}
            </p>
          ) : (
            <div className="space-y-6">
              {(activeTab === 'active' ? activeDonations : pastDonations).map(donation => (
                <div key={donation.id} className="p-6 bg-gray-50 dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-600">
                  <div className="flex flex-col md:flex-row justify-between md:items-start mb-6">
                    <div>
                      <h3 className="font-bold text-gray-900 dark:text-white text-xl">{donation.food_description}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Donation ID: {donation.id.split('-')[0]} • Quantity: {donation.quantity}</p>
                    </div>
                    
                    <div className="flex flex-col items-end space-y-3 mt-4 md:mt-0">
                      <div className="flex items-center space-x-3">
                        <span className={`text-sm font-bold px-3 py-1 rounded ${
                          donation.status === 'CANCELLED' ? 'bg-red-100 text-red-700' :
                          donation.status === 'DELIVERED' ? 'bg-green-100 text-green-700' :
                          'bg-blue-100 text-blue-700'
                        }`}>
                          {donation.status.replace('_', ' ')}
                        </span>
                        
                        {donation.status === 'AVAILABLE' && (
                          <button
                            onClick={() => handleCancel(donation.id)}
                            title="Cancel this donation"
                            className="flex items-center space-x-1 text-red-600 hover:text-red-800 hover:bg-red-50 dark:hover:bg-red-900/30 px-3 py-1 rounded transition-colors text-sm font-bold"
                          >
                            <XCircle className="w-4 h-4" />
                            <span>Cancel</span>
                          </button>
                        )}
                        
                        {donation.status === 'DELIVERED' && (
                          <Link
                            to={`/receipt/${donation.id}`}
                            title="Download your tax receipt"
                            className="flex items-center space-x-1 text-blue-600 hover:text-blue-800 hover:bg-blue-50 dark:hover:bg-blue-900/30 px-3 py-1 rounded transition-colors text-sm font-bold"
                          >
                            <FileText className="w-4 h-4" />
                            <span>Receipt</span>
                          </Link>
                        )}
                      </div>

                      {donation.status === 'VOLUNTEER_ASSIGNED' && donation.pickup_otp && (
                        <div className="bg-blue-50 px-4 py-2 rounded-lg border border-blue-200 text-right">
                          <p className="text-xs text-blue-600 font-bold uppercase tracking-wider mb-1">Give to Volunteer</p>
                          <p className="text-2xl font-black tracking-widest text-blue-900">{donation.pickup_otp}</p>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {['AVAILABLE', 'MATCHED_NGO', 'VOLUNTEER_ASSIGNED', 'IN_TRANSIT', 'DELIVERED'].includes(donation.status) && (
                    <DeliveryStepper deliveryId={donation.id} initialStatus={donation.status} />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Create New Donation</h3>
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Food Description</label>
                <input required type="text" value={description} onChange={(e)=>setDescription(e.target.value)} className="w-full border p-2 rounded-lg dark:bg-slate-700 dark:text-white dark:border-slate-600" placeholder="e.g. 50 boxes of sandwiches"/>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Quantity (number of trays/servings)</label>
                <input required type="text" value={quantity} onChange={(e)=>setQuantity(e.target.value)} className="w-full border p-2 rounded-lg dark:bg-slate-700 dark:text-white dark:border-slate-600" placeholder="e.g. 50"/>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Ready at</label>
                  <input required type="datetime-local" value={prepTime} onChange={(e)=>setPrepTime(e.target.value)} className="w-full border p-2 rounded-lg dark:bg-slate-700 dark:text-white dark:border-slate-600"/>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Expires at</label>
                  <input required type="datetime-local" value={expiryTime} onChange={(e)=>setExpiryTime(e.target.value)} className="w-full border p-2 rounded-lg dark:bg-slate-700 dark:text-white dark:border-slate-600"/>
                </div>
              </div>

              {/* Map Picker */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300">
                    📍 Pickup Location
                  </label>
                  <button
                    type="button"
                    disabled={locating}
                    onClick={handleUseMyLocation}
                    className="text-xs flex items-center text-blue-600 dark:text-blue-400 hover:text-blue-800 font-bold transition-all disabled:opacity-50"
                  >
                    <NavIcon className={`w-3.5 h-3.5 mr-1 ${locating ? 'animate-spin' : ''}`}/>
                    {locating ? 'Detecting Location...' : 'Use My Location'}
                  </button>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Click on the map to pin your exact pickup address.</p>
                <div className="h-48 rounded-xl overflow-hidden border border-gray-300 dark:border-slate-600 z-0 relative">
                  <MapContainer center={[pickupPosition.lat, pickupPosition.lng]} zoom={14} style={{ height: '100%', width: '100%' }}>
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    <PickupLocationPicker position={pickupPosition} setPosition={setPickupPosition} />
                  </MapContainer>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  📌 Pinned at: {pickupPosition.lat.toFixed(5)}, {pickupPosition.lng.toFixed(5)}
                </p>
              </div>

              <div className="flex space-x-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 bg-gray-200 dark:bg-slate-700 text-gray-800 dark:text-white py-2 rounded-lg font-bold">Cancel</button>
                <button type="submit" className="flex-1 bg-green-600 text-white py-2 rounded-lg font-bold hover:bg-green-700">Submit Donation</button>
              </div>
            </form>
          </div>
        </div>
      )}
      <UpdateAddressModal
        isOpen={showAddressModal}
        onClose={() => setShowAddressModal(false)}
        currentProfile={donorProfile}
        onUpdated={(updated) => {
          setDonorProfile(updated);
          if (updated.lat && updated.lng) {
            setPickupPosition({ lat: parseFloat(updated.lat), lng: parseFloat(updated.lng) });
          }
        }}
      />
    </div>
  );
}
