
import React, { useState, useEffect } from 'react';
import { AlertTriangle, Clock, Waves, MapPin, TrendingUp, Users, ChevronDown, ChevronUp, X, Activity, RefreshCw } from 'lucide-react';

interface PredictionData {
  eta: number; // Estimated Time of Arrival (menit)
  maxWaveHeight: number; // Tinggi gelombang maksimum (meter)
  affectedArea: number; // Luas area terdampak (km²)

  tsunamiCategory: 'Low' | 'Medium' | 'High' | 'Extreme';
  magnitude?: number;
  depth?: number;
  impactZones: {
    name: string;
    distance: number; // Jarak dari epicenter (km)
    eta: number; // ETA untuk zona ini (menit)
    waveHeight: number; // Tinggi gelombang di zona ini (meter)
  }[];
}

interface PredictionPanelProps {
  data: PredictionData | null;
  isVisible: boolean;
  onClose?: () => void;
  onRestart?: () => void;
}

const PredictionPanel: React.FC<PredictionPanelProps> = ({ data, isVisible, onClose, onRestart }) => {
  const [countdown, setCountdown] = useState<number | null>(null);
  const [showZones, setShowZones] = useState(false);

  // Countdown timer untuk ETA
  useEffect(() => {
    if (data && data.eta) {
      setCountdown(data.eta * 60); // Konversi menit ke detik

      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev === null || prev <= 0) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [data]);

  if (!isVisible || !data) return null;

  const getCategoryGradient = (category: string) => {
    switch (category) {
      case 'Low': return 'from-amber-400 to-orange-500';
      case 'Medium': return 'from-orange-500 to-red-500';
      case 'High': return 'from-red-600 to-rose-600';
      case 'Extreme': return 'from-purple-600 to-indigo-800';
      default: return 'from-gray-500 to-gray-700';
    }
  };

  const getCategoryText = (category: string) => {
    switch (category) {
      case 'Low': return 'Bahaya Rendah';
      case 'Medium': return 'Bahaya Sedang';
      case 'High': return 'Bahaya Tinggi';
      case 'Extreme': return 'Bahaya Ekstrem';
      default: return 'Unknown';
    }
  };

  const formatCountdown = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="w-full bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden mb-2 animate-fade-in relative">
      {/* Top Main Panel (Horizontal on Desktop) */}
      <div className="flex flex-col lg:flex-row">

        {/* Left: Alert Status */}
        <div className={`lg:w-1/4 p-5 flex flex-col justify-center relative overflow-hidden bg-gradient-to-br ${getCategoryGradient(data.tsunamiCategory)} text-white`}>
          <div className="relative z-10 flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <AlertTriangle className="w-6 h-6 animate-pulse drop-shadow-md" />
                <h3 className="font-bold text-lg leading-tight drop-shadow-md">Peringatan Tsunami</h3>
              </div>
              <p className="text-sm font-medium opacity-95 drop-shadow-md">{getCategoryText(data.tsunamiCategory)}</p>
            </div>
            {onClose && (
              <button
                onClick={onClose}
                className="lg:hidden bg-black/20 hover:bg-black/30 text-white rounded-full p-1.5 transition backdrop-blur-md border border-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {countdown !== null && countdown > 0 && (
            <div className="mt-4 flex items-center gap-3 bg-black/30 rounded-xl p-3 backdrop-blur-md border border-white/20 w-fit shadow-inner">
              <Clock className="w-5 h-5 animate-spin-slow text-red-100" style={{ animationDuration: '3s' }} />
              <div>
                <div className="text-[10px] uppercase tracking-wider text-white/80 font-bold mb-0.5">Waktu Tiba</div>
                <div className="text-2xl font-bold font-mono leading-none tracking-wider text-white">{formatCountdown(countdown)}</div>
              </div>
            </div>
          )}
          <Waves className="absolute -bottom-6 -right-6 w-32 h-32 opacity-15" />
        </div>

        {/* Middle: Key Metrics */}
        <div className="lg:w-2/4 p-4 grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="bg-blue-50 p-3 rounded-xl border border-blue-100 flex flex-col items-center justify-center text-center transition-all hover:shadow-md hover:-translate-y-0.5">
            <img src="/assets/time_coverage - Copy.png" alt="ETA" className="w-8 h-8 object-contain mb-1" />
            <span className="text-[11px] text-blue-800 font-semibold mb-1 uppercase tracking-wide">ETA Gelombang</span>
            <span className="text-xl font-bold text-blue-900">{data.eta} <span className="text-xs font-medium">min</span></span>
          </div>

          <div className="bg-rose-50 p-3 rounded-xl border border-rose-100 flex flex-col items-center justify-center text-center transition-all hover:shadow-md hover:-translate-y-0.5">
            <img src="/assets/min_height - Copy.png" alt="Tinggi Max" className="w-8 h-8 object-contain mb-1" />
            <span className="text-[11px] text-rose-800 font-semibold mb-1 uppercase tracking-wide">Tinggi Max</span>
            <span className="text-xl font-bold text-rose-900">{data.maxWaveHeight.toFixed(1)} <span className="text-xs font-medium">m</span></span>
          </div>

          <div className="bg-amber-50 p-3 rounded-xl border border-amber-100 flex flex-col items-center justify-center text-center transition-all hover:shadow-md hover:-translate-y-0.5">
            <img src="/assets/province.png" alt="Area Terdampak" className="w-8 h-8 object-contain mb-1" />
            <span className="text-[11px] text-amber-800 font-semibold mb-1 uppercase tracking-wide">Area Terdampak</span>
            <span className="text-xl font-bold text-amber-900">{data.affectedArea.toFixed(1)} <span className="text-xs font-medium">km²</span></span>
          </div>

          <div className="bg-purple-50 p-3 rounded-xl border border-purple-100 flex flex-col items-center justify-center text-center transition-all hover:shadow-md hover:-translate-y-0.5">
            <img src="/assets/live-streaming.png" alt="Magnitudo" className="w-8 h-8 object-contain mb-1" />
            <span className="text-[11px] text-purple-800 font-semibold mb-1 uppercase tracking-wide">Magnitudo</span>
            <span className="text-xl font-bold text-purple-900">{data.magnitude || '-'} <span className="text-xs font-medium">Mw</span></span>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="lg:w-1/4 p-4 border-t lg:border-t-0 lg:border-l border-gray-100 bg-gray-50/50 flex flex-col justify-center gap-3 relative">
          {onClose && (
            <button
              onClick={onClose}
              className="hidden lg:flex absolute top-2 right-2 text-gray-400 hover:text-gray-700 bg-white hover:bg-gray-100 rounded-full p-1.5 transition shadow-sm border border-gray-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-xl shadow-md transition-all hover:shadow-lg flex items-center justify-center gap-2 group transform active:scale-95 mt-4 lg:mt-0">
            <AlertTriangle className="w-4 h-4 group-hover:scale-110 transition-transform" />
            Aktifkan Evakuasi
          </button>

          <button
            onClick={() => setShowZones(!showZones)}
            className="w-full text-xs font-bold text-gray-600 hover:text-blue-600 bg-white border border-gray-200 hover:border-blue-200 py-2 rounded-lg flex items-center justify-center gap-1 transition-colors shadow-sm"
          >
            {showZones ? 'Tutup Detail Zona' : `Lihat ${data.impactZones.length} Zona Terdampak`}
            {showZones ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {onRestart && (
            <button
              onClick={onRestart}
              className="w-full text-xs font-bold text-blue-600 hover:bg-blue-50 bg-white border border-blue-200 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <RefreshCw className="w-3 h-3" />
              Simulasi Baru
            </button>
          )}
        </div>
      </div>

      {/* Expandable Zones Section */}
      {showZones && (
        <div className="border-t border-gray-200 bg-gray-50 p-4 animate-slide-down">
          <h4 className="font-bold text-sm text-gray-800 mb-3 flex items-center gap-2 bg-white inline-flex px-3 py-1.5 rounded-lg border border-gray-200 shadow-sm">
            <TrendingUp className="w-4 h-4 text-blue-500" />
            Detail Peringatan Berdasarkan Zona
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 max-h-64 overflow-y-auto pr-1 pb-1">
            {data.impactZones.map((zone, index) => (
              <div key={index} className="bg-white p-3.5 rounded-xl border border-gray-200 shadow-sm hover:border-blue-300 transition-colors">
                <div className="flex justify-between items-start mb-3">
                  <span className="font-bold text-sm text-gray-800 truncate pr-2" title={zone.name}>{zone.name}</span>
                  <span className="text-[10px] font-bold bg-gray-100 border border-gray-200 px-2 py-0.5 rounded-md text-gray-600 whitespace-nowrap">
                    {zone.distance.toFixed(1)} km
                  </span>
                </div>
                <div className="flex items-center justify-between bg-gray-50 rounded-lg p-2 border border-gray-100">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">ETA</span>
                    <span className="font-bold text-sm text-blue-700">{zone.eta}m</span>
                  </div>
                  <div className="w-px h-6 bg-gray-300"></div>
                  <div className="flex flex-col text-right">
                    <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Tinggi</span>
                    <span className="font-bold text-sm text-rose-700">{zone.waveHeight.toFixed(1)}m</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default PredictionPanel;
