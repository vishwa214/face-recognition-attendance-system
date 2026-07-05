import { useState, useEffect } from 'react'

export default function AttendanceAnalytics({ data = {} }) {
  const {
    totalStudents = 0,
    presentToday = 0,
    absentToday = 0,
    attendanceRate = 0,
    trends = [],
    branchStats = [],
    riskStudents = []
  } = data

  const calculateStats = () => {
    return {
      presentPercentage: totalStudents > 0 ? Math.round((presentToday / totalStudents) * 100) : 0,
      absentPercentage: totalStudents > 0 ? Math.round((absentToday / totalStudents) * 100) : 0,
      trendChange: trends.length > 1 ? trends[trends.length - 1].rate - trends[0].rate : 0
    }
  }

  const stats = calculateStats()

  return (
    <div className="analytics-dashboard">
      {/* Key Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-icon">👥</span>
          <p className="stat-value">{totalStudents}</p>
          <p className="stat-label">Total Students</p>
        </div>

        <div className="stat-card">
          <span className="stat-icon">✅</span>
          <p className="stat-value">{presentToday}</p>
          <p className="stat-label">Present Today</p>
          <div className="stat-change positive">
            ↑ {stats.presentPercentage}%
          </div>
        </div>

        <div className="stat-card">
          <span className="stat-icon">❌</span>
          <p className="stat-value">{absentToday}</p>
          <p className="stat-label">Absent Today</p>
          <div className="stat-change negative">
            ↓ {stats.absentPercentage}%
          </div>
        </div>

        <div className="stat-card">
          <span className="stat-icon">📊</span>
          <p className="stat-value">{Math.round(attendanceRate)}%</p>
          <p className="stat-label">Attendance Rate</p>
          <div className={`stat-change ${attendanceRate >= 75 ? 'positive' : 'negative'}`}>
            {stats.trendChange >= 0 ? '↑' : '↓'} {Math.abs(Math.round(stats.trendChange))}%
          </div>
        </div>
      </div>

      {/* Attendance Trend */}
      {trends.length > 0 && (
        <div className="chart-container">
          <h3 className="chart-title">Attendance Trend</h3>
          <div className="attendance-trend">
            {trends.map((trend, index) => (
              <div
                key={index}
                className="trend-bar"
                style={{ height: `${trend.rate * 2}px`, minHeight: '20px' }}
                title={`${trend.date}: ${Math.round(trend.rate)}%`}
              >
                <span className="trend-label">{trend.date}</span>
                <span className="trend-value">{Math.round(trend.rate)}%</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Branch-wise Attendance */}
      {branchStats.length > 0 && (
        <div className="chart-container">
          <h3 className="chart-title">Attendance by Branch</h3>
          {branchStats.map((branch, index) => {
            const attendancePercent = branch.total > 0 ? (branch.present / branch.total) * 100 : 0
            return (
              <div key={index} className="chart-bar">
                <div className="bar-label">
                  <span className="bar-label-name">{branch.name}</span>
                  <span className="bar-label-value">{Math.round(attendancePercent)}%</span>
                </div>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{ width: `${attendancePercent}%` }}
                  ></div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* At-Risk Students */}
      {riskStudents.length > 0 && (
        <div className="chart-container">
          <h3 className="chart-title">⚠️ At-Risk Students (< 75%)</h3>
          <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
            {riskStudents.map((student, index) => (
              <div key={index} className="chart-bar">
                <div className="bar-label">
                  <span className="bar-label-name">{student.name}</span>
                  <span className="bar-label-value" style={{ color: '#ef4444' }}>
                    {Math.round(student.attendance)}%
                  </span>
                </div>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{
                      width: `${student.attendance}%`,
                      background: `${student.attendance < 50 ? '#ef4444' : '#f97316'}`
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {trends.length === 0 && branchStats.length === 0 && riskStudents.length === 0 && (
        <div className="chart-container" style={{ textAlign: 'center', padding: '3rem' }}>
          <span style={{ fontSize: '3rem' }}>📈</span>
          <h3 style={{ color: '#94a3b8', marginTop: '1rem' }}>No Analytics Available</h3>
          <p style={{ color: '#64748b' }}>Attendance data will appear here once records are available.</p>
        </div>
      )}
    </div>
  )
}
