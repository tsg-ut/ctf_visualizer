'use client';

import { useEffect, useState, useCallback, useRef, use } from 'react';
import { Sidebar } from '@/components/Sidebar';
import { Notification } from '@/components/Notification';
import { TeamDetailView } from '@/components/TeamDetailView';
import type { TeamInfo, TeamDetail, ChallengeInfo } from '@ctf-visualizer/shared';

export default function TeamDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const teamId = parseInt(id, 10);
  const [teams, setTeams] = useState<TeamInfo[]>([]);
  const [detail, setDetail] = useState<TeamDetail | null>(null);
  const [challenges, setChallenges] = useState<ChallengeInfo[]>([]);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const { trpc } = await import('@/lib/trpc');
      const [teamsData, detailData, challengesData] = await Promise.all([
        trpc.scoreboard.getTeams.query(),
        trpc.scoreboard.getTeamDetail.query({ teamId }),
        trpc.scoreboard.getChallenges.query(),
      ]);
      setTeams(teamsData);
      setDetail(detailData);
      setChallenges(challengesData);
    } catch (err) {
      console.error('Failed to fetch team detail:', err);
    }
  }, [teamId]);

  useEffect(() => {
    fetchData();
    intervalRef.current = setInterval(fetchData, 10000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [fetchData]);

  if (!detail) {
    return (
      <div className="loading-container">
        <div className="loading-spinner" />
        <div className="loading-text">Loading team detail...</div>
      </div>
    );
  }

  const teamIndex = teams.findIndex((t) => t.id === teamId);

  return (
    <div className="app-layout">
      <Sidebar teams={teams} />
      <main className="main-content">
        <TeamDetailView 
          detail={detail} 
          teamIndex={teamIndex >= 0 ? teamIndex : 0} 
          challenges={challenges}
        />
      </main>
      <Notification />
    </div>
  );
}
