import { useState } from 'react'
import AdPerformance from './components/AdPerformance'
import AudienceChart from './components/AudienceChart'
import PageMetrics from './components/PageMetrics'
import PostMetrics from './components/PostMetrics'

const NAV_ITEMS = [
  { id: 'page', label: 'Page Metrics' },
  { id: 'audience', label: 'Audience' },
  { id: 'posts', label: 'Posts' },
  { id: 'ads', label: 'Ad Performance' },
]

function getDefaultDates() {
  const until = new Date()
  const since = new Date()
  since.setDate(since.getDate() - 30)
  return {
    since: since.toISOString().slice(0, 10),
    until: until.toISOString().slice(0, 10),
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState('page')
  const defaults = getDefaultDates()
  const [since, setSince] = useState(defaults.since)
  const [until, setUntil] = useState(defaults.until)

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Sidebar */}
      <aside className="w-56 bg-indigo-700 text-white flex flex-col py-8 px-4 gap-2 flex-shrink-0">
        <h1 className="text-xl font-bold mb-6 px-2 tracking-tight">
          📊 ForMeta
        </h1>
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === item.id
                ? 'bg-white text-indigo-700'
                : 'hover:bg-indigo-600'
            }`}
          >
            {item.label}
          </button>
        ))}
      </aside>

      {/* Main content */}
      <main className="flex-1 p-8 overflow-y-auto">
        {/* Date range picker */}
        {activeTab !== 'audience' && (
          <div className="flex items-center gap-4 mb-6 bg-white rounded-xl shadow px-5 py-3 w-fit">
            <label className="text-sm font-medium text-gray-600">From</label>
            <input
              type="date"
              value={since}
              max={until}
              onChange={(e) => setSince(e.target.value)}
              className="border rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
            <label className="text-sm font-medium text-gray-600">To</label>
            <input
              type="date"
              value={until}
              min={since}
              onChange={(e) => setUntil(e.target.value)}
              className="border rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>
        )}

        {/* Panel */}
        {activeTab === 'page' && (
          <PageMetrics since={since} until={until} />
        )}
        {activeTab === 'audience' && <AudienceChart />}
        {activeTab === 'posts' && (
          <PostMetrics since={since} until={until} />
        )}
        {activeTab === 'ads' && (
          <AdPerformance since={since} until={until} />
        )}
      </main>
    </div>
  )
}
