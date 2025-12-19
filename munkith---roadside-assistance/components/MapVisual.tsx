import React from 'react';
import { MapPin, Navigation } from 'lucide-react';

interface MapVisualProps {
  status: 'idle' | 'searching' | 'tracking';
  eta?: string;
}

export const MapVisual: React.FC<MapVisualProps> = ({ status, eta }) => {
  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden bg-gray-100 z-0">
      {/* Pattern mimicking roads */}
      <div className="absolute inset-0 map-pattern opacity-60"></div>
      
      {/* Random stylized "Roads" */}
      <div className="absolute top-1/2 left-0 w-full h-4 bg-gray-300 transform -rotate-12 translate-y-10"></div>
      <div className="absolute top-0 left-1/2 h-full w-4 bg-gray-300 transform rotate-45 translate-x-10"></div>
      
      {/* User Location Pulse */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex items-center justify-center">
        {status === 'searching' && (
           <div className="absolute w-64 h-64 bg-blue-500 rounded-full opacity-10 animate-ping"></div>
        )}
        <div className="relative z-10">
          <div className="w-4 h-4 bg-blue-600 rounded-full border-2 border-white shadow-lg animate-pulse"></div>
          <div className="absolute -top-10 -left-6 bg-white px-3 py-1 rounded-lg shadow-md text-xs font-bold whitespace-nowrap text-gray-700">
            موقعك الحالي
            <div className="absolute bottom-[-6px] left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] border-t-white"></div>
          </div>
        </div>
      </div>

      {/* Driver Simulation */}
      {status === 'tracking' && (
        <div className="absolute top-1/3 left-1/3 transition-all duration-1000 ease-linear animate-bounce">
             <div className="text-orange-500 transform -scale-x-100">
                <Navigation size={32} fill="currentColor" />
             </div>
             <div className="bg-orange-500 text-white text-[10px] px-2 py-0.5 rounded-full absolute -top-6 left-0 whitespace-nowrap">
                {eta}
             </div>
        </div>
      )}
    </div>
  );
};