import React from 'react';
import { Doctor, PresenceStatus } from '../types';
import { Stethoscope, Search, Clock, Calendar, User } from './Icons';

interface PublicDoctorDirectoryProps {
  doctors: Doctor[];
  specialities: string[];
  selectedSpeciality: string;
  onSelectSpeciality: (speciality: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

const formatTime12H = (timeStr: string) => {
  if (!timeStr) return '';
  const parts = timeStr.split(':');
  let hours = parseInt(parts[0], 10);
  const minutes = parts[1] || '00';
  if (isNaN(hours)) return timeStr;
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12;
  return `${hours}:${minutes} ${ampm}`;
};

const getPresenceBadge = (status: PresenceStatus) => {
  switch (status) {
    case 'AVAILABLE_NOW':
      return { label: 'Available Now', bg: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
    case 'SCHEDULED':
      return { label: 'Scheduled Today', bg: 'bg-blue-100 text-blue-800 border-blue-200' };
    case 'ON_LEAVE':
      return { label: 'On Leave', bg: 'bg-amber-100 text-amber-800 border-amber-200' };
    case 'UNAVAILABLE':
      return { label: 'Unavailable', bg: 'bg-red-100 text-red-800 border-red-200' };
    case 'NOT_CONFIRMED':
    default:
      return { label: 'Presence Unconfirmed', bg: 'bg-slate-100 text-slate-700 border-slate-200' };
  }
};

export const PublicDoctorDirectory: React.FC<PublicDoctorDirectoryProps> = ({
  doctors,
  specialities,
  selectedSpeciality,
  onSelectSpeciality,
  searchQuery,
  onSearchChange,
}) => {
  return (
    <div className="space-y-8">
      {/* Search and Filters Header */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-navy-900 flex items-center gap-2">
              <Stethoscope className="w-5 h-5 text-teal-600" />
              Specialist Doctors Directory
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Verified clinical consultants and department specialists at Dr. Durga Prasad Hospital
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search by name, qualification..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-teal-500 bg-slate-50"
            />
          </div>
        </div>

        {/* Speciality Filter Pills */}
        <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
          <button
            onClick={() => onSelectSpeciality('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
              selectedSpeciality === 'all'
                ? 'bg-navy-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            All Specialities
          </button>
          {specialities.map((spec) => (
            <button
              key={spec}
              onClick={() => onSelectSpeciality(spec)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                selectedSpeciality.toLowerCase() === spec.toLowerCase()
                  ? 'bg-teal-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {spec}
            </button>
          ))}
        </div>
      </div>

      {/* Doctor Cards or Empty State */}
      {doctors.length === 0 ? (
        <div className="bg-white rounded-xl border border-dashed border-slate-300 p-12 text-center max-w-lg mx-auto">
          <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
            <User className="w-6 h-6" />
          </div>
          <h4 className="text-base font-bold text-navy-900 mb-1">No Verified Doctors Listed</h4>
          <p className="text-xs text-slate-500 leading-relaxed mb-4">
            Doctor profiles are published only after formal administrative verification and onboarding. No sample or mock profiles are fabricated.
          </p>
          <div className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 p-2.5 rounded-lg">
            * Consultation timings and specialist listings are updated by authorized hospital management.
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {doctors.map((doc) => {
            const badge = getPresenceBadge(doc.presenceStatus);
            return (
              <div
                key={doc.id}
                className="bg-white rounded-xl border border-slate-200 hover:border-teal-500 hover:shadow-md transition-all p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-16 h-16 rounded-full bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                      {doc.photographUrl ? (
                        <img src={doc.photographUrl} alt={doc.fullName} className="w-full h-full object-cover" />
                      ) : (
                        <User className="w-8 h-8 text-slate-400" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] font-bold text-teal-700 uppercase tracking-wide truncate">
                          {doc.speciality}
                        </span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold shrink-0 ${badge.bg}`}>
                          {badge.label}
                        </span>
                      </div>
                      <h4 className="font-bold text-navy-900 text-base leading-snug mt-0.5 truncate">
                        {doc.fullName}
                      </h4>
                      <p className="text-xs text-slate-600 font-medium line-clamp-1 mt-0.5">
                        {doc.qualifications}
                      </p>
                    </div>
                  </div>

                  {doc.description && (
                    <p className="text-xs text-slate-600 line-clamp-2 mb-4 leading-relaxed">
                      {doc.description}
                    </p>
                  )}

                  {/* Schedule Details */}
                  <div className="bg-slate-50 rounded-lg p-3 space-y-2 text-xs border border-slate-100">
                    <div className="flex items-center gap-2 text-slate-700">
                      <Clock className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                      <span className="truncate">
                        <strong>Next Consultation:</strong> {doc.nextScheduledConsultation || 'Consult OPD'}
                      </span>
                    </div>
                    {doc.schedules && doc.schedules.length > 0 ? (
                      <div className="border-t border-slate-200/60 pt-2 mt-1 space-y-1">
                        <span className="text-[11px] font-bold text-slate-700 block">Consultation Timings:</span>
                        {doc.schedules.map((s) => (
                          <div key={s.id} className="text-[11px] text-slate-600 flex items-center justify-between">
                            <span className="font-semibold text-teal-800">{s.dayOfWeek}:</span>
                            <span className="font-mono">{formatTime12H(s.startTime)} – {formatTime12H(s.endTime)}</span>
                          </div>
                        ))}
                      </div>
                    ) : doc.consultationDays && doc.consultationDays.length > 0 && (
                      <div className="flex items-start gap-2 text-slate-700">
                        <Calendar className="w-3.5 h-3.5 text-teal-600 shrink-0 mt-0.5" />
                        <span className="text-[11px] leading-tight text-slate-600">
                          <strong>Days:</strong> {doc.consultationDays.join(', ')}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {doc.presenceNotes && (
                  <div className="mt-3 text-[11px] text-slate-500 italic border-t border-slate-100 pt-2">
                    {doc.presenceNotes}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
