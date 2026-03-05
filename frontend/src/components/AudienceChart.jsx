import { useEffect, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { fetchAudience } from '../services/api'

const PALETTE = [
  '#4f46e5',
  '#10b981',
  '#f59e0b',
  '#ef4444',
  '#8b5cf6',
  '#06b6d4',
]

function SectionChart({ title, data, labelKey, valueKey }) {
  if (!data || data.length === 0) return null
  const sorted = [...data].sort((a, b) => b[valueKey] - a[valueKey]).slice(0, 15)
  return (
    <div>
      <h3 className="text-sm font-medium text-gray-500 mb-2">{title}</h3>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={sorted} layout="vertical">
          <CartesianGrid strokeDasharray="3 3" horizontal={false} />
          <XAxis type="number" tick={{ fontSize: 11 }} />
          <YAxis
            type="category"
            dataKey={labelKey}
            width={100}
            tick={{ fontSize: 11 }}
          />
          <Tooltip />
          <Bar dataKey={valueKey} name="Fans" radius={[0, 4, 4, 0]}>
            {sorted.map((_, i) => (
              <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export default function AudienceChart() {
  const [audience, setAudience] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    setLoading(true)
    setError(null)
    fetchAudience()
      .then(setAudience)
      .catch((err) =>
        setError(err.response?.data?.detail?.message ?? err.message),
      )
      .finally(() => setLoading(false))
  }, [])

  if (loading)
    return (
      <div className="flex items-center justify-center h-48 text-gray-400">
        Loading audience data…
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
      <h2 className="text-lg font-semibold mb-6 text-gray-700">
        Audience Demographics
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <SectionChart
          title="Top Countries"
          data={audience?.country}
          labelKey="country"
          valueKey="fans"
        />
        <SectionChart
          title="Top Cities"
          data={audience?.city}
          labelKey="city"
          valueKey="fans"
        />
        <SectionChart
          title="Age & Gender"
          data={audience?.gender_age}
          labelKey="segment"
          valueKey="fans"
        />
      </div>
    </div>
  )
}
