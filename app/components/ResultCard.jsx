
export default function ResultCard({ result }) {
  if (!result) return null

  return (
    <div className="w-full max-w-2xl bg-white rounded-xl shadow-md p-5 border border-gray-100">
      <h2 className="text-lg font-semibold text-gray-800 mb-3">📍 Result</h2>
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-blue-50 rounded-lg p-3">
          <p className="text-xs text-blue-500 font-medium uppercase">Latitude</p>
          <p className="text-xl font-bold text-blue-700">{result.lat}</p>
        </div>
        <div className="bg-green-50 rounded-lg p-3">
          <p className="text-xs text-green-500 font-medium uppercase">Longitude</p>
          <p className="text-xl font-bold text-green-700">{result.lon}</p>
        </div>
      </div>
      <div className="mt-3 bg-gray-50 rounded-lg p-3">
        <p className="text-xs text-gray-500 font-medium uppercase">Full Address</p>
        <p className="text-sm text-gray-700 mt-1">{result.display_name}</p>
      </div>
    </div>
  )
}