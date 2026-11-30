import React from 'react';
import { PublicBedAvailability } from '../types';
import { Bed, AlertCircle } from './Icons';

interface PublicBedAvailabilitySectionProps {
  availabilities: PublicBedAvailability[];
}

export const PublicBedAvailabilitySection: React.FC<PublicBedAvailabilitySectionProps> = ({ availabilities }) => {
  const totalBeds = availabilities.reduce((acc, a) => acc + a.totalBeds, 0);
  const totalAvailable = availabilities.reduce((acc, a) => acc + a.availableBeds, 0);
  const totalOccupied = availabilities.reduce((acc, a) => acc + a.occupiedBeds, 0);

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
      <div className="p-6 border-b border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center space-x-2 text-teal-700 font-semibold text-xs uppercase tracking-wider mb-1">
            <Bed className="w-4 h-4 text-teal-600" />
            <span>Real-time Clinical Infrastructure</span>
          </div>
          <h3 className="text-xl font-bold text-navy-900">Hospital Bed Availability</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Aggregated ward capacity across configured operational inpatient departments
          </p>
        </div>

        {/* Global Stats Summary */}
        <div className="flex items-center gap-2 text-xs">
          <span className="px-3 py-1.5 bg-slate-100 rounded-lg font-semibold text-slate-700">
            Total Beds: <strong className="text-navy-900">{totalBeds}</strong>
          </span>
          <span className="px-3 py-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg font-semibold">
            Available: <strong>{totalAvailable}</strong>
          </span>
          <span className="px-3 py-1.5 bg-amber-50 text-amber-800 border border-amber-200 rounded-lg font-semibold">
            Occupied: <strong>{totalOccupied}</strong>
          </span>
        </div>
      </div>

      {/* Mandatory Notice */}
      <div className="p-4 bg-amber-50/80 border-b border-amber-200/80 text-amber-900 text-xs flex items-start gap-2.5">
        <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong className="font-bold">Important Patient Notice:</strong> Availability is subject to confirmation by hospital staff. Please contact the hospital before visiting.
          <span className="block text-[11px] text-amber-800 mt-0.5">
            Zero individual patient details or identifiers are published publicly to uphold patient privacy and confidentiality regulations.
          </span>
        </div>
      </div>

      {/* Availability Table */}
      {availabilities.length === 0 ? (
        <div className="p-10 text-center text-slate-400 text-xs">
          <Bed className="w-8 h-8 mx-auto text-slate-300 mb-2" />
          No operational wards or bed categories currently published by hospital staff.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-100 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="p-3.5 pl-6">Ward & Unit</th>
                <th className="p-3.5">Bed Category</th>
                <th className="p-3.5 text-center">Total Beds</th>
                <th className="p-3.5 text-center">Available</th>
                <th className="p-3.5 text-center">Occupied</th>
                <th className="p-3.5 text-center">Maintenance</th>
                <th className="p-3.5 text-right pr-6">Last Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {availabilities.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-50 transition">
                  <td className="p-3.5 pl-6 font-bold text-navy-900">{item.wardName}</td>
                  <td className="p-3.5 font-medium text-teal-700">{item.bedCategory}</td>
                  <td className="p-3.5 text-center font-semibold">{item.totalBeds}</td>
                  <td className="p-3.5 text-center">
                    <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 font-bold rounded-full">
                      {item.availableBeds}
                    </span>
                  </td>
                  <td className="p-3.5 text-center">
                    <span className="px-2.5 py-1 bg-amber-100 text-amber-800 font-semibold rounded-full">
                      {item.occupiedBeds}
                    </span>
                  </td>
                  <td className="p-3.5 text-center text-slate-500 font-medium">
                    {item.maintenanceBeds}
                  </td>
                  <td className="p-3.5 text-right pr-6 text-slate-400 font-mono text-[11px]">
                    {item.lastUpdatedTime ? new Date(item.lastUpdatedTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recently'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
