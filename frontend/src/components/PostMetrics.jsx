import { useEffect, useState } from 'react'
import { fetchPosts } from '../services/api'

const REACTION_ICONS = {
  like: '👍',
  love: '❤️',
  haha: '😂',
  wow: '😮',
  sad: '😢',
  angry: '😠',
}

export default function PostMetrics({ since, until }) {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    setLoading(true)
    setError(null)
    fetchPosts(since, until)
      .then(setPosts)
      .catch((err) =>
        setError(err.response?.data?.detail?.message ?? err.message),
      )
      .finally(() => setLoading(false))
  }, [since, until])

  if (loading)
    return (
      <div className="flex items-center justify-center h-48 text-gray-400">
        Loading posts…
      </div>
    )

  if (error)
    return (
      <div className="p-4 text-red-600 bg-red-50 rounded-lg">
        Error: {error}
      </div>
    )

  if (posts.length === 0)
    return (
      <div className="bg-white rounded-xl shadow p-6 text-gray-400 text-sm">
        No posts found for the selected date range.
      </div>
    )

  return (
    <div className="bg-white rounded-xl shadow p-6">
      <h2 className="text-lg font-semibold mb-4 text-gray-700">
        Post Metrics
      </h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-gray-600">
          <thead className="text-xs text-gray-500 uppercase bg-gray-50">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Message</th>
              <th className="px-4 py-3 text-right">Impressions</th>
              <th className="px-4 py-3 text-right">Clicks</th>
              <th className="px-4 py-3">Reactions</th>
            </tr>
          </thead>
          <tbody>
            {posts.map((post) => (
              <tr
                key={post.id}
                className="border-b hover:bg-gray-50 transition-colors"
              >
                <td className="px-4 py-3 whitespace-nowrap text-gray-400 text-xs">
                  {post.created_time
                    ? new Date(post.created_time).toLocaleDateString()
                    : '—'}
                </td>
                <td className="px-4 py-3 max-w-xs">
                  <div className="flex items-start gap-2">
                    {post.full_picture && (
                      <img
                        src={post.full_picture}
                        alt=""
                        className="w-10 h-10 rounded object-cover flex-shrink-0"
                      />
                    )}
                    <span className="line-clamp-2">
                      {post.message || '(no text)'}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 text-right font-medium">
                  {post.impressions.toLocaleString()}
                </td>
                <td className="px-4 py-3 text-right font-medium">
                  {post.clicks.toLocaleString()}
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {Object.entries(post.reactions).map(([type, count]) => (
                      <span
                        key={type}
                        className="inline-flex items-center gap-0.5 text-xs"
                        title={type}
                      >
                        {REACTION_ICONS[type] ?? '👁'}
                        {count}
                      </span>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
