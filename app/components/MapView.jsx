'use client'

import { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'

// Fix Leaflet default marker icon broken in Next.js
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

// Moves the map smoothly to the new location
function FlyToLocation({ position }) {
  const map = useMap()
  useEffect(() => {
    if (position) {
      map.flyTo(position, 13)
    }
  }, [position, map])
  return null
}

// Handles map click events
function ClickHandler({ onMapClick }) {
  useMapEvents({
    click(e) {
      const { lat, lng } = e.latlng
      if (onMapClick) {
        onMapClick(lat, lng)
      }
    }
  })
  return null
}

export default function MapView({ result, onMapClick }) {
  const position = result
    ? [parseFloat(result.lat), parseFloat(result.lon)]
    : [7.8731, 80.7718]

  return (
    <div className="w-full max-w-2xl h-96 rounded-xl overflow-hidden shadow-md border border-gray-100">
      <MapContainer
        center={position}
        zoom={result ? 13 : 7}
        className="h-full w-full"
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='© OpenStreetMap contributors'
        />

        {/* Click handler — always active */}
        <ClickHandler onMapClick={onMapClick} />

        {result && (
          <>
            <Marker position={[parseFloat(result.lat), parseFloat(result.lon)]}>
              <Popup>{result.display_name}</Popup>
            </Marker>
            <FlyToLocation position={[parseFloat(result.lat), parseFloat(result.lon)]} />
          </>
        )}

      </MapContainer>
    </div>
  )
}