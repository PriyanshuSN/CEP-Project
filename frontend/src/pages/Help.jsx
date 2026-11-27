import React from 'react';
import LiquidGlass from '../components/LiquidGlass';
import { HelpCircle, ChevronRight } from 'lucide-react';

export default function Help() {
  const faqs = [
    {
      role: 'Restaurants / Donors',
      items: [
        { q: 'How do I donate food?', a: 'Log into your dashboard, enter the food description and quantity, and click Create Donation. The system will alert nearby NGOs.' },
        { q: 'When is the food picked up?', a: 'Once an NGO accepts your donation, a Volunteer Rider is notified. They will arrive shortly and provide an OTP for secure handoff.' }
      ]
    },
    {
      role: 'NGOs / Food Banks',
      items: [
        { q: 'How do I receive food?', a: 'Keep your dashboard open. When a nearby restaurant donates food, it appears in "Available Donations". Click Accept to claim it.' },
        { q: 'What is the drop-off OTP?', a: 'You must provide the drop-off OTP to the Volunteer when they arrive, proving that the food was successfully delivered to your NGO.' }
      ]
    },
    {
      role: 'Volunteers / Riders',
      items: [
        { q: 'How do I navigate to the locations?', a: 'On your map, click the "Navigate" button next to a task to automatically open Google Maps with the pickup and drop-off route pre-loaded.' },
        { q: 'How do I use OTPs?', a: 'When you arrive at the restaurant, ask them for their Pickup OTP. Enter it in your app. When you deliver to the NGO, ask them for their Drop-off OTP.' }
      ]
    }
  ];

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center py-8 px-4 sm:px-0">
      <LiquidGlass className="w-full max-w-4xl rounded-3xl shadow-2xl p-8 md:p-12 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl">
        <div className="flex items-center space-x-4 mb-8 border-b border-gray-200 dark:border-slate-700 pb-6">
          <HelpCircle className="w-10 h-10 text-green-600" />
          <h1 className="text-3xl font-black text-gray-900 dark:text-white">Help & FAQ</h1>
        </div>
        
        <div className="space-y-10">
          {faqs.map((section, idx) => (
            <div key={idx}>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 bg-green-50 dark:bg-green-900/20 inline-block px-4 py-2 rounded-lg border border-green-200 dark:border-green-800">
                {section.role}
              </h2>
              <div className="space-y-4">
                {section.items.map((item, i) => (
                  <div key={i} className="bg-gray-50 dark:bg-slate-800 p-5 rounded-2xl border border-gray-100 dark:border-slate-700">
                    <h3 className="font-bold text-gray-900 dark:text-white flex items-start">
                      <ChevronRight className="w-5 h-5 text-green-500 mr-2 shrink-0 mt-0.5" />
                      {item.q}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 mt-2 ml-7 font-medium leading-relaxed">
                      {item.a}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </LiquidGlass>
    </div>
  );
}
