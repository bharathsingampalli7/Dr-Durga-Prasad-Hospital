import React, { useEffect, useRef } from 'react';
import { LocationInfo } from '../types';
import { MapPin, Navigation, ExternalLink, AlertCircle, ShieldCheck } from './Icons';

interface InteractiveMapProps {
  location: LocationInfo | null;
}

declare global {
  interface Window {
    L?: any;
  }
}

export const InteractiveMap: React.FC<InteractiveMapProps> = ({ location }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);

  const hasVerifiedCoordinates =
    location?.coordinatesVerified &&
    location.latitude !== undefined &&
    location.latitude !== null &&
    location.longitude !== undefined &&
    location.longitude !== null;

  useEffect(() => {
    // Only initialize Leaflet if exact coordinates are verified by administration
    if (!hasVerifiedCoordinates || !mapContainerRef.current) return;

    const lat = location.latitude!;
    const lng = location.longitude!;

    // Dynamically load Leaflet stylesheet if not loaded
    if (!document.getElementById('leaflet-css')) {
      const link = document.createElement('link');
      link.id = 'leaflet-css';
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }

    const initMap = () => {
      if (!window.L || !mapContainerRef.current) return;

      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
      }

      const map = window.L.map(mapContainerRef.current).setView([lat, lng], 16);
      mapInstanceRef.current = map;

      // OpenStreetMap Tile Layer
      window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '© OpenStreetMap contributors'
      }).addTo(map);

      // Hospital Marker
      const customIcon = window.L.divIcon({
        className: 'custom-hospital-marker',
        html: `<div style="background-color: #0c2340; border: 2px solid #0d9488; border-radius: 50%; width: 34px; height: 34px; display: flex; align-items: center; justify-content: center; color: white; box-shadow: 0 4px 6px rgba(0,0,0,0.3); font-size: 18px;">🏥</div>`,
        iconSize: [34, 34],
        iconAnchor: [17, 34],
        popupAnchor: [0, -32]
      });

      const marker = window.L.marker([lat, lng], { icon: customIcon }).addTo(map);

      const popupContent = `
        <div style="font-family: sans-serif; font-size: 12px; color: #1e293b; max-width: 220px;">
          <h4 style="margin: 0 0 4px 0; font-size: 14px; font-weight: bold; color: #0c2340;">${location.hospitalName}</h4>
          <p style="margin: 0 0 6px 0; color: #64748b;">${location.locationAddress}</p>
          <div style="font-size: 11px; color: #0d9488; font-weight: 600;">Landmark: ${location.landmark}</div>
        </div>
      `;

      marker.bindPopup(popupContent).openPopup();
    };

    if (window.L) {
      initMap();
    } else {
      const script = document.createElement('script');
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.onload = () => initMap();
      document.body.appendChild(script);
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [hasVerifiedCoordinates, location?.latitude, location?.longitude]);

  const defaultAddress = location?.locationAddress || "Dr. Durga Prasad Hospital, Near Udipi Hotel, Tuni Mandal, Kakinada District, Andhra Pradesh 533401, India.";
  const encodedAddress = encodeURIComponent(defaultAddress);
  const directionsUrl = location?.directionsUrl || `https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`;
  const googleMapsUrl = location?.googleMapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodedAddress}`;

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
      <div className="p-6 border-b border-slate-200 flex flex-wrap justify-between items-center gap-4">
        <div>
          <div className="flex items-center space-x-2 text-teal-700 font-semibold text-xs uppercase tracking-wider mb-1">
            <MapPin className="w-4 h-4 text-teal-600" />
            <span>Hospital Geographical Navigation</span>
          </div>
          <h3 className="text-xl font-bold text-navy-900">Hospital Location & Directions</h3>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-semibold shadow-sm transition-colors"
          >
            <Navigation className="w-3.5 h-3.5" />
            Get Directions
          </a>
          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Open in Google Maps
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Address Card */}
        <div className="lg:col-span-4 p-6 bg-slate-50 border-b lg:border-b-0 lg:border-r border-slate-200 space-y-4">
          <div>
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
              Registered Hospital Address
            </span>
            <p className="text-sm text-slate-800 font-medium leading-relaxed">
              {defaultAddress}
            </p>
          </div>

          <div className="space-y-2 text-xs text-slate-600 border-t border-slate-200 pt-3">
            <div className="flex justify-between">
              <span className="text-slate-500">Landmark:</span>
              <strong className="text-navy-900 font-semibold">{location?.landmark || "Near Udipi Hotel"}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Mandal:</span>
              <strong className="text-navy-900">{location?.mandal || "Tuni Mandal"}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">District:</span>
              <strong className="text-navy-900">{location?.district || "Kakinada District"}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Pincode:</span>
              <strong className="text-navy-900 font-mono">{location?.pincode || "533401"}</strong>
            </div>
          </div>

          {/* Coordinate Verification Status */}
          <div className={`p-3 rounded-lg text-xs flex items-start gap-2.5 ${
            hasVerifiedCoordinates
              ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
              : 'bg-amber-50 border border-amber-200 text-amber-800'
          }`}>
            {hasVerifiedCoordinates ? (
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            )}
            <div>
              <strong className="font-semibold block">
                {hasVerifiedCoordinates ? 'Verified Geographic Coordinates' : 'Address-Based Navigation'}
              </strong>
              <p className="text-[11px] mt-0.5 opacity-90 leading-tight">
                {hasVerifiedCoordinates
                  ? `Lat: ${location.latitude?.toFixed(4)}, Long: ${location.longitude?.toFixed(4)}. Marker pinned on OpenStreetMap.`
                  : 'Exact physical GPS coordinates must be verified by the hospital administrator. Interactive pin map will activate once verified.'}
              </p>
            </div>
          </div>
        </div>

        {/* Map Display / Fallback */}
        <div className="lg:col-span-8 min-h-[320px] bg-slate-100 flex flex-col justify-center items-center relative">
          {hasVerifiedCoordinates ? (
            <div ref={mapContainerRef} className="w-full h-full min-h-[350px] z-10" />
          ) : (
            <div className="p-8 text-center max-w-md">
              <div className="w-12 h-12 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center mx-auto mb-3">
                <MapPin className="w-6 h-6 text-slate-400" />
              </div>
              <h4 className="text-sm font-bold text-navy-900 mb-1">Interactive Map Pinned on Verification</h4>
              <p className="text-xs text-slate-500 mb-4 leading-relaxed">
                As per hospital platform policy, no guessed markers are placed until physical coordinates are administrator-verified. You can navigate right now using the address link below.
              </p>
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-navy-900 text-white rounded text-xs font-semibold hover:bg-slate-800 transition"
              >
                <Navigation className="w-3.5 h-3.5 text-teal-400" />
                Navigate to Near Udipi Hotel, Tuni
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
