'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { Sidebar } from '@/components/Sidebar';
import { Notification } from '@/components/Notification';
import { ScoreBarChart } from '@/components/ScoreBarChart';
import { ScoreLineChart } from '@/components/ScoreLineChart';
import type { TeamInfo, ChallengeInfo, SolveInfo, ScoreHistoryPoint } from '@ctf-visualizer/shared';

interface ScoreboardData {
  teams: TeamInfo[];
  challenges: ChallengeInfo[];
  solves: SolveInfo[];
  scoreHistory: ScoreHistoryPoint[];
}

export default function DashboardPage() {
  const [data, setData] = useState<ScoreboardData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const { fetchScoreboardData } = await import('@/lib/trpc');
      const result = await fetchScoreboardData();
      setData(result);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch scoreboard data:', err);
      setError('Failed to connect to server. Make sure the backend is running.');
    }
  }, []);

  useEffect(() => {
    fetchData();
    // 10秒ごとにデータを更新
    intervalRef.current = setInterval(fetchData, 10000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [fetchData]);

  if (error) {
    return (
      <div className="loading-container">
        <div style={{ fontSize: '2rem' }}>⚠️</div>
        <div className="loading-text">{error}</div>
        <button
          onClick={fetchData}
          style={{
            marginTop: '16px',
            padding: '8px 24px',
            background: 'var(--gradient-primary)',
            border: 'none',
            borderRadius: '9999px',
            color: 'white',
            cursor: 'pointer',
            fontFamily: 'var(--font-display)',
          }}
        >
          Retry
        </button>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="loading-container">
        <div className="loading-spinner" />
        <div className="loading-text">Loading scoreboard...</div>
      </div>
    );
  }

  return (
    <div className="app-layout">
      <Sidebar teams={data.teams} />
      <main className="main-content">
        <div className="page-header">
          <h1 className="page-title">
            <span>Dashboard</span>
          </h1>
        </div>

        <div className="dashboard-grid">
          <ScoreBarChart teams={data.teams} />
          <ScoreLineChart teams={data.teams} scoreHistory={data.scoreHistory} />
        </div>

        {/* 基本統計 */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
          <div className="card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '8px' }}>
              Teams
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: 'var(--accent-cyan)' }}>
              {data.teams.length}
            </div>
          </div>
          <div className="card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '8px' }}>
              Challenges
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: 'var(--accent-purple)' }}>
              {data.challenges.length}
            </div>
          </div>
          <div className="card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '8px' }}>
              Total Solves
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: 'var(--accent-cyan)' }}>
              {data.solves.length}
            </div>
          </div>
        </div>
      </main>
      <Notification />
    </div>
  );
}
