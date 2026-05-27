import React, { useState } from 'react';
import { voterAPI, electionAPI } from '../../services/api';
import CastVote from './CastVote';
import styles from './VoterPage.module.css';

export default function VoterPage() {
  const [voterId, setVoterId]       = useState('');
  const [voter, setVoter]           = useState(null);
  const [elections, setElections]   = useState([]);
  const [error, setError]           = useState('');
  const [loading, setLoading]       = useState(false);
  const [selectedElection, setSelectedElection] = useState(null);
  const [voteDone, setVoteDone]     = useState(false);

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      // Verify voter by their ID
      const voterData = await voterAPI.verify(voterId.toUpperCase().trim());
      setVoter(voterData);

      // Load elections matching voter's constituency
      const allElections = await electionAPI.getAll();
      const eligible = allElections.filter(
        el => el.constituency === voterData.constituency && el.status === 'ONGOING'
      );
      setElections(eligible);
    } catch (err) {
      setError(err.response?.data?.message || 'Voter ID not found');
    } finally {
      setLoading(false);
    }
  };

  const handleVoteCast = () => {
    setVoteDone(true);
    setSelectedElection(null);
  };

  if (voteDone) {
    return (
      <div className={styles.page}>
        <div className={styles.card}>
          <div className={styles.successIcon}>✅</div>
          <h2>Vote Cast Successfully!</h2>
          <p>Thank you, <strong>{voter?.name}</strong>, for participating in the democratic process.</p>
          <p style={{ marginTop: 8, color: '#6b7280', fontSize: 13 }}>Your vote has been recorded securely.</p>
          <button className="btn-primary" style={{ marginTop: 24 }} onClick={() => {
            setVoter(null); setVoterId(''); setVoteDone(false); setElections([]);
          }}>
            Done
          </button>
        </div>
      </div>
    );
  }

  if (selectedElection) {
    return (
      <CastVote
        voter={voter}
        election={selectedElection}
        onBack={() => setSelectedElection(null)}
        onVoteCast={handleVoteCast}
      />
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <span>🗳️</span>
        <h1>Voter Portal</h1>
        <p>Enter your Voter ID to access the ballot</p>
      </div>

      {!voter ? (
        /* Step 1: Enter Voter ID */
        <div className={styles.card}>
          <form onSubmit={handleVerify}>
            <div className="form-field" style={{ marginBottom: 16 }}>
              <label>Your Voter ID</label>
              <input
                type="text"
                placeholder="e.g. VOTER-A1B2C3"
                value={voterId}
                onChange={e => setVoterId(e.target.value.toUpperCase())}
                style={{ textTransform: 'uppercase', letterSpacing: 2, fontSize: 16 }}
                required
              />
              <small style={{ color: '#6b7280' }}>
                Your Voter ID was provided during registration at the booth.
              </small>
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%' }}>
              {loading ? 'Verifying...' : 'Verify & Continue'}
            </button>
          </form>
        </div>
      ) : (
        /* Step 2: Show voter info and available elections */
        <div className={styles.card}>
          {/* Voter profile */}
          <div className={styles.voterProfile}>
            {voter.photoUrl && (
              <img
                src={voter.photoUrl}
                alt={voter.name}
                className={styles.voterPhoto}
              />
            )}
            <div>
              <h3>{voter.name}</h3>
              <p>📍 {voter.constituency}</p>
              <p>🪪 {voterId}</p>
            </div>
          </div>

          {/* Available elections */}
          <div className={styles.electionSection}>
            <h3>Available Elections in Your Constituency</h3>

            {elections.length === 0 && (
              <div className={styles.noElection}>
                <span>🕐</span>
                <p>No active elections in <strong>{voter.constituency}</strong> at this time.</p>
                <small>Elections become available during their scheduled voting period.</small>
              </div>
            )}

            {elections.map(election => {
              const alreadyVoted = voter.votedIn?.includes(election._id);
              return (
                <div key={election._id} className={styles.electionCard}>
                  <div>
                    <strong>{election.title}</strong>
                    <span>📍 {election.constituency}</span>
                    <span>🕑 Ends: {new Date(election.endDate).toLocaleString()}</span>
                  </div>
                  {alreadyVoted ? (
                    <span className="badge badge-completed">Already Voted</span>
                  ) : (
                    <button
                      className="btn-success"
                      onClick={() => setSelectedElection(election)}
                    >
                      Vote Now →
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <button
            className="btn-secondary"
            style={{ marginTop: 16 }}
            onClick={() => { setVoter(null); setVoterId(''); setElections([]); }}
          >
            ← Back
          </button>
        </div>
      )}
    </div>
  );
}
