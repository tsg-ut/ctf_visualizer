'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { Sidebar } from '@/components/Sidebar';
import { Notification } from '@/components/Notification';
import { TeamBubbles } from '@/components/TeamBubbles';
import type { TeamInfo } from '@ctf-visualizer/shared';

export default function TeamsPage() {
  const [teams, setTeams] = useState<TeamInfo[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const { trpc } = await import('@/lib/trpc');
      const result = await trpc.scoreboard.getTeams.query();
      setTeams(result);
      setLoaded(true);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch teams:', err);
      setError('Failed to connect to server.');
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
        <div className="loading-text">Loading teams...</div>
      </div>
    );
  }

  return (
    <div className="app-layout">
      <Sidebar teams={teams} />
      <main className="main-content" style={{ padding: 0, position: 'relative' }}>
        <div style={{ padding: '24px 32px' }}>
          <div className="page-header">
            <h1 className="page-title">
              <span>Teams</span>
            </h1>
          </div>
        </div>
        <div style={{ position: 'relative', height: 'calc(100vh - 100px)' }}>
          {teams.length > 0 ? (
            <TeamBubbles teams={teams} />
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)' }}>
              No team data available yet. Waiting for CTFd connection...
            </div>
          )}
        </div>
      </main>
      <Notification />
    </div>
  );
}
