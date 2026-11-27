import React from 'react';
import LiquidGlass from '../components/LiquidGlass';
import { ShieldCheck, MapPin, Database } from 'lucide-react';

export default function Privacy() {
  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center py-8 px-4 sm:px-0">
      <LiquidGlass className="w-full max-w-4xl rounded-3xl shadow-2xl p-8 md:p-12 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl">
        <div className="flex items-center space-x-4 mb-8 border-b border-gray-200 dark:border-slate-700 pb-6">
          <ShieldCheck className="w-10 h-10 text-green-600" />
          <h1 className="text-3xl font-black text-gray-900 dark:text-white">Privacy Policy</h1>
        </div>
        
        <div className="space-y-8 text-gray-700 dark:text-gray-300 font-medium leading-relaxed">
          <section>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3">1. Information We Collect</h2>
            <p>
              When you register for an account, we collect your name, email address, phone number, and account role (Restaurant, NGO, or Volunteer). 
              For Restaurants and NGOs, we strictly require geographical coordinates (Latitude and Longitude) to facilitate the food rescue network.
            </p>
          </section>

          <section>
            <div className="flex items-center space-x-2 mb-3">
              <MapPin className="w-5 h-5 text-blue-500" />
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">2. Location Data Usage</h2>
            </div>
            <p>
              Your location data is critical for our application to work. We use it to:
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1">
              <li>Match nearby available food donations to NGOs.</li>
              <li>Show Volunteers the exact pickup and drop-off coordinates.</li>
              <li>Provide turn-by-turn navigation links via Google Maps to our riders.</li>
            </ul>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 border-l-4 border-blue-500 pl-3">
              Note: We do not track live locations in the background. We only store the static location you provide during registration.
            </p>
          </section>

          <section>
            <div className="flex items-center space-x-2 mb-3">
              <Database className="w-5 h-5 text-purple-500" />
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">3. Data Security</h2>
            </div>
            <p>
              Your passwords are securely hashed using bcrypt. We do not store plain-text passwords. 
              We will never sell your data to third parties. It is strictly used to facilitate charitable food rescues.
            </p>
          </section>
          
          <section>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3">4. Contact Us</h2>
            <p>
              If you wish to delete your account and clear your data, please contact us at <strong>admin@foodrescue.com</strong>.
            </p>
          </section>
        </div>
      </LiquidGlass>
    </div>
  );
}
