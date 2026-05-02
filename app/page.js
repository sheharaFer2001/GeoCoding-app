'use client'

import { useState } from 'react'
import dynamic from 'next/dynamic'
import SearchBar from './components/SearchBar'
import ResultCard from './components/ResultCard'
import { Search, MapPin, History, TriangleAlert, Map } from 'lucide-react'

const MapView = dynamic(() => import('./components/MapView'), { ssr: false })

export default function Home() {
  const [activeTab, setActiveTab] = useState('geocode')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [history, setHistory] = useState([])
  const [lat, setLat] = useState('')
  const [lon, setLon] = useState('')
  const [latError, setLatError] = useState('')
  const [lonError, setLonError] = useState('')

  const handleSearch = async (query) => {
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const res = await fetch(`/api/geocode?q=${encodeURIComponent(query)}`)
      const data = await res.json()

      if (!res.ok) {
        setError('Location not found. Please try a different search.')
        return
      }

      setResult(data)
      setHistory((prev) => {
        const updated = [{ query, data }, ...prev]
        return updated.slice(0, 5)
      })

    } catch (err) {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleReverse = async () => {
    const parsedLat = parseFloat(lat)
    const parsedLon = parseFloat(lon)

    if (!lat || !lon) {
      setError('Please enter both latitude and longitude.')
      return
    }

    if (isNaN(parsedLat) || isNaN(parsedLon)) {
      setError('Please enter valid numbers for latitude and longitude.')
      return
    }

    if (parsedLat < -90 || parsedLat > 90) {
      setError('Latitude must be between -90 and 90.')
      return
    }

    if (parsedLon < -180 || parsedLon > 180) {
      setError('Longitude must be between -180 and 180.')
      return
    }

    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const res = await fetch(`/api/reverse?lat=${parsedLat}&lon=${parsedLon}`)
      const data = await res.json()

      if (!res.ok || data.error) {
        setError('Could not find an address for these coordinates.')
        return
      }

      setResult({
        ...data,
        lat: parsedLat.toString(),
        lon: parsedLon.toString(),
      })

    } catch (err) {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleMapClick = async (clickLat, clickLon) => {
    if (activeTab !== 'reverse') return
    setLoading(true)
    setError(null)

    try {
      const res = await fetch(`/api/reverse?lat=${clickLat}&lon=${clickLon}`)
      const data = await res.json()
      setResult(data)
      setLat(clickLat.toString())
      setLon(clickLon.toString())
    } catch (err) {
      setError('Could not get address for this location.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-linear-to-br from-blue-50 to-indigo-100 flex flex-col items-center px-4 py-10 gap-6">

      
      <div className="text-center mb-2">
        <div className="flex items-center justify-center gap-2">
          <Map className="text-indigo-700 w-10 h-10" />
          <h1 className="text-4xl font-bold text-indigo-700">GeoLocator</h1>
        </div>
        <p className="text-gray-500 mt-2">Search any address or enter coordinates to get started</p>
      </div>

      
      <div className="flex w-full max-w-2xl bg-white rounded-xl shadow-sm border border-gray-200 p-1">
        <button
          onClick={() => { setActiveTab('geocode'); setResult(null); setError(null) }}
          className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition ${
            activeTab === 'geocode'
              ? 'bg-indigo-600 text-white shadow'
              : 'text-gray-500 hover:text-indigo-600'
          }`}
        >
          <div className="flex items-center justify-center gap-1">
            <Search className="w-4 h-4" />
            <span>Search by Location</span>
          </div>
          <p className="text-xs font-normal opacity-75">Address → Coordinates</p>
        </button>
        <button
          onClick={() => { setActiveTab('reverse'); setResult(null); setError(null) }}
          className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition ${
            activeTab === 'reverse'
              ? 'bg-indigo-600 text-white shadow'
              : 'text-gray-500 hover:text-indigo-600'
          }`}
        >
          <div className="flex items-center justify-center gap-1">
            <MapPin className="w-4 h-4" />
            <span>Search by Coordinates</span>
          </div>
          <p className="text-xs font-normal opacity-75">Coordinates → Address</p>
        </button>
      </div>

      
      {activeTab === 'geocode' && (
        <SearchBar onSearch={handleSearch} loading={loading} />
      )}

      
      {activeTab === 'reverse' && (
        <div className="flex flex-col gap-3 w-full max-w-2xl">
          <p className="text-sm text-gray-500 text-center">
            Enter coordinates manually or{' '}
            <span className="text-indigo-500 font-medium">click anywhere on the map</span>
          </p>

          <div className="flex gap-2 items-start">

            {/* Latitude Input */}
            <div className="flex flex-col flex-1 gap-1">
              <input
                type="number"
                value={lat}
                onChange={(e) => {
                  const val = e.target.value
                  setLat(val)
                  if (val === '') {
                    setLatError('Latitude is required')
                  } else if (parseFloat(val) < -90 || parseFloat(val) > 90) {
                    setLatError('Must be between -90 and 90')
                  } else {
                    setLatError('')
                  }
                }}
                placeholder="Latitude (e.g. 6.9271)"
                className={`w-full px-4 py-3 rounded-xl border shadow-sm focus:outline-none focus:ring-2 text-gray-700 transition
                  ${latError
                    ? 'border-red-400 focus:ring-red-400 bg-red-50'
                    : lat && !latError
                    ? 'border-green-400 focus:ring-green-400 bg-green-50'
                    : 'border-gray-300 focus:ring-indigo-500'
                  }`}
              />
              {latError && (
                <p className="text-xs text-red-500 pl-1 flex items-center gap-1">
                  <TriangleAlert className="w-3 h-3" />{latError}
                </p>
              )}
              {lat && !latError && (
                <p className="text-xs text-green-500 pl-1">✅ Valid latitude</p>
              )}
            </div>

            
            <div className="flex flex-col flex-1 gap-1">
              <input
                type="number"
                value={lon}
                onChange={(e) => {
                  const val = e.target.value
                  setLon(val)
                  if (val === '') {
                    setLonError('Longitude is required')
                  } else if (parseFloat(val) < -180 || parseFloat(val) > 180) {
                    setLonError('Must be between -180 and 180')
                  } else {
                    setLonError('')
                  }
                }}
                placeholder="Longitude (e.g. 79.8612)"
                className={`w-full px-4 py-3 rounded-xl border shadow-sm focus:outline-none focus:ring-2 text-gray-700 transition
                  ${lonError
                    ? 'border-red-400 focus:ring-red-400 bg-red-50'
                    : lon && !lonError
                    ? 'border-green-400 focus:ring-green-400 bg-green-50'
                    : 'border-gray-300 focus:ring-indigo-500'
                  }`}
              />
              {lonError && (
                <p className="text-xs text-red-500 pl-1 flex items-center gap-1">
                  <TriangleAlert className="w-3 h-3" />{lonError}
                </p>
              )}
              {lon && !lonError && (
                <p className="text-xs text-green-500 pl-1">✅ Valid longitude</p>
              )}
            </div>

            
            <button
              onClick={handleReverse}
              disabled={loading || !!latError || !!lonError || !lat || !lon}
              className="px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50 transition font-medium h-12.5"
            >
              {loading ? 'Loading...' : 'Search'}
            </button>

          </div>
        </div>
      )}

      
      {error && (
        <div className="w-full max-w-2xl bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3 text-sm">
          <div className="flex items-center gap-2">
            <TriangleAlert className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        </div>
      )}

      
      {result && <ResultCard result={result} />}

      
      <MapView result={result} onMapClick={handleMapClick} />

      
      {history.length > 0 && (
        <div className="w-full max-w-2xl bg-white rounded-xl shadow-md p-5 border border-gray-100">
          <div className="flex items-center gap-2 mb-3">
            <History className="w-4 h-4 text-gray-400" />
            <h2 className="text-sm font-semibold text-gray-500 uppercase">Recent Searches</h2>
          </div>
          <ul className="flex flex-col gap-2">
            {history.map((item, index) => (
              <li
                key={index}
                onClick={() => setResult(item.data)}
                className="flex justify-between items-center text-sm text-gray-700 bg-gray-50 hover:bg-indigo-50 cursor-pointer rounded-lg px-3 py-2 transition"
              >
                <span className="flex items-center gap-2">
                  <MapPin className="w-3 h-3 text-indigo-400" />
                  {item.query}
                </span>
                <span className="text-xs text-gray-400">
                  {parseFloat(item.data.lat).toFixed(4)}, {parseFloat(item.data.lon).toFixed(4)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

    </main>
  )
}