import React from 'react';
import { DonationItem, DonationStatus } from '../types';
import { MapPinIcon, TruckIcon, UtensilsIcon } from './Icons';

interface LiveMapProps {
  donations: DonationItem[];
}

const LiveMap: React.FC<LiveMapProps> = ({ donations }) => {
  return (
    <div className="relative w-full h-[400px] bg-slate-50/50 overflow-hidden group">
      {/* Map Grid Pattern */}
      <div className="absolute inset-0 opacity-[0.03]" style={{ 
          backgroundImage: 'linear-gradient(#0f172a 1px, transparent 1px), linear-gradient(90deg, #0f172a 1px, transparent 1px)', 
          backgroundSize: '40px 40px' 
      }}></div>
      
      {/* Map Content - Mocking locations based on x/y percentage */}
      {donations.map((donation) => {
        let colorClass = "text-emerald-600 bg-white ring-emerald-100";
        if (donation.status === DonationStatus.ASSIGNED) colorClass = "text-amber-600 bg-white ring-amber-100";
        if (donation.status === DonationStatus.IN_TRANSIT) colorClass = "text-blue-600 bg-white ring-blue-100";

        return (
          <div
            key={donation.id}
            className={`absolute flex flex-col items-center transform -translate-x-1/2 -translate-y-1/2 transition-all duration-500 hover:scale-110 cursor-pointer z-10 group/marker`}
            style={{ left: `${donation.location.x}%`, top: `${donation.location.y}%` }}
          >
            {/* Pulse Effect */}
            <div className={`absolute w-full h-full rounded-full animate-ping opacity-20 ${donation.status === DonationStatus.IN_TRANSIT ? 'bg-blue-500' : 'bg-emerald-500'}`}></div>
            
            <div className={`relative p-2.5 rounded-xl shadow-lg ${colorClass} ring-4 transition-shadow hover:shadow-xl`}>
              {donation.status === DonationStatus.IN_TRANSIT ? <TruckIcon className="w-5 h-5" /> : <UtensilsIcon className="w-5 h-5" />}
            </div>
            
            {/* Tooltip */}
            <div className="absolute top-12 min-w-[120px] bg-white/90 backdrop-blur-md p-3 rounded-xl shadow-xl border border-slate-100 opacity-0 group-hover/marker:opacity-100 transition-all transform translate-y-2 group-hover/marker:translate-y-0 text-xs text-center pointer-events-none z-20">
              <p className="font-bold text-slate-900">{donation.donorName}</p>
              <p className="text-slate-500 font-medium capitalize mt-0.5">{donation.status.replace('_', ' ')}</p>
              <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-white rotate-45 border-t border-l border-slate-100"></div>
            </div>
          </div>
        );
      })}

      {/* Static Shelter Locations (Mock) */}
      {[
          { x: 80, y: 20, label: 'Downtown Shelter' },
          { x: 20, y: 70, label: 'Hope Haven' }
      ].map((shelter, idx) => (
        <div key={idx} className="absolute flex flex-col items-center group/shelter cursor-default" style={{ left: `${shelter.x}%`, top: `${shelter.y}%` }}>
            <div className="p-2.5 bg-slate-800 text-white rounded-xl shadow-lg border-2 border-slate-700 relative z-10 transition-transform group-hover/shelter:scale-110">
                <MapPinIcon className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold text-slate-500 mt-2 bg-white/90 backdrop-blur px-2 py-1 rounded-lg shadow-sm border border-slate-100">{shelter.label}</span>
        </div>
      ))}
    </div>
  );
};

export default LiveMap;