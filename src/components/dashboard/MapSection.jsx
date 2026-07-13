import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import { motion } from 'framer-motion'
import { Map as MapIcon, Bird, Calendar, Clock } from 'lucide-react'
import { useEffect, useState } from 'react'
import axios from 'axios'
import UploadVideo from '../detection/UploadVideo'
import { X } from 'lucide-react'

// Fix for default marker icons in React-Leaflet
import icon from 'leaflet/dist/images/marker-icon.png'
import iconShadow from 'leaflet/dist/images/marker-shadow.png'

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
})

L.Marker.prototype.options.icon = DefaultIcon

const pulauRambutanCoords = [-5.9754, 106.6853]

export default function MapSection() {
  const [detections, setDetections] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedCoord, setSelectedCoord] = useState(null)

  function MapClickHandler() {
    useMapEvents({
      click(e) {
        setSelectedCoord({ lat: e.latlng.lat, lng: e.latlng.lng })
      },
    })
    return null
  }

  useEffect(() => {
    axios.get('http://localhost:8000/api/v1/birds')
      .then(res => {
        // Group by job_id (each video process is one point)
        const grouped = res.data.reduce((acc, bird) => {
          const jobId = bird.job_id || 'manual'
          if (!acc[jobId]) {
            acc[jobId] = {
              birds: [],
              location: bird.location || { lat: -5.9754, lng: 106.6853 }
            }
          }
          acc[jobId].birds.push(bird)
          return acc
        }, {})
        
        const markers = Object.entries(grouped).map(([jobId, data]) => ({
          id: jobId,
          lat: data.location.lat,
          lng: data.location.lng,
          birds: data.birds
        }))

        setDetections(markers)
      })
      .catch(() => {
         // Mock data if API fails
         setDetections([
          {
            id: 'job-8821', lat: -5.9748, lng: 106.6855,
            birds: [
              { label: 'Cangak Abu', confidence: 0.89, filename: 'bird_id1_sec0.0.jpg' },
              { label: 'Kuntul Perak', confidence: 0.92, filename: 'bird_id25_sec15.42.jpg' }
            ]
          }
        ])
      })
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="card" style={{ padding: 0, overflow: 'hidden', height: 500, position: 'relative' }}>
      <div style={{ 
        position: 'absolute', top: 16, left: 16, zIndex: 1000, 
        background: 'var(--bg-glass)', backdropFilter: 'blur(8px)',
        padding: '8px 14px', borderRadius: 12, border: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', gap: 10, pointerEvents: 'none'
      }}>
        <MapIcon size={18} color="var(--accent)" />
        <div>
          <div style={{ fontSize: 13, fontWeight: 700 }}>Hasil Pemrosesan Video</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Klik sembarang tempat di peta untuk upload video baru</div>
        </div>
      </div>

      <MapContainer 
        center={pulauRambutanCoords} 
        zoom={17} 
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={false}
      >
        <TileLayer
          url="https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}"
          attribution='&copy; Google Maps'
        />
        
        <MapClickHandler />
        
        {detections.map(marker => (
          <Marker key={marker.id} position={[marker.lat, marker.lng]}>
            <Popup className="bird-popup-enhanced">
              <div style={{ width: 340, maxWidth: '85vw' }}>
                <div style={{ marginBottom: 12 }}>
                  <div style={{ fontSize: 10, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: 0.5 }}>Video Processed</div>
                  <div style={{ fontWeight: 800, fontSize: 14, color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: 6 }}>
                    ID: {marker.id}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                    Total: {marker.birds.length} burung terdeteksi
                  </div>
                </div>
                
                <div style={{ 
                  display: 'flex', 
                  flexDirection: 'row', 
                  gap: 12, 
                  overflowX: 'auto', 
                  paddingBottom: 8,
                  scrollSnapType: 'x mandatory'
                }} className="horizontal-scroll">
                  {marker.birds.map((bird, i) => (
                    <div key={i} style={{ 
                      minWidth: 160,
                      scrollSnapAlign: 'start',
                      background: 'rgba(255,255,255,0.03)', 
                      border: '1px solid rgba(255,255,255,0.08)',
                      borderRadius: 10, padding: 8
                    }}>
                      <img 
                        src={`http://localhost:8000/images/${bird.filename}`}
                        alt={bird.label}
                        style={{ width: '100%', height: 90, objectFit: 'cover', borderRadius: 6, marginBottom: 8 }}
                        onError={(e) => { e.target.src = 'https://via.placeholder.com/200x90?text=Bird' }}
                      />
                      <div style={{ fontWeight: 600, fontSize: 12, textTransform: 'capitalize' }}>{bird.label}</div>
                      <div style={{ fontSize: 10, color: 'var(--text-secondary)', marginTop: 2 }}>
                        Akurasi: {(bird.confidence * 100).toFixed(0)}%
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Upload Modal */}
      {selectedCoord && (
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
          zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div className="card" style={{ width: 400, position: 'relative' }}>
            <button 
              onClick={() => setSelectedCoord(null)}
              style={{ position: 'absolute', right: 16, top: 16, background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
            >
              <X size={20} />
            </button>
            <h3 style={{ marginTop: 0, marginBottom: 8, fontSize: 16 }}>Upload Video di Titik Ini</h3>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 20 }}>
              Koordinat: {selectedCoord.lat.toFixed(5)}, {selectedCoord.lng.toFixed(5)}
            </p>
            <UploadVideo 
              coords={selectedCoord} 
              onJobCreated={() => setSelectedCoord(null)} 
            />
          </div>
        </div>
      )}

      <style>{`
        .bird-popup-enhanced .leaflet-popup-content-wrapper {
          background: #0d1520 !important;
          color: #fff !important;
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 16px !important;
          padding: 4px;
        }
        .bird-popup-enhanced .leaflet-popup-content {
          margin: 12px;
        }
        .bird-popup-enhanced .leaflet-popup-tip {
          background: #0d1520 !important;
        }
        .horizontal-scroll::-webkit-scrollbar {
          height: 6px;
        }
        .horizontal-scroll::-webkit-scrollbar-thumb {
          background: rgba(255,255,255,0.2);
          border-radius: 3px;
        }
        .horizontal-scroll::-webkit-scrollbar-track {
          background: rgba(0,0,0,0.2);
          border-radius: 3px;
        }
      `}</style>
    </div>
  )
}
