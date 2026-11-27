import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle2, Printer, ArrowLeft } from 'lucide-react';
import axios from 'axios';

export default function Receipt() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [donation, setDonation] = useState(null);
  
  useEffect(() => {
    // We just find it from the list for simplicity in this frontend
    const fetchDonation = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('/api/v1/donations/me', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const match = res.data.donations.find(d => d.id === id);
        if (match) setDonation(match);
      } catch (err) {
        console.error("Failed to load receipt", err);
      }
    };
    fetchDonation();
  }, [id]);

  if (!donation) return <div className="text-center py-20 font-bold dark:text-white">Loading Receipt...</div>;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex justify-between items-center print:hidden">
        <button onClick={() => navigate(-1)} title="Return to the dashboard" className="flex items-center space-x-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white font-bold">
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Dashboard</span>
        </button>
        <button 
          onClick={() => window.print()}
          title="Print or save as PDF"
          className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-2.5 rounded-lg font-bold hover:bg-blue-700 transition-colors"
        >
          <Printer className="w-5 h-5" />
          <span>Print Receipt</span>
        </button>
      </div>
      
      {/* The Printable Certificate */}
      <div className="bg-white dark:bg-slate-800 p-12 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 print:shadow-none print:border-none print:p-0">
        <div className="text-center mb-12 border-b-2 border-gray-100 dark:border-slate-700 pb-8">
          <h1 className="text-4xl font-black text-green-600 tracking-tighter mb-2">FOOD RESCUE CONNECT</h1>
          <p className="text-gray-500 dark:text-gray-400 font-bold tracking-widest uppercase text-sm">Official Tax Deduction Receipt</p>
        </div>
        
        <div className="flex justify-center mb-8">
          <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
            <CheckCircle2 className="w-10 h-10" />
          </div>
        </div>
        
        <div className="text-center space-y-4 mb-12">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Certificate of Donation</h2>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            This receipt acknowledges that on <span className="font-bold text-gray-900 dark:text-white">{new Date(donation.created_at).toLocaleDateString()}</span>, 
            a tax-deductible contribution of surplus food was successfully rescued and delivered to a verified NGO.
          </p>
        </div>
        
        <div className="bg-gray-50 dark:bg-slate-900 p-8 rounded-xl border border-gray-100 dark:border-slate-700 space-y-4">
          <div className="flex justify-between border-b border-gray-200 dark:border-slate-700 pb-4">
            <span className="font-bold text-gray-500 dark:text-gray-400">Receipt ID:</span>
            <span className="font-mono text-gray-900 dark:text-white">{donation.id}</span>
          </div>
          <div className="flex justify-between border-b border-gray-200 dark:border-slate-700 pb-4">
            <span className="font-bold text-gray-500 dark:text-gray-400">Donation Description:</span>
            <span className="font-bold text-gray-900 dark:text-white">{donation.food_description}</span>
          </div>
          <div className="flex justify-between border-b border-gray-200 dark:border-slate-700 pb-4">
            <span className="font-bold text-gray-500 dark:text-gray-400">Quantity Provided:</span>
            <span className="font-bold text-gray-900 dark:text-white">{donation.quantity} trays/boxes</span>
          </div>
          <div className="flex justify-between">
            <span className="font-bold text-gray-500 dark:text-gray-400">Final Status:</span>
            <span className="font-black text-green-600 uppercase tracking-wider">{donation.status}</span>
          </div>
        </div>
        
        <div className="mt-16 text-center text-sm text-gray-400">
          <p>This receipt is generated automatically by the Food Rescue Connect platform.</p>
          <p>Please keep this receipt for your tax records. Thank you for making a difference!</p>
        </div>
      </div>
    </div>
  );
}
