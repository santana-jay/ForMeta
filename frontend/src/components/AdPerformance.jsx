import { useEffect, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { fetchAdPerformance } from '../services/api'

const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6']

export default function AdPerformance({ since, until }) {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    setLoading(true)
    setError(null)
    fetchAdPerformance(since, until)
      .then(setData)
      .catch((err) =>
        setError(err.response?.data?.detail?.message ?? err.message),
      )
      .finally(() => setLoading(false))
  }, [since, until])

  if (loading)
    return (
      <div className="flex items-center justify-center h-48 text-gray-400">
        Loading ad performance…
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
        Ad Campaign Performance
      </h2>

      {/* Summary tiles */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {data.map((c, i) => (
          <div
            key={c.campaign_name}
            className="rounded-lg p-4 text-white"
            style={{ backgroundColor: COLORS[i % COLORS.length] }}
          >
            <p className="text-xs font-medium truncate">{c.campaign_name}</p>
            <p className="text-2xl font-bold mt-1">${c.spend.toFixed(2)}</p>
            <p className="text-xs mt-1">
              ROAS: {c.purchase_roas.toFixed(2)}x
            </p>
          </div>
        ))}
      </div>

      {/* Spend chart */}
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="campaign_name"
            tick={{ fontSize: 10 }}
            interval={0}
            angle={-20}
            textAnchor="end"
          />
          <YAxis />
          <Tooltip
            formatter={(value, name) =>
              name === 'spend' ? [`$${value.toFixed(2)}`, 'Spend'] : [value, name]
            }
          />
          <Legend />
          <Bar dataKey="spend" name="Spend ($)" radius={[4, 4, 0, 0]}>
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Bar>
          <Bar dataKey="clicks" name="Clicks" fill="#94a3b8" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
