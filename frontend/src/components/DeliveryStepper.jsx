import { CheckCircle2, Clock, Truck, MapPin, CheckSquare, PackageOpen } from 'lucide-react';
import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const STEPS = [
  { id: 'AVAILABLE', label: 'Received', icon: PackageOpen },
  { id: 'MATCHED_NGO', label: 'Matched', icon: CheckSquare },
  { id: 'VOLUNTEER_ASSIGNED', label: 'Assigned', icon: Clock },
  { id: 'IN_TRANSIT', label: 'On The Way', icon: Truck },
  { id: 'DELIVERED', label: 'Delivered', icon: CheckCircle2 }
];

export default function DeliveryStepper({ deliveryId, initialStatus = 'AVAILABLE' }) {
  const [currentStatus, setCurrentStatus] = useState(initialStatus);

  useEffect(() => {
    // In a real app, this URL would come from env
    const socket = io('');
    
    if (deliveryId) {
      socket.emit('join_delivery', { delivery_id: deliveryId });
      
      socket.on('delivery_updated', (data) => {
        if (data.delivery_id === deliveryId) {
          setCurrentStatus(data.status);
        }
      });
    }

    return () => socket.disconnect();
  }, [deliveryId]);

  const currentStepIndex = STEPS.findIndex(s => s.id === currentStatus);

  return (
    <div className="w-full py-6">
      <div className="flex items-center justify-between relative">
        <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-full h-1 bg-gray-200 dark:bg-slate-700 rounded-full" />
        
        {/* Active Progress Bar */}
        <div 
          className="absolute left-0 top-1/2 transform -translate-y-1/2 h-1 bg-green-500 rounded-full transition-all duration-500" 
          style={{ width: `${(Math.max(0, currentStepIndex) / (STEPS.length - 1)) * 100}%` }}
        />

        {STEPS.map((step, index) => {
          const isCompleted = index <= currentStepIndex;
          const isCurrent = index === currentStepIndex;
          const Icon = step.icon;

          return (
            <div key={step.id} className="relative z-10 flex flex-col items-center">
              <div 
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors duration-300 ${
                  isCompleted ? 'bg-green-500 text-white shadow-md' : 'bg-gray-100 text-gray-400 border-2 border-gray-200 dark:border-slate-600'
                } ${isCurrent ? 'ring-4 ring-green-100' : ''}`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <span className={`mt-3 text-xs font-bold uppercase tracking-wider ${
                isCompleted ? 'text-gray-900 dark:text-white' : 'text-gray-400'
              }`}>
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
