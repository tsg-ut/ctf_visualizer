'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { Sidebar } from '@/components/Sidebar';
import { Notification } from '@/components/Notification';
import { SolveMatrix } from '@/components/SolveMatrix';
import type { TeamInfo, ChallengeInfo, SolveInfo } from '@ctf-visualizer/shared';

export default function SolvesPage() {
  const [teams, setTeams] = useState<TeamInfo[]>([]);
  const [challenges, setChallenges] = useState<ChallengeInfo[]>([]);
  const [solves, setSolves] = useState<SolveInfo[]>([]);
  const [loaded, setLoaded] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const { fetchScoreboardData } = await import('@/lib/trpc');
      const data = await fetchScoreboardData();
      setTeams(data.teams);
      setChallenges(data.challenges);
      setSolves(data.solves);
      setLoaded(true);
    } catch (err) {
      console.error('Failed to fetch solve data:', err);
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    fetchData();
    intervalRef.current = setInterval(fetchData, 10000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [fetchData]);

  if (!loaded) {
    return (
      <div className="loading-container">
        <div className="loading-spinner" />
        <div className="loading-text">Loading solve matrix...</div>
      </div>
    );
  }

  return (
    <div className="app-layout">
      <Sidebar teams={teams} />
      <main className="main-content">
        <div className="page-header">
          <h1 className="page-title">
            <span>Solve Matrix</span>
          </h1>
        </div>
        {teams.length > 0 && challenges.length > 0 ? (
          <SolveMatrix teams={teams} challenges={challenges} solves={solves} />
        ) : (
          <div className="card" style={{ textAlign: 'center', padding: '48px', color: 'var(--text-muted)' }}>
            No data available yet. Waiting for CTFd connection...
          </div>
        )}
      </main>
      <Notification />
    </div>
  );
}
