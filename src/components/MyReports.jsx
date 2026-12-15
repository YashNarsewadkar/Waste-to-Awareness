
import { useEffect, useState } from 'react'
import { RefreshCw, FileText, MapPin } from 'lucide-react'

const API_BASE =
  'https://5do76hf5s2.execute-api.ap-south-1.amazonaws.com'

function MyReports() {
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function fetchReports() {
    try {
      setLoading(true)
      setError('')

      const res = await fetch(`${API_BASE}/reports`)

      if (!res.ok) {
        throw new Error('Unable to fetch reports.')
      }

      const data = await res.json()
      setReports(data.reports || [])

    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchReports()
  }, [])

  return (
    <div className="max-w-6xl mx-auto">

      <div className="flex justify-between items-center mb-7">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">
            My Reports
          </h2>
          <p className="text-slate-500 mt-2">
            View your submitted waste reports.
          </p>
        </div>

        <button
          onClick={fetchReports}
          disabled={loading}
          className="flex items-center gap-2 bg-green-700 text-white px-4 py-3 rounded-xl"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {loading && (
        <p className="text-slate-500">Loading reports...</p>
      )}

      {error && (
        <p className="bg-red-50 text-red-700 p-4 rounded-xl">
          {error}
        </p>
      )}

      {!loading && !error && reports.length === 0 && (
        <div className="bg-white border rounded-2xl p-10 text-center">
          <FileText size={40} className="mx-auto text-slate-400" />
          <h3 className="font-semibold mt-4">
            No reports found
          </h3>
          <p className="text-slate-500 mt-2">
            Submit your first waste report to see it here.
          </p>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-5">
        {reports.map((report) => (
          <div
            key={report.reportId}
            className="bg-white border border-slate-200 rounded-2xl p-6"
          >
            <div className="flex justify-between gap-3">
              <h3 className="font-bold text-lg text-slate-800">
                {report.wasteType}
              </h3>

              <span className="text-xs bg-orange-50 text-orange-700 px-3 py-2 rounded-full h-fit">
                {report.status}
              </span>
            </div>

            <p className="text-slate-600 mt-4">
              {report.explanation}
            </p>

            <div className="flex items-center gap-2 text-sm text-slate-500 mt-4">
              <MapPin size={16} />
              {report.location}
            </div>

            <div className="flex flex-wrap gap-2 mt-4">
              {report.detectedLabels?.map((label) => (
                <span
                  key={label}
                  className="text-xs bg-green-50 text-green-800 px-3 py-2 rounded-full"
                >
                  {label}
                </span>
              ))}
            </div>

            <p className="text-xs text-slate-400 mt-5 break-all">
              Report ID: {report.reportId}
            </p>

            <p className="text-xs text-slate-400 mt-2">
              {report.createdAt
                ? new Date(report.createdAt).toLocaleString()
                : ''}
            </p>
          </div>
        ))}
      </div>

    </div>
  )
}

export default MyReports
