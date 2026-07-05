import { useState, useEffect } from 'react'

export default function SearchFilters({ filters = {}, onFiltersChange, showBranch = false, showYear = false, showStatus = false }) {
  const [searchTerm, setSearchTerm] = useState(filters.search || '')
  const [branch, setBranch] = useState(filters.branch || '')
  const [year, setYear] = useState(filters.year || '')
  const [status, setStatus] = useState(filters.status || '')

  const branches = ['CSE', 'EE', 'ECE', 'AIML']
  const semesters = ['1-1', '1-2', '2-1', '2-2', '3-1', '3-2', '4-1', '4-2']

  useEffect(() => {
    if (typeof onFiltersChange === 'function') {
      onFiltersChange({
        search: searchTerm,
        branch,
        year,
        status
      })
    }
  }, [searchTerm, branch, year, status, onFiltersChange])

  useEffect(() => {
    setSearchTerm(filters.search || '')
    setBranch(filters.branch || '')
    setYear(filters.year || '')
    setStatus(filters.status || '')
  }, [filters])

  const clearFilters = () => {
    setSearchTerm('')
    setBranch('')
    setYear('')
    setStatus('')
  }

  const hasActiveFilters = searchTerm || branch || year || status

  return (
    <div className="search-filters">
      <div className="filter-row">
        <div className="search-input">
          <input
            type="text"
            placeholder="Search by name, email, or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        {showBranch && (
          <select value={branch} onChange={(e) => setBranch(e.target.value)}>
            <option value="">All Branches</option>
            {branches.map(b => <option key={b} value={b}>{b}</option>)}
          </select>
        )}
        {showYear && (
          <select value={year} onChange={(e) => setYear(e.target.value)}>
            <option value="">All Years</option>
            {semesters.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        )}
        {showStatus && (
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        )}
        {hasActiveFilters && (
          <button className="btn btn-secondary btn-small" onClick={clearFilters}>
            Clear Filters
          </button>
        )}
      </div>
    </div>
  )
}
