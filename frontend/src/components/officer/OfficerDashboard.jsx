import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import VoterRegistration from './VoterRegistration';
import ElectionScheduler from './ElectionScheduler';
import AddContestant     from './AddContestant';
import ElectionResults   from './ElectionResults';
import styles from './Dashboard.module.css';

const TABS = [
  { id: 'voters',      label: '👤 Register Voters',   desc: 'Capture photo and details' },
  { id: 'elections',   label: '📅 Schedule Elections', desc: 'Create and manage elections' },
  { id: 'contestants', label: '🏆 Add Contestants',    desc: 'Add candidates to elections' },
  { id: 'results',     label: '📊 View Results',       desc: 'Live election results' },
];

export default function OfficerDashboard() {
  const [activeTab, setActiveTab] = useState('voters');
  const { user, logout }         = useAuth();
  const navigate                 = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className={styles.layout}>
      {/* Sidebar */}
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <span>🗳️</span>
          <div>
            <strong>EVS</strong>
            <small>Election Voting System</small>
          </div>
        </div>

        <nav className={styles.nav}>
          {TABS.map(tab => (
            <button
              key={tab.id}
              className={`${styles.navItem} ${activeTab === tab.id ? styles.active : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <span className={styles.navLabel}>{tab.label}</span>
              <span className={styles.navDesc}>{tab.desc}</span>
            </button>
          ))}
        </nav>

        <div className={styles.userBox}>
          <div className={styles.userAvatar}>{user?.name?.[0]?.toUpperCase()}</div>
          <div>
            <strong>{user?.name}</strong>
            <small className={styles.role}>{user?.role}</small>
          </div>
          <button className={styles.logoutBtn} onClick={handleLogout} title="Logout">↩</button>
        </div>
      </aside>

      {/* Main content */}
      <main className={styles.main}>
        <div className={styles.content}>
          {activeTab === 'voters'      && <VoterRegistration />}
          {activeTab === 'elections'   && <ElectionScheduler />}
          {activeTab === 'contestants' && <AddContestant />}
          {activeTab === 'results'     && <ElectionResults />}
        </div>
      </main>
    </div>
  );
}
