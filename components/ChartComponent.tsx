import React from 'react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { 
  Clock, 
  Waves, 
  Activity, 
  BarChart3, 
  TrendingUp, 
  AlertTriangle,
  Info
} from 'lucide-react';

interface ChartData {
  time: number; // Waktu dalam menit
  waveHeight: number; // Tinggi gelombang dalam meter
}

interface ChartComponentProps {
  data: ChartData[];
  eta?: number; // Estimated Time of Arrival (menit)
  maxHeight?: number; // Tinggi gelombang maksimum
}

const ChartComponent: React.FC<ChartComponentProps> = ({ data, eta, maxHeight }) => {
  
  // Fungsi untuk mendapatkan status bahaya berdasarkan tinggi gelombang
  const getHazardStatus = (height: number) => {
    if (height >= 3.0) return { label: 'AWAS', color: 'bg-red-600', text: 'text-red-600', border: 'border-red-600' };
    if (height >= 0.5) return { label: 'SIAGA', color: 'bg-orange-500', text: 'text-orange-500', border: 'border-orange-500' };
    return { label: 'WASPADA', color: 'bg-yellow-500', text: 'text-yellow-600', border: 'border-yellow-500' };
  };

  const status = maxHeight !== undefined ? getHazardStatus(maxHeight) : null;

  return (
    <div className="w-full space-y-8">
      {/* 1. Summary Cards Layer */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {eta !== undefined && (
          <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 to-indigo-700 p-6 rounded-2xl shadow-xl border border-blue-400/20 group transition-all hover:scale-[1.02]">
            <div className="absolute -right-4 -top-4 opacity-10 group-hover:scale-125 transition-transform duration-500">
                <Clock size={120} />
            </div>
            <div className="relative z-10">
              <div className="flex items-center gap-2 text-blue-100 font-semibold tracking-wide uppercase text-xs">
                <Clock size={16} />
                Estimated Time of Arrival
              </div>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-5xl font-black text-white">{eta}</span>
                <span className="text-xl font-bold text-blue-200">Menit</span>
              </div>
              <p className="mt-3 text-blue-100/80 text-sm italic">Perkiraan waktu gelombang mencapai pantai</p>
            </div>
          </div>
        )}

        {maxHeight !== undefined && (
          <div className={`relative overflow-hidden bg-gradient-to-br from-red-600 to-rose-700 p-6 rounded-2xl shadow-xl border border-red-400/20 group transition-all hover:scale-[1.02]`}>
            <div className="absolute -right-4 -top-4 opacity-10 group-hover:scale-125 transition-transform duration-500">
                <Waves size={120} />
            </div>
            <div className="relative z-10">
              <div className="flex items-center gap-2 text-red-100 font-semibold tracking-wide uppercase text-xs">
                <TrendingUp size={16} />
                Tinggi Gelombang Maksimum
              </div>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-5xl font-black text-white">{maxHeight.toFixed(2)}</span>
                <span className="text-xl font-bold text-red-200">Meter</span>
              </div>
              {status && (
                <div className="mt-4 flex items-center gap-2">
                    <span className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-black tracking-widest border border-white/30">
                        STATUS: {status.label}
                    </span>
                    <AlertTriangle size={14} className="animate-pulse" />
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 2. Main Charts Section */}
      <div className="grid grid-cols-1 gap-6">
        {/* Line Chart */}
        <div className="bg-white p-6 rounded-2xl shadow-md border border-slate-100">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
                <Activity size={20} />
              </div>
              <div>
                <h3 className="font-bold text-slate-800">Fluktuasi Tinggi Gelombang</h3>
                <p className="text-xs text-slate-500">Perubahan tinggi gelombang terhadap waktu setelah gempa</p>
              </div>
            </div>
            <div className="flex items-center gap-4 bg-slate-50 px-4 py-2 rounded-xl text-xs font-bold text-slate-600">
                <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                    <span>Gelombang (m)</span>
                </div>
                {maxHeight !== undefined && (
                  <div className="flex items-center gap-1.5 border-l border-slate-300 pl-4">
                      <div className="w-3 h-3 rounded-sm border-t-2 border-dashed border-red-400"></div>
                      <span>Puncak ({maxHeight.toFixed(2)}m)</span>
                  </div>
                )}
            </div>
          </div>

          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data} margin={{ top: 20, right: 30, left: -20, bottom: 0 }}>
                <defs>
                  <filter id="shadow" height="200%">
                    <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#3b82f6" floodOpacity="0.3" />
                  </filter>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="time" 
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748b', fontSize: 12, fontWeight: 600 }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748b', fontSize: 12, fontWeight: 600 }}
                  domain={[0, (maxHeight || 10) + 2]} // Pastikan Y-Axis cukup tinggi untuk maxHeight
                />
                <Tooltip
                  cursor={{ stroke: '#cbd5e1', strokeWidth: 1, strokeDasharray: '4 4' }}
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-white/95 backdrop-blur-md p-4 rounded-xl shadow-2xl border border-slate-100">
                          <p className="text-xs font-bold text-slate-400 mb-2">WAKTU: {label} MENIT</p>
                          <div className="flex items-center gap-2">
                            <Waves size={18} className="text-blue-600" />
                            <span className="text-2xl font-black text-slate-800">{payload[0].value.toFixed(2)}</span>
                            <span className="text-sm font-bold text-slate-500">METER</span>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                {eta !== undefined && (
                  <ReferenceLine x={eta} stroke="#6366f1" strokeDasharray="5 5" strokeWidth={2} label={{ position: 'top', value: 'Estimasi Tiba', fill: '#6366f1', fontSize: 10, fontWeight: 'bold' }} />
                )}
                {maxHeight !== undefined && (
                  <ReferenceLine y={maxHeight} stroke="#ef4444" strokeDasharray="3 3" strokeWidth={1} label={{ position: 'right', value: `Puncak: ${maxHeight.toFixed(2)}m`, fill: '#ef4444', fontSize: 10, fontWeight: 'bold' }} />
                )}
                <Line
                  type="monotone"
                  dataKey="waveHeight"
                  stroke="#3b82f6"
                  strokeWidth={4}
                  dot={{ r: 6, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 8, strokeWidth: 0, fill: '#1d4ed8' }}
                  filter="url(#shadow)"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Area Chart Section */}
        <div className="bg-slate-900 p-6 rounded-2xl shadow-xl border border-slate-800">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-2 bg-red-500/20 rounded-lg text-red-500">
              <BarChart3 size={20} />
            </div>
            <div>
              <h3 className="font-bold text-white">Distribusi Energi & Genangan</h3>
              <p className="text-xs text-slate-400">Representasi volume air yang masuk ke daratan</p>
            </div>
          </div>

          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.6} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                <XAxis 
                  dataKey="time" 
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  dy={5}
                />
                <YAxis 
                   axisLine={false}
                   tickLine={false}
                   tick={{ fill: '#94a3b8', fontSize: 11 }}
                   domain={[0, (maxHeight || 10) + 2]}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-slate-800 p-3 rounded-lg border border-slate-700 shadow-xl">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-red-500"></div>
                            <span className="text-white font-bold">{payload[0].value.toFixed(2)} m</span>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="waveHeight"
                  stroke="#ef4444"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#areaGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 3. Detailed Statistics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Cakupan Waktu', value: `${data.length > 0 ? data[data.length - 1].time : 0}`, unit: 'Menit', icon: '/assets/time_coverage.png', color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Titik Sampel', value: data.length, unit: 'Data', icon: '/assets/data_points.png', color: 'text-indigo-600', bg: 'bg-indigo-50' },
          { label: 'Rata-rata Tinggi', value: data.length > 0 ? (data.reduce((sum, d) => sum + d.waveHeight, 0) / data.length).toFixed(2) : '0.00', unit: 'Meter', icon: '/assets/avg_height.png', color: 'text-rose-600', bg: 'bg-rose-50' },
          { label: 'Tinggi Minimum', value: data.length > 0 ? Math.min(...data.map(d => d.waveHeight)).toFixed(2) : '0.00', unit: 'Meter', icon: '/assets/min_height.png', color: 'text-emerald-600', bg: 'bg-emerald-50' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm transition-all hover:shadow-md">
            <div className={`w-12 h-12 ${stat.bg} rounded-xl flex items-center justify-center mb-4 p-2`}>
                <img src={stat.icon} alt={stat.label} className="w-full h-full object-contain" />
            </div>
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{stat.label}</div>
            <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-black text-slate-800">{stat.value}</span>
                <span className="text-xs font-bold text-slate-500 uppercase">{stat.unit}</span>
            </div>
          </div>
        ))}
      </div>


    </div>
  );
};

export default ChartComponent;

