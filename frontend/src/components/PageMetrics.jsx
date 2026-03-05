import { useEffect, useState } from 'react'
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { fetchPageMetrics } from '../services/api'

export default function PageMetrics({ since, until }) {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    setLoading(true)
    setError(null)
    fetchPageMetrics(since, until)
      .then(setData)
      .catch((err) =>
        setError(err.response?.data?.detail?.message ?? err.message),
      )
      .finally(() => setLoading(false))
  }, [since, until])

  if (loading)
    return (
      <div className="flex items-center justify-center h-48 text-gray-400">
        Loading page metrics…
      </div>
    )

  if (error)
    return (
      <div className="p-4 text-red-600 bg-red-50 rounded-lg">
        Error: {error}
      </div>
    )

  return (
    <div className="bg-white rounded-xl shadow p-6">
      <h2 className="text-lg font-semibold mb-4 text-gray-700">
        Page Performance
      </h2>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" tick={{ fontSize: 11 }} />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line
            type="monotone"
            dataKey="page_views_total"
            name="Views"
            stroke="#4f46e5"
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="page_follows"
            name="Follows"
            stroke="#10b981"
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="page_post_engagements"
            name="Engagements"
            stroke="#f59e0b"
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
