import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:8000',
})

/**
 * Fetch page-level metrics (views, follows, engagements) for a date range.
 * @param {string} since  YYYY-MM-DD
 * @param {string} until  YYYY-MM-DD
 */
export const fetchPageMetrics = (since, until) =>
  api.get('/api/page-metrics', { params: { since, until } }).then((r) => r.data)

/**
 * Fetch lifetime audience demographics (country, city, gender/age).
 */
export const fetchAudience = () =>
  api.get('/api/audience').then((r) => r.data)

/**
 * Fetch post-level metrics for a date range.
 * @param {string} since  YYYY-MM-DD
 * @param {string} until  YYYY-MM-DD
 */
export const fetchPosts = (since, until) =>
  api.get('/api/posts', { params: { since, until } }).then((r) => r.data)

/**
 * Fetch campaign-level ad performance metrics for a date range.
 * @param {string} since  YYYY-MM-DD
 * @param {string} until  YYYY-MM-DD
 */
export const fetchAdPerformance = (since, until) =>
  api.get('/api/ad-performance', { params: { since, until } }).then((r) => r.data)
