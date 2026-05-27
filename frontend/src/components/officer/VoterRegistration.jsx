import React, { useState, useRef, useCallback } from 'react';
import Webcam from 'react-webcam';
import { voterAPI } from '../../services/api';
import styles from './VoterRegistration.module.css';

const INITIAL_FORM = { name: '', age: '', gender: '', address: '', constituency: '' };

export default function VoterRegistration() {
  const [form, setForm]         = useState(INITIAL_FORM);
  const [photoMode, setPhotoMode] = useState('webcam'); // 'webcam' | 'upload'
  const [capturedImg, setCapturedImg] = useState(null);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [success, setSuccess]   = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);
  const [voters, setVoters]     = useState([]);
  const [showList, setShowList] = useState(false);

  const webcamRef = useRef(null);

  // Capture photo from webcam using react-webcam
  const capturePhoto = useCallback(() => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (imageSrc) setCapturedImg(imageSrc);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!capturedImg && !uploadedFile) {
      setError('Please capture or upload a photo of the voter.');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => formData.append(k, v));

      if (capturedImg) {
        // Convert base64 webcam screenshot to Blob for multipart upload
        const blob = await fetch(capturedImg).then(r => r.blob());
        formData.append('photo', blob, 'voter_photo.jpg');
      } else {
        formData.append('photo', uploadedFile);
      }

      const voter = await voterAPI.register(formData);
      setSuccess(`Voter registered successfully! Voter ID: ${voter.voterId}`);
      setForm(INITIAL_FORM);
      setCapturedImg(null);
      setUploadedFile(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const loadVoters = async () => {
    try {
      const data = await voterAPI.getAll();
      setVoters(data);
      setShowList(true);
    } catch (err) {
      setError('Failed to load voters');
    }
  };

  return (
    <div>
      <div className="page-header">
        <h2>👤 Voter Registration</h2>
        <p>Capture voter's photo and record their details</p>
      </div>

      <form onSubmit={handleSubmit} className="card">
        {/* Photo section */}
        <div className={styles.photoSection}>
          <div className={styles.photoTabs}>
            <button type="button"
              className={photoMode === 'webcam' ? styles.tabActive : styles.tab}
              onClick={() => setPhotoMode('webcam')}>📷 Webcam</button>
            <button type="button"
              className={photoMode === 'upload' ? styles.tabActive : styles.tab}
              onClick={() => setPhotoMode('upload')}>📁 Upload</button>
          </div>

          {photoMode === 'webcam' ? (
            <div className={styles.webcamContainer}>
              {capturedImg ? (
                <div className={styles.preview}>
                  <img src={capturedImg} alt="Captured voter" />
                  <button type="button" className="btn-secondary" onClick={() => setCapturedImg(null)}>
                    Retake
                  </button>
                </div>
              ) : (
                <>
                  <Webcam
                    ref={webcamRef}
                    screenshotFormat="image/jpeg"
                    width={280}
                    videoConstraints={{ facingMode: 'user' }}
                    className={styles.webcam}
                  />
                  <button type="button" className="btn-primary" onClick={capturePhoto}>
                    📸 Capture Photo
                  </button>
                </>
              )}
            </div>
          ) : (
            <div className={styles.uploadContainer}>
              {uploadedFile ? (
                <div className={styles.preview}>
                  <img src={URL.createObjectURL(uploadedFile)} alt="Uploaded voter" />
                  <button type="button" className="btn-secondary" onClick={() => setUploadedFile(null)}>
                    Remove
                  </button>
                </div>
              ) : (
                <label className={styles.uploadLabel}>
                  <input type="file" accept="image/*" style={{ display: 'none' }}
                    onChange={e => setUploadedFile(e.target.files[0])} />
                  <span>📁 Click to upload photo</span>
                  <small>JPEG or PNG, max 5MB</small>
                </label>
              )}
            </div>
          )}
        </div>

        {/* Voter details form */}
        <div className="form-grid" style={{ marginTop: 24 }}>
          <div className="form-field">
            <label>Full Name *</label>
            <input type="text" placeholder="Enter voter's full name" value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div className="form-field">
            <label>Age *</label>
            <input type="number" placeholder="Age (min 18)" min={18} max={120} value={form.age}
              onChange={e => setForm({ ...form, age: e.target.value })} required />
          </div>
          <div className="form-field">
            <label>Gender *</label>
            <select value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })} required>
              <option value="">Select gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div className="form-field">
            <label>Constituency *</label>
            <input type="text" placeholder="e.g. North District" value={form.constituency}
              onChange={e => setForm({ ...form, constituency: e.target.value })} required />
          </div>
          <div className="form-field full">
            <label>Address *</label>
            <input type="text" placeholder="Full residential address" value={form.address}
              onChange={e => setForm({ ...form, address: e.target.value })} required />
          </div>
        </div>

        {error   && <div className="alert alert-error"   style={{ marginTop: 16 }}>{error}</div>}
        {success && <div className="alert alert-success" style={{ marginTop: 16 }}>{success}</div>}

        <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Registering...' : 'Register Voter'}
          </button>
          <button type="button" className="btn-secondary" onClick={loadVoters}>
            View All Voters
          </button>
        </div>
      </form>

      {/* Registered voters list */}
      {showList && (
        <div className="card" style={{ marginTop: 24 }}>
          <h3 style={{ marginBottom: 16 }}>Registered Voters ({voters.length})</h3>
          <div className={styles.voterGrid}>
            {voters.map(v => (
              <div key={v._id} className={styles.voterCard}>
                {v.photoUrl && (
                  <img src={v.photoUrl} alt={v.name} className={styles.voterPhoto} />
                )}
                <div>
                  <strong>{v.name}</strong>
                  <small>ID: {v.voterId}</small>
                  <small>{v.constituency} • {v.gender} • Age {v.age}</small>
                  <span className={v.hasVoted ? 'badge badge-completed' : 'badge badge-scheduled'}>
                    {v.hasVoted ? 'Voted' : 'Not voted'}
                  </span>
                </div>
              </div>
            ))}
            {voters.length === 0 && <p style={{ color: '#6b7280' }}>No voters registered yet.</p>}
          </div>
        </div>
      )}
    </div>
  );
}
