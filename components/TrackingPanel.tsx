import React from 'react';
import { DonationItem, DonationStatus } from '../types';
import { TruckIcon } from './Icons';

interface TrackingPanelProps {
  activeDonations: DonationItem[];
}

const TrackingPanel: React.FC<TrackingPanelProps> = ({ activeDonations }) => {
  const deliveries = activeDonations.filter(d => 
    d.status === DonationStatus.IN_TRANSIT || d.status === DonationStatus.ASSIGNED
  );

  return (
    <div className="bg-white rounded-[2.5rem] p-8 shadow-xl border border-slate-100 h-full relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-full blur-3xl -mr-16 -mt-16"></div>
      
      <h2 className="text-xl font-bold text-slate-900 mb-8 flex items-center gap-3 relative z-10">
        <div className="p-2 bg-slate-100 rounded-xl">
            <TruckIcon className="text-slate-800 w-5 h-5" />
        </div>
        Live Tracking
      </h2>

      <div className="space-y-8 relative z-10">
        {deliveries.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-12 opacity-50">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                    <TruckIcon className="w-8 h-8 text-slate-300" />
                </div>
                <p className="text-slate-400 font-medium text-sm">No active deliveries.</p>
            </div>
        ) : (
            deliveries.map(delivery => (
            <div key={delivery.id} className="group relative pl-10">
                {/* Timeline Line */}
                <div className="absolute left-[11px] top-2 bottom-[-32px] w-[2px] bg-slate-100 group-last:hidden"></div>
                
                {/* Timeline Dot */}
                <div className="absolute left-0 top-1.5 w-6 h-6 rounded-full bg-emerald-100 border-4 border-white shadow-sm flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                </div>

                <div className="bg-slate-50/50 rounded-2xl p-4 border border-slate-100 hover:bg-white hover:shadow-md transition-all duration-300">
                    <div className="mb-2 flex justify-between items-start">
                        <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Pickup</span>
                            <h3 className="font-bold text-slate-900 leading-tight">{delivery.donorName}</h3>
                        </div>
                        <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider ${delivery.status === DonationStatus.IN_TRANSIT ? 'bg-blue-50 text-blue-600' : 'bg-amber-50 text-amber-600'}`}>
                            {delivery.status === DonationStatus.IN_TRANSIT ? 'On Route' : 'Assigned'}
                        </span>
                    </div>
                    
                    <p className="text-xs font-medium text-slate-500 mb-4 line-clamp-1">
                        {delivery.items.join(', ')}
                    </p>
                    
                    {/* Progress Bar */}
                    <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                        <div 
                            className="bg-gradient-to-r from-emerald-400 to-teal-500 h-1.5 rounded-full transition-all duration-1000 relative" 
                            style={{ width: delivery.status === DonationStatus.IN_TRANSIT ? '60%' : '10%' }}
                        >
                            <div className="absolute right-0 top-0 bottom-0 w-2 bg-white/50 blur-[2px]"></div>
                        </div>
                    </div>
                    <div className="flex justify-between mt-2 text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                        <span>Rest.</span>
                        <span>Shelter</span>
                    </div>
                </div>
            </div>
            ))
        )}
      </div>
    </div>
  );
};

export default TrackingPanel;