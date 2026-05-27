import React, { useState, useEffect } from 'react';
import { contestantAPI, electionAPI } from '../../services/api';
import styles from './AddContestant.module.css';

const INITIAL = { name: '', party: '', symbol: '', constituency: '', election: '' };

export default function AddContestant() {
  const [form, setForm]           = useState(INITIAL);
  const [photo, setPhoto]         = useState(null);
  const [elections, setElections] = useState([]);
  const [contestants, setContestants] = useState([]);
  const [error, setError]         = useState('');
  const [success, setSuccess]     = useState('');
  const [loading, setLoading]     = useState(false);

  useEffect(() => {
    electionAPI.getAll().then(setElections).catch(console.error);
  }, []);

  useEffect(() => {
    if (form.election) {
      contestantAPI.getByElection(form.election).then(setContestants).catch(console.error);
    } else {
      setContestants([]);
    }
  }, [form.election]);

  // Auto-fill constituency when election is selected
  const handleElectionChange = (e) => {
    const electionId = e.target.value;
    const election   = elections.find(el => el._id === electionId);
    setForm({ ...form, election: electionId, constituency: election?.constituency || '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => formData.append(k, v));
      if (photo) formData.append('photo', photo);

      await contestantAPI.add(formData);
      setSuccess('Contestant added successfully!');
      setForm(INITIAL);
      setPhoto(null);
      if (form.election) {
        contestantAPI.getByElection(form.election).then(setContestants);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add contestant');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h2>🏆 Add Contestants</h2>
        <p>Add candidates to scheduled elections</p>
      </div>

      <form onSubmit={handleSubmit} className="card">
        <h3 style={{ marginBottom: 20 }}>Add New Contestant</h3>
        <div className="form-grid">
          <div className="form-field full">
            <label>Select Election *</label>
            <select value={form.election} onChange={handleElectionChange} required>
              <option value="">-- Select an election --</option>
              {elections.map(e => (
                <option key={e._id} value={e._id}>
                  {e.title} ({e.status})
                </option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label>Contestant Name *</label>
            <input type="text" placeholder="Full name of candidate"
              value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div className="form-field">
            <label>Party Name *</label>
            <input type="text" placeholder="Political party name"
              value={form.party} onChange={e => setForm({ ...form, party: e.target.value })} required />
          </div>
          <div className="form-field">
            <label>Party Symbol</label>
            <input type="text" placeholder="e.g. Lotus, Hand, Cycle"
              value={form.symbol} onChange={e => setForm({ ...form, symbol: e.target.value })} />
          </div>
          <div className="form-field">
            <label>Constituency</label>
            <input type="text" value={form.constituency} readOnly
              style={{ background: '#f3f4f6', color: '#6b7280' }} />
          </div>
          <div className="form-field full">
            <label>Contestant Photo</label>
            <input type="file" accept="image/*" onChange={e => setPhoto(e.target.files[0])} />
          </div>
        </div>

        {error   && <div className="alert alert-error"   style={{ marginTop: 16 }}>{error}</div>}
        {success && <div className="alert alert-success" style={{ marginTop: 16 }}>{success}</div>}

        <button type="submit" className="btn-primary" disabled={loading || !form.election} style={{ marginTop: 20 }}>
          {loading ? 'Adding...' : 'Add Contestant'}
        </button>
      </form>

      {/* Contestants for selected election */}
      {contestants.length > 0 && (
        <div className="card" style={{ marginTop: 24 }}>
          <h3 style={{ marginBottom: 16 }}>Contestants in this Election ({contestants.length})</h3>
          <div className={styles.contestantGrid}>
            {contestants.map(c => (
              <div key={c._id} className={styles.contestantCard}>
                {c.photoUrl
                  ? <img src={c.photoUrl} alt={c.name} className={styles.photo} />
                  : <div className={styles.photoPlaceholder}>{c.name[0]}</div>
                }
                <strong>{c.name}</strong>
                <span>{c.party}</span>
                {c.symbol && <small>Symbol: {c.symbol}</small>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
