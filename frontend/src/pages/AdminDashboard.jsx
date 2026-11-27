import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Users, Package, MapPin, CheckCircle, Clock, Search, ShieldCheck, Edit2, X, MessageSquare, Trash2, Mail, ExternalLink, CheckCircle2 } from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [donations, setDonations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // User Management State
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [userForm, setUserForm] = useState({ name: '', email: '', password: '', role: 'DONOR' });
  const [formError, setFormError] = useState('');

  const token = localStorage.getItem('token');

  const fetchData = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      
      const [statsRes, usersRes, donationsRes, messagesRes] = await Promise.all([
        axios.get('/api/v1/admin/stats', config),
        axios.get('/api/v1/admin/users', config),
        axios.get('/api/v1/admin/donations', config),
        axios.get('/api/v1/admin/messages', config).catch(() => ({ data: { messages: [] } }))
      ]);
      
      setStats(statsRes.data);
      setUsers(usersRes.data.users);
      setDonations(donationsRes.data.donations);
      setMessages(messagesRes?.data?.messages || []);
    } catch (err) {
      console.error("Failed to fetch admin data", err);
    }
  };

  const handleDeleteMessage = async (msgId) => {
    if (!window.confirm("Are you sure you want to delete this inquiry?")) return;
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      await axios.delete(`/api/v1/admin/messages/${msgId}`, config);
      setMessages(prev => prev.filter(m => m.id !== msgId));
    } catch (err) {
      alert("Failed to delete message.");
    }
  };

  const handleToggleRead = async (msgId) => {
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const res = await axios.patch(`/api/v1/admin/messages/${msgId}/toggle-read`, {}, config);
      setMessages(prev => prev.map(m => m.id === msgId ? { ...m, is_read: res.data.is_read } : m));
    } catch (err) {
      alert("Failed to update message status.");
    }
  };

  useEffect(() => {
    const role = localStorage.getItem('role');
    if (!token || role !== 'ADMIN') {
      navigate('/login');
      return;
    }
    fetchData();
    const interval = setInterval(fetchData, 10000); // Auto-refresh every 10 seconds
    return () => clearInterval(interval);
  }, [navigate, token]);

  const handleUserSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setFormError('');
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      if (editingUser) {
        const payload = { ...userForm };
        if (!payload.password) delete payload.password; // Don't send empty password if not changing
        await axios.put(`/api/v1/admin/users/${editingUser.id}`, payload, config);
      } else {
        if (!userForm.password) throw new Error("Password is required for new users.");
        await axios.post('/api/v1/admin/users', userForm, config);
      }
      setShowUserModal(false);
      fetchData();
    } catch (err) {
      setFormError(err.response?.data?.error || err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const openEditModal = (user) => {
    setEditingUser(user);
    setUserForm({ name: user.name, email: user.email, password: '', role: user.role });
    setShowUserModal(true);
  };

  const handleDeleteUser = async (user) => {
    if (!window.confirm(`Are you sure you want to delete user "${user.name}" (${user.email})? This cannot be undone.`)) return;
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      await axios.delete(`/api/v1/admin/users/${user.id}`, config);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to delete user.');
    }
  };

  if (!stats) return <div className="p-8 text-center animate-pulse text-gray-500">Loading Secure Admin Data...</div>;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden border border-slate-700/50">
        <div className="absolute top-0 right-0 opacity-10 pointer-events-none">
          <ShieldCheck className="w-64 h-64 -mt-10 -mr-10 text-emerald-400" />
        </div>
        <div className="relative z-10 flex items-center space-x-4">
          <div className="p-3 bg-emerald-500/20 border border-emerald-500/30 rounded-2xl text-emerald-400">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight">System Administration</h1>
            <p className="text-slate-300 mt-1 font-medium text-base sm:text-lg">Global access to all Food Rescue Connect operations and user inquiries.</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 bg-white dark:bg-slate-800 p-2 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-x-auto">
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'users', label: 'Users' },
          { id: 'donations', label: 'Donations' },
          { id: 'inquiries', label: 'Support Inquiries', badge: messages.filter(m => !m.is_read).length }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-6 py-3 rounded-xl text-sm font-black capitalize transition-all whitespace-nowrap flex items-center space-x-2 ${
              activeTab === tab.id 
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20' 
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700'
            }`}
          >
            <span>{tab.label}</span>
            {tab.badge > 0 && (
              <span className={`px-2 py-0.5 rounded-full text-xs font-black ${
                activeTab === tab.id ? 'bg-white text-emerald-700' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300'
              }`}>
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-700 p-8 min-h-[500px]">
        
        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-2xl border border-blue-100 dark:border-blue-800/30">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-blue-600 dark:text-blue-400 font-bold text-sm">Total Users</p>
                  <h3 className="text-4xl font-black text-gray-900 dark:text-white mt-2">{stats.users.total}</h3>
                </div>
                <Users className="text-blue-500 w-10 h-10 opacity-80" />
              </div>
              <div className="mt-6 text-sm font-bold text-blue-600/80 dark:text-blue-400/80 space-y-2">
                <p className="flex justify-between"><span>Donors:</span> <span>{stats.users.donors}</span></p>
                <p className="flex justify-between"><span>Volunteers:</span> <span>{stats.users.volunteers}</span></p>
                <p className="flex justify-between"><span>NGOs:</span> <span>{stats.users.ngos}</span></p>
              </div>
            </div>

            <div className="bg-green-50 dark:bg-green-900/20 p-6 rounded-2xl border border-green-100 dark:border-green-800/30">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-green-600 dark:text-green-400 font-bold text-sm">Total Rescues</p>
                  <h3 className="text-4xl font-black text-gray-900 dark:text-white mt-2">{stats.donations.total}</h3>
                </div>
                <Package className="text-green-500 w-10 h-10 opacity-80" />
              </div>
              <div className="mt-6 text-sm font-bold text-green-600/80 dark:text-green-400/80 space-y-2">
                <p className="flex justify-between"><span>Delivered:</span> <span>{stats.donations.delivered}</span></p>
                <p className="flex justify-between"><span>Active:</span> <span>{stats.donations.active}</span></p>
                <p className="flex justify-between"><span>Completed:</span> <span>{stats.donations.delivered}</span></p>
              </div>
            </div>

            <div className="bg-purple-50 dark:bg-purple-900/20 p-6 rounded-2xl border border-purple-100 dark:border-purple-800/30">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-purple-600 dark:text-purple-400 font-bold text-sm">Active In Transit</p>
                  <h3 className="text-4xl font-black text-gray-900 dark:text-white mt-2">{stats.donations.in_transit}</h3>
                </div>
                <Clock className="text-purple-500 w-10 h-10 opacity-80" />
              </div>
              <div className="mt-6 text-sm font-bold text-purple-600/80 dark:text-purple-400/80 space-y-2">
                <p className="flex justify-between"><span>Available:</span> <span>{stats.donations.available}</span></p>
                <p className="flex justify-between"><span>Matched:</span> <span>{stats.donations.matched_ngo}</span></p>
                <p className="flex justify-between"><span>Assigned:</span> <span>{stats.donations.volunteer_assigned}</span></p>
              </div>
            </div>

            <div className="bg-emerald-50 dark:bg-emerald-900/20 p-6 rounded-2xl border border-emerald-100 dark:border-emerald-800/30">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-emerald-600 dark:text-emerald-400 font-bold text-sm">System Health</p>
                  <h3 className="text-4xl font-black text-gray-900 dark:text-white mt-2">100%</h3>
                </div>
                <CheckCircle className="text-emerald-500 w-10 h-10 opacity-80" />
              </div>
              <div className="mt-6 text-sm font-bold text-emerald-600/80 dark:text-emerald-400/80 space-y-2">
                <p className="flex justify-between"><span>DB Status:</span> <span>Connected</span></p>
                <p className="flex justify-between"><span>API Latency:</span> <span>Normal</span></p>
                <p className="flex justify-between"><span>WebSockets:</span> <span>Online</span></p>
              </div>
            </div>
          </div>
        )}

        {/* USERS TAB */}
        {activeTab === 'users' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">Registered Users Directory</h3>
              <button
                onClick={() => {
                  setEditingUser(null);
                  setUserForm({ name: '', email: '', password: '', role: 'DONOR' });
                  setShowUserModal(true);
                }}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm transition-colors shadow-lg shadow-emerald-600/20"
              >
                + Add New User
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-slate-700 text-xs font-black tracking-wider text-gray-400 uppercase">
                    <th className="py-4 px-2">Name</th>
                    <th className="py-4 px-2">Email</th>
                    <th className="py-4 px-2">Role</th>
                    <th className="py-4 px-2">Joined</th>
                    <th className="py-4 px-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 dark:divide-slate-800">
                  {users.map(u => (
                    <tr key={u.id} className="text-sm hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="py-4 font-bold text-gray-900 dark:text-white px-2">{u.name}</td>
                      <td className="py-4 text-gray-600 dark:text-gray-400 font-medium px-2">{u.email}</td>
                      <td className="py-4 px-2">
                        <span className={`px-2.5 py-1 rounded-md text-xs font-black tracking-wide uppercase ${
                          u.role === 'ADMIN' ? 'bg-red-100 text-red-700 dark:bg-red-900/30' :
                          u.role === 'DONOR' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30' :
                          u.role === 'NGO' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30' :
                          'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="py-5 text-gray-500 font-medium px-2">
                        {new Date(u.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-5 px-2 text-right">
                        <div className="inline-flex items-center space-x-1">
                          <button 
                            onClick={() => openEditModal(u)}
                            className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                            title="Edit User"
                          >
                            <Edit2 className="w-5 h-5" />
                          </button>
                          {u.role !== 'ADMIN' && (
                            <button
                              onClick={() => handleDeleteUser(u)}
                              className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                              title="Delete User"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* DONATIONS TAB */}
        {activeTab === 'donations' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b-2 border-gray-100 dark:border-slate-700 text-gray-500 dark:text-gray-400 text-sm">
                  <th className="pb-4 font-bold">Food Description</th>
                  <th className="pb-4 font-bold">Donor</th>
                  <th className="pb-4 font-bold">Qty</th>
                  <th className="pb-4 font-bold">Status</th>
                  <th className="pb-4 font-bold">Date Posted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-700/50">
                {donations.map(d => (
                  <tr key={d.id} className="text-sm hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="py-5 font-bold text-gray-900 dark:text-white px-2">{d.food_description}</td>
                    <td className="py-5 text-gray-600 dark:text-gray-400 font-medium px-2">{d.donor_name}</td>
                    <td className="py-5 text-gray-600 dark:text-gray-400 font-bold px-2">{d.quantity}</td>
                    <td className="py-5 px-2">
                      <span className={`px-3 py-1.5 rounded-lg text-xs font-black tracking-wide uppercase ${
                        d.status === 'DELIVERED' ? 'bg-green-100 text-green-700 dark:bg-green-900/30' :
                        d.status === 'AVAILABLE' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30' :
                        'bg-orange-100 text-orange-700 dark:bg-orange-900/30'
                      }`}>
                        {d.status}
                      </span>
                    </td>
                    <td className="py-5 text-gray-500 font-medium px-2">
                      {new Date(d.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* INQUIRIES TAB */}
        {activeTab === 'inquiries' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center pb-4 border-b border-gray-100 dark:border-slate-700">
              <div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Support & Contact Inquiries</h3>
                <p className="text-sm text-gray-500 mt-1">Messages sent by users from the public Contact page.</p>
              </div>
              <span className="text-xs font-black px-3 py-1.5 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 rounded-lg">
                {messages.length} {messages.length === 1 ? 'Message' : 'Messages'}
              </span>
            </div>

            {messages.length === 0 ? (
              <div className="text-center py-16">
                <MessageSquare className="w-16 h-16 text-gray-300 dark:text-slate-600 mx-auto mb-4" />
                <p className="text-gray-500 dark:text-gray-400 font-bold text-lg">No inquiries yet</p>
                <p className="text-gray-400 text-sm mt-1">Messages sent through the Contact Us form will appear here.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {messages.map((m) => (
                  <div 
                    key={m.id} 
                    className={`p-6 rounded-2xl border transition-all space-y-3 ${
                      !m.is_read 
                        ? 'border-emerald-500/40 bg-emerald-50/20 dark:bg-emerald-950/20 shadow-sm border-l-4 border-l-emerald-500' 
                        : 'border-gray-100 dark:border-slate-700/80 bg-gray-50/50 dark:bg-slate-900/40 opacity-85'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center space-x-3">
                        <div className={`w-10 h-10 rounded-full font-black flex items-center justify-center text-base ${
                          !m.is_read 
                            ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/30' 
                            : 'bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-gray-300'
                        }`}>
                          {m.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="flex items-center space-x-2">
                            <h4 className="font-bold text-gray-900 dark:text-white">{m.name}</h4>
                            {!m.is_read ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300">
                                New
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-gray-100 text-gray-500 dark:bg-slate-800 dark:text-gray-400">
                                Read
                              </span>
                            )}
                          </div>
                          <a 
                            href={`mailto:${m.email}`} 
                            className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
                          >
                            <Mail className="w-3.5 h-3.5" />
                            <span>{m.email}</span>
                          </a>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 text-xs text-gray-400">
                        <span>{m.created_at ? new Date(m.created_at).toLocaleString() : 'Just now'}</span>
                        
                        <button
                          onClick={() => handleToggleRead(m.id)}
                          className={`px-3 py-1.5 rounded-lg font-bold text-xs flex items-center space-x-1.5 transition-colors ${
                            m.is_read
                              ? 'bg-gray-200/80 hover:bg-gray-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-gray-700 dark:text-gray-200'
                              : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                          }`}
                          title={m.is_read ? "Mark as unread" : "Mark as read"}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{m.is_read ? 'Mark Unread' : 'Mark as Read'}</span>
                        </button>

                        <button
                          onClick={() => handleDeleteMessage(m.id)}
                          className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
                          title="Delete inquiry"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="p-4 bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700/60 text-sm text-gray-700 dark:text-gray-200 font-medium whitespace-pre-wrap leading-relaxed">
                      {m.message}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>

      {/* CREATE/EDIT USER MODAL */}
      {showUserModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl p-8 max-w-md w-full relative">
            <button 
              onClick={() => setShowUserModal(false)}
              className="absolute top-6 right-6 text-gray-400 hover:text-gray-600 dark:hover:text-white"
            >
              <X className="w-6 h-6" />
            </button>
            
            <h3 className="text-2xl font-black mb-6 dark:text-white tracking-tight">
              {editingUser ? 'Edit User Credentials' : 'Create New User'}
            </h3>
            
            <form onSubmit={handleUserSubmit} className="space-y-5">
              {formError && (
                <div className="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 p-3 rounded-lg text-sm font-bold border border-red-100 dark:border-red-800">
                  {formError}
                </div>
              )}
              
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Full Name</label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-red-500 font-medium dark:text-white"
                  value={userForm.name}
                  onChange={e => setUserForm({...userForm, name: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Email Address</label>
                <input
                  type="email"
                  required
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-red-500 font-medium dark:text-white"
                  value={userForm.email}
                  onChange={e => setUserForm({...userForm, email: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Access Role</label>
                <select
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-red-500 font-bold dark:text-white"
                  value={userForm.role}
                  onChange={e => setUserForm({...userForm, role: e.target.value})}
                >
                  <option value="DONOR">DONOR</option>
                  <option value="VOLUNTEER">VOLUNTEER</option>
                  <option value="NGO">NGO</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                  {editingUser ? 'New Password (leave blank to keep current)' : 'Password'}
                </label>
                <input
                  type="text"
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-red-500 font-medium dark:text-white"
                  placeholder={editingUser ? '••••••••' : 'Enter a strong password'}
                  value={userForm.password}
                  onChange={e => setUserForm({...userForm, password: e.target.value})}
                />
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 bg-red-600 hover:bg-red-700 text-white font-black rounded-xl transition-colors shadow-lg shadow-red-600/30 disabled:opacity-50"
                >
                  {loading ? 'Saving...' : editingUser ? 'Update User' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
