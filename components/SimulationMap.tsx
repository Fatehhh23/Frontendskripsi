import React, { useEffect, useRef, useState } from 'react';
import Map from '@arcgis/core/Map';
import SceneView from '@arcgis/core/views/SceneView';
import GraphicsLayer from '@arcgis/core/layers/GraphicsLayer';
import Graphic from '@arcgis/core/Graphic';
import Point from '@arcgis/core/geometry/Point';
import Polygon from '@arcgis/core/geometry/Polygon';
import SimpleMarkerSymbol from '@arcgis/core/symbols/SimpleMarkerSymbol';
import SimpleFillSymbol from '@arcgis/core/symbols/SimpleFillSymbol';
import BasemapGallery from '@arcgis/core/widgets/BasemapGallery';
import Expand from '@arcgis/core/widgets/Expand';

interface SimulationMapProps {
    tsunamiData?: {
        epicenter?: { latitude: number; longitude: number };
        inundationZones?: Array<{
            coordinates: number[][][];
            height: number;
        }>;
    };
    onMapClick?: (lat: number, lon: number) => void;
    mode?: 'AI' | 'HEURISTIC';
}

const SUNDA_STRAIT_BOUNDS = {
    minLat: -7.0,
    maxLat: -5.0,
    minLon: 104.5,
    maxLon: 106.5
};


/**
 * Sistem warna 6 level sesuai standar BMKG (sama seperti peta referensi):
 *   > 14m   → merah tua    #B71C1C
 *   10-14m  → merah        #F44336
 *   6-10m   → oranye tua   #E64A19
 *   3-6m    → oranye       #FF8F00
 *   0.5-3m  → kuning       #F9A825
 *   < 0.5m  → hijau        #388E3C
 */
function getInundationColor(height: number): { fill: number[]; outline: number[] } {
    if (height >= 14.0)        return { fill: [183, 28,  28,  0.82], outline: [120, 10, 10, 0.9] };
    if (height >= 10.0)        return { fill: [244, 67,  54,  0.78], outline: [180, 20, 20, 0.9] };
    if (height >=  6.0)        return { fill: [230, 74,  25,  0.76], outline: [170, 40,  5, 0.9] };
    if (height >=  3.0)        return { fill: [255, 143,  0,  0.73], outline: [200, 100, 0, 0.9] };
    if (height >=  0.5)        return { fill: [249, 168, 37,  0.68], outline: [200, 130, 0, 0.9] };
    /* < 0.5 = waspada */       return { fill: [ 56, 142, 60,  0.60], outline: [ 30,  90, 30, 0.8] };
}

const LEGEND_ITEMS = [
    { color: '#388E3C', label: '< 0.5 m',   desc: 'Waspada' },
    { color: '#F9A825', label: '0.5 – 3 m', desc: 'Bahaya Rendah' },
    { color: '#FF8F00', label: '3 – 6 m',   desc: 'Bahaya Sedang' },
    { color: '#E64A19', label: '6 – 10 m',  desc: 'Bahaya Tinggi' },
    { color: '#F44336', label: '10 – 14 m', desc: 'Bahaya Sangat Tinggi' },
    { color: '#B71C1C', label: '> 14 m',    desc: 'Bahaya Ekstrem' },
];

const SimulationMap: React.FC<SimulationMapProps> = ({ tsunamiData, onMapClick, mode = 'AI' }) => {
    const mapDiv = useRef<HTMLDivElement>(null);
    const [view, setView] = useState<SceneView | null>(null);
    const graphicsLayerRef  = useRef<GraphicsLayer | null>(null);
    const clickMarkerLayerRef = useRef<GraphicsLayer | null>(null);
    const boundaryLayerRef = useRef<GraphicsLayer | null>(null);
    const onMapClickRef = useRef(onMapClick);
    const modeRef = useRef(mode);

    useEffect(() => { onMapClickRef.current = onMapClick; }, [onMapClick]);
    useEffect(() => { modeRef.current = mode; }, [mode]);


    /* ─── Init ArcGIS Map ─────────────────────────────────────── */
    useEffect(() => {
        if (!mapDiv.current) return;

        const graphicsLayer   = new GraphicsLayer({ title: 'Tsunami Simulation' });
        const clickMarkerLayer = new GraphicsLayer({ title: 'Selected Location' });
        const boundaryLayer    = new GraphicsLayer({ title: 'Simulation Boundary' });
        
        graphicsLayerRef.current    = graphicsLayer;
        clickMarkerLayerRef.current  = clickMarkerLayer;
        boundaryLayerRef.current     = boundaryLayer;

        const map = new Map({
            basemap: 'oceans',
            ground: 'world-elevation',
            layers: [boundaryLayer, graphicsLayer, clickMarkerLayer],
        });


        const sceneView = new SceneView({
            container: mapDiv.current,
            map,
            camera: { position: { longitude: 105.8, latitude: -6.0, z: 800000 }, tilt: 0, heading: 0 },
            ui: { components: ['zoom', 'compass', 'navigation-toggle'] },
        });

        const bgExpand = new Expand({
            view: sceneView,
            content: new BasemapGallery({ view: sceneView }),
            expandTooltip: 'Ubah Tampilan Peta',
            expandIcon: 'basemap',
        });
        sceneView.ui.add(bgExpand, 'top-right');

        setView(sceneView);

        // Tambahkan batas wilayah Selat Sunda (DEM Area)
        const boundaryPolygon = new Polygon({
            rings: [[
                [SUNDA_STRAIT_BOUNDS.minLon, SUNDA_STRAIT_BOUNDS.maxLat],
                [SUNDA_STRAIT_BOUNDS.maxLon, SUNDA_STRAIT_BOUNDS.maxLat],
                [SUNDA_STRAIT_BOUNDS.maxLon, SUNDA_STRAIT_BOUNDS.minLat],
                [SUNDA_STRAIT_BOUNDS.minLon, SUNDA_STRAIT_BOUNDS.minLat],
                [SUNDA_STRAIT_BOUNDS.minLon, SUNDA_STRAIT_BOUNDS.maxLat]
            ]]
        });

        const boundaryGraphic = new Graphic({
            geometry: boundaryPolygon,
            symbol: new SimpleFillSymbol({
                color: [0, 112, 255, 0.05], // Subtle blue tint
                outline: {
                    color: [0, 255, 255, 0.8], // Cyan dashed
                    width: 2,
                    style: 'dash'
                }
            }),
            attributes: { title: 'Batas Wilayah Model AI (Selat Sunda)' }

        });
        boundaryLayer.add(boundaryGraphic);


        const clickHandle = sceneView.on('click', async (event) => {
            const response = await sceneView.hitTest(event);
            const hit = response.results.find(
                (r: any) => r.graphic?.layer === graphicsLayerRef.current
            );
            if (hit) return;                 // klik zona → biarkan popup

            if (event.mapPoint) {
                const lat = event.mapPoint.latitude;
                const lon = event.mapPoint.longitude;

                // Cek apakah di dalam bounds
                const isInside = 
                    lat >= SUNDA_STRAIT_BOUNDS.minLat && lat <= SUNDA_STRAIT_BOUNDS.maxLat &&
                    lon >= SUNDA_STRAIT_BOUNDS.minLon && lon <= SUNDA_STRAIT_BOUNDS.maxLon;

                // Tentukan validitas berdasarkan mode aktif
                const isValid = modeRef.current === 'AI' ? isInside : !isInside;

                if (clickMarkerLayerRef.current) {
                    clickMarkerLayerRef.current.removeAll();
                    
                    const markerColor = isValid ? [255, 255, 0, 1] : [255, 0, 0, 1]; // Kuning jika ok, Merah jika tidak valid
                    
                    const markerSymbol = new SimpleMarkerSymbol({
                        style: 'cross', color: markerColor, size: '18px',
                        outline: { color: [0, 0, 0], width: 2 },
                    });
                    const markerGraphic = new Graphic({
                        geometry: new Point({ latitude: lat, longitude: lon }),
                        symbol: markerSymbol,
                    });
                    clickMarkerLayerRef.current.add(markerGraphic);
                }
                
                onMapClickRef.current?.(lat, lon);
            }

        });

        return () => { clickHandle.remove(); sceneView.destroy(); };
    }, []);

    /* ─── Update zona genangan saat data berubah ──────────────── */
    useEffect(() => {
        if (!view || !graphicsLayerRef.current || !tsunamiData) return;

        graphicsLayerRef.current.removeAll();
        clickMarkerLayerRef.current?.removeAll();

        /* 1. Episentrum (lingkaran ungu / magenta) */
        if (tsunamiData.epicenter) {
            const { latitude, longitude } = tsunamiData.epicenter;

            graphicsLayerRef.current.add(new Graphic({
                geometry: new Point({ longitude, latitude }),
                symbol: new SimpleMarkerSymbol({
                    style: 'circle', color: [255, 0, 255, 0.92], size: '22px',
                    outline: { color: [255, 255, 255], width: 2 },
                }),
                attributes: { title: 'Pusat Episentrum (Simulasi)' },
                popupTemplate: {
                    title: '{title}',
                    content: `<b>Status:</b> <span style="color:red;font-weight:bold">BAHAYA (Simulasi)</span><br>
                              <b>Koordinat:</b> ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
                },
            }));
        }

        /* 2. Zona genangan — 6 level warna BMKG */
        const zones = tsunamiData.inundationZones ?? [];
        if (zones.length === 0) return;

        zones.forEach((zone) => {
            if (!zone.coordinates || zone.coordinates.length === 0) return;

            // Validasi: setiap ring harus punya minimal 4 titik dan tertutup
            const validRings = zone.coordinates.filter(ring =>
                Array.isArray(ring) && ring.length >= 4
            );
            if (validRings.length === 0) return;

            const { fill, outline } = getInundationColor(zone.height);

            validRings.forEach((ring) => {
                graphicsLayerRef.current!.add(new Graphic({
                    geometry: new Polygon({ rings: [ring] }),
                    symbol: new SimpleFillSymbol({
                        color: fill,
                        outline: { color: outline, width: 0.5 },
                    }),
                    attributes: { height: zone.height },
                    popupTemplate: {
                        title: '🌊 Zona Genangan Tsunami',
                        content: `
                            <b>Kedalaman genangan:</b> ${zone.height.toFixed(2)} m<br/>
                            <b>Status:</b> ${
                                zone.height >= 14  ? '🔴 Bahaya Ekstrem'          :
                                zone.height >= 10  ? '🔴 Bahaya Sangat Tinggi'    :
                                zone.height >=  6  ? '🟠 Bahaya Tinggi'           :
                                zone.height >=  3  ? '🟠 Bahaya Sedang'           :
                                zone.height >= 0.5 ? '🟡 Bahaya Rendah'           :
                                                     '🟢 Waspada'
                            }
                        `,
                    },
                }));
            });
        });

        /* Zoom ke seluruh zona */
        if (graphicsLayerRef.current.graphics.length > 0) {
            view.goTo(
                { target: graphicsLayerRef.current.graphics, tilt: 50 },
                { duration: 800 }
            ).catch(() => { /* ignore abort */ });
        }

    }, [tsunamiData, view]);

    /* ─── Render ─────────────────────────────────────────────── */
    return (
        <div className="relative w-full h-full">
            <div ref={mapDiv} className="w-full h-full" />

            {/* Zoom Controls */}
            <div
                className="absolute bottom-36 right-4 bg-white/95 backdrop-blur-md rounded-xl shadow-lg border border-gray-200 p-2"
                style={{ zIndex: 50 }}
            >
                <div className="flex gap-1.5">
                    <button
                        onClick={() => view?.goTo({ zoom: (view.zoom || 8) + 1 })}
                        className="bg-white hover:bg-gray-100 text-gray-700 p-2 rounded-lg shadow-sm border border-gray-200 transition-all"
                        title="Zoom In"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                    </button>
                    <button
                        onClick={() => view?.goTo({ zoom: (view.zoom || 8) - 1 })}
                        className="bg-white hover:bg-gray-100 text-gray-700 p-2 rounded-lg shadow-sm border border-gray-200 transition-all"
                        title="Zoom Out"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M20 12H4" />
                        </svg>
                    </button>
                    <button
                        onClick={() => view?.goTo({ center: [105.8, -6.0], zoom: 8, tilt: 60, heading: 0 })}
                        className="bg-white hover:bg-gray-100 text-gray-700 p-2 rounded-lg shadow-sm border border-gray-200 transition-all"
                        title="Reset View"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                        </svg>
                    </button>
                </div>
            </div>

            {/* Legenda 6 Level BMKG */}
            <div className="absolute bottom-0 left-0 right-0" style={{ zIndex: 50 }}>
                <div className="bg-white/95 backdrop-blur-md border-t-2 border-gray-300 shadow-2xl">

                    {/* Header bar */}
                    <div className="bg-gradient-to-r from-orange-600 to-red-700 px-4 py-2">
                        <h3 className="font-bold text-white text-sm flex items-center justify-center gap-2 tracking-wide uppercase">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                            Potensi Kedalaman Genangan Tsunami (meter)
                        </h3>
                    </div>

                    {/* Legend items */}
                    <div className="px-4 py-2.5 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5">
                        {LEGEND_ITEMS.map(({ color, label, desc }) => (
                            <div key={label} className="flex items-center gap-1.5">
                                <div
                                    className="w-6 h-4 rounded shadow-sm border border-gray-300 flex-shrink-0"
                                    style={{ backgroundColor: color }}
                                />
                                <div className="leading-tight">
                                    <span className="text-xs font-bold text-gray-800 block">{label}</span>
                                    <span className="text-[10px] text-gray-500">{desc}</span>
                                </div>
                            </div>
                        ))}

                        {/* Separator */}
                        <div className="w-px h-8 bg-gray-300 mx-1" />

                        {/* Episentrum */}
                        <div className="flex items-center gap-1.5">
                            <div className="w-4 h-4 rounded-full bg-fuchsia-500 border-2 border-white shadow flex-shrink-0" />
                            <span className="text-xs font-bold text-gray-800">Episentrum</span>
                        </div>

                        {/* Boundary */}
                        <div className="flex items-center gap-1.5 ml-2">
                            <div className="w-6 h-0.5 bg-cyan-400 border-t-2 border-dashed border-cyan-500 flex-shrink-0" />
                            <span className="text-xs font-bold text-gray-800">Batas Wilayah AI</span>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default SimulationMap;
