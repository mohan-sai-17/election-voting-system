import React, { useState, useEffect } from 'react';
import { contestantAPI, voteAPI } from '../../services/api';
import styles from './VoterPage.module.css';

export default function CastVote({ voter, election, onBack, onVoteCast }) {
  const [contestants, setContestants] = useState([]);
  const [selected, setSelected]       = useState('');
  const [confirmed, setConfirmed]     = useState(false);
  const [error, setError]             = useState('');
  const [loading, setLoading]         = useState(false);

  useEffect(() => {
    contestantAPI.getByElection(election._id)
      .then(setContestants)
      .catch(() => setError('Failed to load contestants'));
  }, [election._id]);

  const handleVote = async () => {
    if (!selected) return;
    setLoading(true);
    setError('');
    try {
      await voteAPI.cast({
        voterId:      voter.id,
        contestantId: selected,
        electionId:   election._id,
      });
      onVoteCast();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cast vote');
      setConfirmed(false);
    } finally {
      setLoading(false);
    }
  };

  const selectedContestant = contestants.find(c => c._id === selected);

  return (
    <div className={styles.page}>
      <div className={styles.card} style={{ maxWidth: 640 }}>
        <div className={styles.ballotHeader}>
          <h2>🗳️ Official Ballot</h2>
          <p>{election.title}</p>
          <small>📍 {election.constituency}</small>
        </div>

        <div className={styles.voterInfo}>
          Voting as: <strong>{voter.name}</strong> ({voter.id?.slice(-6)})
        </div>

        {!confirmed ? (
          /* Step 1: Choose a contestant */
          <>
            <p className={styles.instruction}>
              Select one candidate. You can only vote once per election.
            </p>

            <div className={styles.contestantList}>
              {contestants.map(c => (
                <label
                  key={c._id}
                  className={`${styles.contestantOption} ${selected === c._id ? styles.optionSelected : ''}`}
                >
                  <input
                    type="radio"
                    name="contestant"
                    value={c._id}
                    checked={selected === c._id}
                    onChange={() => setSelected(c._id)}
                    style={{ display: 'none' }}
                  />
                  {c.photoUrl
                    ? <img src={c.photoUrl} alt={c.name} className={styles.cPhoto} />
                    : <div className={styles.cPhotoPlaceholder}>{c.name[0]}</div>
                  }
                  <div className={styles.cInfo}>
                    <strong>{c.name}</strong>
                    <span>{c.party}</span>
                    {c.symbol && <small>🏳 {c.symbol}</small>}
                  </div>
                  <div className={styles.radioCircle}>
                    {selected === c._id && <div className={styles.radioDot} />}
                  </div>
                </label>
              ))}
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
              <button className="btn-secondary" onClick={onBack}>← Back</button>
              <button
                className="btn-primary"
                disabled={!selected}
                onClick={() => setConfirmed(true)}
              >
                Proceed to Confirm →
              </button>
            </div>
          </>
        ) : (
          /* Step 2: Confirm vote */
          <div className={styles.confirmBox}>
            <h3>Confirm Your Vote</h3>
            <p>You are about to vote for:</p>
            <div className={styles.confirmCandidate}>
              {selectedContestant?.photoUrl
                ? <img src={selectedContestant.photoUrl} alt="" className={styles.cPhoto} />
                : <div className={styles.cPhotoPlaceholder}>{selectedContestant?.name[0]}</div>
              }
              <div>
                <strong>{selectedContestant?.name}</strong>
                <span>{selectedContestant?.party}</span>
              </div>
            </div>
            <p className={styles.warning}>⚠️ This action cannot be undone. You can only vote once.</p>

            {error && <div className="alert alert-error">{error}</div>}

            <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
              <button className="btn-secondary" onClick={() => setConfirmed(false)} disabled={loading}>
                Change Selection
              </button>
              <button className="btn-success" onClick={handleVote} disabled={loading}>
                {loading ? 'Submitting...' : '✓ Confirm Vote'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
