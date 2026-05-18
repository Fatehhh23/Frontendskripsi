# 🌐 AVATAR Frontend - Interactive Tsunami WebGIS

[![React](https://img.shields.io/badge/UI-React%2019-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Build-Vite-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![ArcGIS](https://img.shields.io/badge/GIS-ArcGIS%20SDK-0079c1?style=flat-square&logo=arcgis&logoColor=white)](https://developers.arcgis.com/javascript/latest/)
[![Tailwind](https://img.shields.io/badge/Style-Tailwind%20CSS-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)

Antarmuka pengguna modern untuk **AVATAR Tsunami Prediction System**. Aplikasi ini menyajikan visualisasi 3D yang imersif dan kontrol simulasi yang intuitif untuk analisis risiko tsunami di wilayah Selat Sunda.

---

## ✨ Features Highlight

-   **3D Scene Visualization**: Menggunakan **ArcGIS SceneView** untuk merepresentasikan topografi dan genangan tsunami dalam ruang tiga dimensi yang realistis.
-   **Dynamic Dashboard**: Monitoring real-time dengan grafik tinggi gelombang temporal menggunakan **Recharts**.
-   **Simulation Control**: Panel input parameter gempa yang responsif dengan validasi data di sisi klien.
-   **Responsive Design**: Dioptimalkan untuk berbagai ukuran layar menggunakan Tailwind CSS.
-   **State Management**: Alur data yang bersih menggunakan React Context untuk autentikasi dan status simulasi.

---

## 📁 Project Structure

```text
FrontendSkripsi/
├── components/          # Reusable components (Map, Charts, Panels)
│   ├── SimulationMap.tsx      # Main 3D GIS Visualization
│   ├── RealtimeMap.tsx        # Earthquake Monitoring Map
│   └── PredictionPanel.tsx    # Result analysis display
├── pages/               # Application routes (Home, Dashboard, Simulation)
├── services/            # API interaction layer (Axios)
├── context/             # Global state (Auth, UI)
├── styles/              # Global CSS & Animations
├── App.tsx              # Main routing logic
└── index.tsx            # Application entry point
```

---

## 🚀 Getting Started

### 1. Prerequisites
-   **Node.js 18+**
-   **npm** atau **yarn**

### 2. Installation
```bash
# Clone & Navigate
cd FrontendSkripsi

# Install dependencies
npm install
```

### 3. Configuration
Buat file `.env` di root folder `FrontendSkripsi`:
```env
VITE_API_URL=http://localhost:8001/api
```

### 4. Running the App
```bash
# Development mode
npm run dev
```
Aplikasi akan berjalan di `http://localhost:3000`.

---

## 🛠️ Technology Stack

| Library | Purpose |
|---------|---------|
| **React 19** | UI Library |
| **Vite** | Next-generation frontend tooling |
| **ArcGIS SDK** | Advanced mapping & 3D visualization |
| **Tailwind CSS** | Utility-first styling framework |
| **Lucide React** | Beautifully simple icons |
| **Axios** | Promise-based HTTP client |

---

## 👨‍💻 Author
**Muhamad Fatih Rizqi**
*Jurusan Teknik Elektro, Universitas Lampung*

---

[⬅️ Kembali ke Dokumentasi Root](../README.md)
