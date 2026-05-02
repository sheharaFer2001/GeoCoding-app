'use client'

import { useEffect, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'


delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

function FlyToLocation({ position }) {
  const map = useMap()
  useEffect(() => {
    if (position) {
      map.flyTo(position, 13)
    }
  }, [position, map])
  return null
}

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
  // Wait until component is fully mounted in the browser
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  // Don't render map at all until browser is ready
  if (!isMounted) {
    return (
      <div className="w-full max-w-2xl h-96 rounded-xl overflow-hidden shadow-md border border-gray-100 bg-gray-100 flex items-center justify-center">
        <p className="text-gray-400 text-sm">Loading map...</p>
      </div>
    )
  }

  const position = result
    ? [parseFloat(result.lat), parseFloat(result.lon)]
    : [7.8731, 80.7718]

  const mapKey = result ? `${result.lat}-${result.lon}` : 'default'

  return (
    <div className="w-full max-w-2xl h-96 rounded-xl overflow-hidden shadow-md border border-gray-100">
      <MapContainer
        key={mapKey}
        center={position}
        zoom={result ? 13 : 7}
        className="h-full w-full"
        // Prevent Leaflet from reusing old DOM references
        whenReady={() => {}}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='© OpenStreetMap contributors'
        />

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