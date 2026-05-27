import React, { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, PieChart, Pie, Legend
} from 'recharts';
import { electionAPI, voteAPI } from '../../services/api';
import styles from './ElectionResults.module.css';

const COLORS = ['#1a56db', '#057a55', '#c27803', '#e02424', '#7e3af2', '#0694a2'];

export default function ElectionResults() {
  const [elections, setElections]   = useState([]);
  const [selected, setSelected]     = useState('');
  const [results, setResults]       = useState(null);
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState('');

  useEffect(() => {
    electionAPI.getAll().then(setElections).catch(console.error);
  }, []);

  const loadResults = async (electionId) => {
    if (!electionId) return;
    setLoading(true);
    setError('');
    try {
      const data = await voteAPI.getResults(electionId);
      setResults(data);
    } catch (err) {
      setError('Failed to load results');
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (e) => {
    setSelected(e.target.value);
    loadResults(e.target.value);
  };

  const chartData = results?.results.map(r => ({
    name:   r.contestant.name,
    party:  r.contestant.party,
    votes:  r.voteCount,
  })) || [];

  const winner = results?.results[0];
  const selectedElection = elections.find(e => e._id === selected);

  return (
    <div>
      <div className="page-header">
        <h2>📊 Election Results</h2>
        <p>Live vote counts and result visualization</p>
      </div>

      <div className="card">
        <div className="form-field" style={{ maxWidth: 400 }}>
          <label>Select Election</label>
          <select value={selected} onChange={handleSelect}>
            <option value="">-- Choose an election --</option>
            {elections.map(e => (
              <option key={e._id} value={e._id}>{e.title} ({e.status})</option>
            ))}
          </select>
        </div>
      </div>

      {loading && <p style={{ textAlign: 'center', padding: 32, color: '#6b7280' }}>Loading results...</p>}
      {error   && <div className="alert alert-error" style={{ marginTop: 16 }}>{error}</div>}

      {results && !loading && (
        <>
          {/* Summary */}
          <div className={styles.summary}>
            <div className={styles.statCard}>
              <span className={styles.statNum}>{results.totalVotes}</span>
              <span className={styles.statLabel}>Total Votes Cast</span>
            </div>
            <div className={styles.statCard}>
              <span className={styles.statNum}>{results.results.length}</span>
              <span className={styles.statLabel}>Contestants</span>
            </div>
            <div className={styles.statCard}>
              <span className={styles.statNum} style={{ color: '#057a55' }}>
                {selectedElection?.status || '—'}
              </span>
              <span className={styles.statLabel}>Election Status</span>
            </div>
          </div>

          {/* Winner banner */}
          {results.totalVotes > 0 && winner && (
            <div className={styles.winnerBanner}>
              <span>🏆</span>
              <div>
                <strong>Leading: {winner.contestant.name}</strong>
                <span>{winner.contestant.party} — {winner.voteCount} votes
                  ({results.totalVotes > 0
                    ? ((winner.voteCount / results.totalVotes) * 100).toFixed(1)
                    : 0}%)
                </span>
              </div>
            </div>
          )}

          {/* Bar chart */}
          {chartData.length > 0 && (
            <div className="card" style={{ marginTop: 16 }}>
              <h3 style={{ marginBottom: 20 }}>Vote Distribution (Bar Chart)</h3>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip
                    formatter={(value, name) => [value, 'Votes']}
                    labelFormatter={(label) => `Candidate: ${label}`}
                  />
                  <Bar dataKey="votes" radius={[6, 6, 0, 0]}>
                    {chartData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Pie chart */}
          {chartData.length > 0 && results.totalVotes > 0 && (
            <div className="card" style={{ marginTop: 16 }}>
              <h3 style={{ marginBottom: 20 }}>Vote Share (Pie Chart)</h3>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={chartData} dataKey="votes" nameKey="name"
                    cx="50%" cy="50%" outerRadius={100} label={({ name, percent }) =>
                      `${name} (${(percent * 100).toFixed(1)}%)`
                    }
                  >
                    {chartData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => [`${v} votes`]} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Detailed table */}
          <div className="card" style={{ marginTop: 16 }}>
            <h3 style={{ marginBottom: 16 }}>Detailed Results</h3>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Candidate</th>
                  <th>Party</th>
                  <th>Votes</th>
                  <th>Share</th>
                </tr>
              </thead>
              <tbody>
                {results.results.map((r, i) => (
                  <tr key={r.contestant._id} className={i === 0 && results.totalVotes > 0 ? styles.topRow : ''}>
                    <td>{i === 0 && results.totalVotes > 0 ? '🥇' : i + 1}</td>
                    <td><strong>{r.contestant.name}</strong></td>
                    <td>{r.contestant.party}</td>
                    <td><strong>{r.voteCount}</strong></td>
                    <td>
                      {results.totalVotes > 0
                        ? `${((r.voteCount / results.totalVotes) * 100).toFixed(1)}%`
                        : '0%'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {results.totalVotes === 0 && (
              <p style={{ textAlign: 'center', color: '#6b7280', padding: 16 }}>
                No votes have been cast in this election yet.
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
