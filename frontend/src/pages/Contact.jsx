import React, { useState } from 'react';
import LiquidGlass from '../components/LiquidGlass';
import { Mail, Phone, MapPin, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import axios from 'axios';

export default function Contact() {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState({ loading: false, success: null, error: null });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ loading: true, success: null, error: null });
    try {
      const res = await axios.post('/api/v1/contact', formData);
      setStatus({ loading: false, success: res.data.message || 'Message sent successfully! Our team will get back to you soon.', error: null });
      setFormData({ name: '', email: '', message: '' });
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Failed to send message. Please try again.';
      setStatus({ loading: false, success: null, error: errorMsg });
    }
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center py-8 px-4 sm:px-0">
      <LiquidGlass className="w-full max-w-4xl rounded-3xl shadow-2xl p-8 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-white/20">
        <h1 className="text-3xl font-black text-gray-900 dark:text-white mb-6">Contact Us</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div>
            <p className="text-gray-600 dark:text-gray-400 mb-8 leading-relaxed font-medium">
              Have questions, found a bug, or want to partner with us? We'd love to hear from you. 
              Our team usually responds within 24 hours.
            </p>
            
            <div className="space-y-6">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-full text-green-600 dark:text-green-400">
                  <Mail className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-white">Email</h3>
                  <a href="mailto:contact@foodrescueconnect.duckdns.org" className="text-gray-600 dark:text-gray-400 hover:text-green-600 font-medium">contact@foodrescueconnect.duckdns.org</a>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-full text-blue-600 dark:text-blue-400">
                  <Phone className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-white">Emergency Hotline</h3>
                  <p className="text-gray-600 dark:text-gray-400 font-medium">+91 98765 43210</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-full text-purple-600 dark:text-purple-400">
                  <MapPin className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-white">Community Base</h3>
                  <p className="text-gray-600 dark:text-gray-400 font-medium">Pune, Maharashtra, India</p>
                </div>
              </div>
            </div>
          </div>
          
          <form className="space-y-4 bg-gray-50 dark:bg-slate-800 p-6 rounded-2xl border border-gray-100 dark:border-slate-700" onSubmit={handleSubmit}>
            {status.success && (
              <div className="p-4 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-xl border border-green-200 dark:border-green-800 flex items-start space-x-3 text-sm font-semibold">
                <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5 text-green-600 dark:text-green-400" />
                <span>{status.success}</span>
              </div>
            )}
            {status.error && (
              <div className="p-4 bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-xl border border-red-200 dark:border-red-800 flex items-start space-x-3 text-sm font-semibold">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
                <span>{status.error}</span>
              </div>
            )}

            <div>
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Your Name</label>
              <input 
                required 
                type="text" 
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Rahul Sharma"
                className="w-full px-4 py-2 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl dark:text-white focus:ring-2 focus:ring-green-500 focus:outline-none" 
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Email</label>
              <input 
                required 
                type="email" 
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="name@example.com"
                className="w-full px-4 py-2 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl dark:text-white focus:ring-2 focus:ring-green-500 focus:outline-none" 
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Message</label>
              <textarea 
                required 
                rows={4} 
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="How can we help you?"
                className="w-full px-4 py-2 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl dark:text-white resize-none focus:ring-2 focus:ring-green-500 focus:outline-none"
              ></textarea>
            </div>
            <button 
              type="submit" 
              disabled={status.loading}
              className="w-full py-3 mt-2 text-sm font-black rounded-xl text-white bg-green-600 hover:bg-green-700 transition-all flex items-center justify-center disabled:opacity-50"
            >
              <Send className="w-4 h-4 mr-2" /> {status.loading ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </LiquidGlass>
    </div>
  );
}
