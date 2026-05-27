import React, { useState, useEffect } from 'react';
import { electionAPI } from '../../services/api';
import styles from './ElectionScheduler.module.css';

const INITIAL = { title: '', description: '', constituency: '', startDate: '', endDate: '' };

export default function ElectionScheduler() {
  const [form, setForm]         = useState(INITIAL);
  const [elections, setElections] = useState([]);
  const [error, setError]       = useState('');
  const [success, setSuccess]   = useState('');
  const [loading, setLoading]   = useState(false);

  useEffect(() => { loadElections(); }, []);

  const loadElections = async () => {
    try {
      const data = await electionAPI.getAll();
      setElections(data);
    } catch (err) {
      setError('Failed to load elections');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await electionAPI.create(form);
      setSuccess('Election scheduled successfully!');
      setForm(INITIAL);
      loadElections();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to schedule election');
    } finally {
      setLoading(false);
    }
  };

  const statusBadge = (status) => (
    <span className={`badge badge-${status.toLowerCase()}`}>{status}</span>
  );

  return (
    <div>
      <div className="page-header">
        <h2>📅 Schedule Elections</h2>
        <p>Create and manage elections for different constituencies</p>
      </div>

      {/* Create election form */}
      <form onSubmit={handleSubmit} className="card">
        <h3 style={{ marginBottom: 20 }}>Create New Election</h3>
        <div className="form-grid">
          <div className="form-field full">
            <label>Election Title *</label>
            <input type="text" placeholder="e.g. North District General Election 2025"
              value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div className="form-field">
            <label>Constituency *</label>
            <input type="text" placeholder="e.g. North District"
              value={form.constituency} onChange={e => setForm({ ...form, constituency: e.target.value })} required />
          </div>
          <div className="form-field full">
            <label>Description</label>
            <input type="text" placeholder="Brief description of this election"
              value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="form-field">
            <label>Start Date & Time *</label>
            <input type="datetime-local" value={form.startDate}
              onChange={e => setForm({ ...form, startDate: e.target.value })} required />
          </div>
          <div className="form-field">
            <label>End Date & Time *</label>
            <input type="datetime-local" value={form.endDate}
              onChange={e => setForm({ ...form, endDate: e.target.value })} required />
          </div>
        </div>

        {error   && <div className="alert alert-error"   style={{ marginTop: 16 }}>{error}</div>}
        {success && <div className="alert alert-success" style={{ marginTop: 16 }}>{success}</div>}

        <button type="submit" className="btn-primary" disabled={loading} style={{ marginTop: 20 }}>
          {loading ? 'Scheduling...' : 'Schedule Election'}
        </button>
      </form>

      {/* Elections list */}
      <div style={{ marginTop: 24 }}>
        <h3 style={{ marginBottom: 16 }}>All Elections ({elections.length})</h3>
        <div className={styles.electionList}>
          {elections.map(e => (
            <div key={e._id} className={styles.electionCard}>
              <div className={styles.electionHeader}>
                <div>
                  <strong>{e.title}</strong>
                  <span className={styles.constituency}>📍 {e.constituency}</span>
                </div>
                {statusBadge(e.status)}
              </div>
              {e.description && <p className={styles.desc}>{e.description}</p>}
              <div className={styles.dates}>
                <span>🕐 Start: {new Date(e.startDate).toLocaleString()}</span>
                <span>🕑 End:   {new Date(e.endDate).toLocaleString()}</span>
              </div>
            </div>
          ))}
          {elections.length === 0 && (
            <p style={{ color: '#6b7280', textAlign: 'center', padding: 24 }}>
              No elections scheduled yet.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
