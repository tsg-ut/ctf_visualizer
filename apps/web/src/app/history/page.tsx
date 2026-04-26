'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { Sidebar } from '@/components/Sidebar';
import { Notification } from '@/components/Notification';
import type { TeamInfo, ChallengeInfo, SolveInfo } from '@ctf-visualizer/shared';

interface SolveLog extends SolveInfo {
  challengeName: string;
  challengeCategory: string;
  challengeValue: number;
  teamName: string;
}

export default function HistoryPage() {
  const [logs, setLogs] = useState<SolveLog[]>([]);
  const [teams, setTeams] = useState<TeamInfo[]>([]);
  const [loaded, setLoaded] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const fetchData = useCallback(async () => {
    try {
      const { trpc } = await import('@/lib/trpc');
      const [teamsData, challengesData, solvesData] = await Promise.all([
        trpc.scoreboard.getTeams.query(),
        trpc.scoreboard.getChallenges.query(),
        trpc.scoreboard.getSolves.query(),
      ]);

      const teamMap = new Map(teamsData.map((t) => [t.id, t]));
      const challengeMap = new Map<number, ChallengeInfo>(challengesData.map((c) => [c.id, c]));

      const enriched: SolveLog[] = solvesData
        .map((solve) => {
          const challenge = challengeMap.get(solve.challengeId);
          const team = teamMap.get(solve.teamId);
          return {
            ...solve,
            challengeName: challenge?.name ?? `Challenge #${solve.challengeId}`,
            challengeCategory: challenge?.category ?? '?',
            challengeValue: challenge?.value ?? 0,
            teamName: team?.name ?? `Team #${solve.teamId}`,
          };
        })
        // 日時昇順（古い順）→ 画面下揃えで最新が一番下
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

      setLogs(enriched);
      setTeams(teamsData);
      setLoaded(true);
    } catch (err) {
      console.error('Failed to fetch history:', err);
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

  // 新しいログが来たら自動スクロール
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  if (!loaded) {
    return (
      <div className="loading-container">
        <div className="loading-spinner" />
        <div className="loading-text">Loading history...</div>
      </div>
    );
  }

  return (
    <div className="app-layout">
      <Sidebar teams={teams} />
      <main className="main-content" style={{ display: 'flex', flexDirection: 'column', padding: 0 }}>
        {/* ヘッダー */}
        <div style={{ padding: '20px 28px 12px', borderBottom: '1px solid var(--border-subtle)', flexShrink: 0 }}>
          <h1 className="page-title">
            <span>Solve History</span>
          </h1>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            {logs.length} solves recorded · auto-refresh every 10s
          </div>
        </div>

        {/* ログエリア: 下揃え */}
        <div style={{
          flex: 1,
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          padding: '16px 28px',
        }}>
          {logs.length === 0 ? (
            <div style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}>
              No solves yet...
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              {logs.map((log) => {
                const d = new Date(log.date);
                const time = d.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
                return (
                  <div
                    key={log.id}
                    style={{
                      fontFamily: 'var(--font-mono, monospace)',
                      fontSize: '0.82rem',
                      lineHeight: 1.7,
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '0 6px',
                      padding: '2px 0',
                      borderBottom: '1px solid rgba(255,255,255,0.03)',
                    }}
                  >
                    {/* 時刻 */}
                    <span style={{ color: 'var(--text-muted)', flexShrink: 0 }}>
                      [{time}]
                    </span>
                    {/* 旗 */}
                    <span style={{ flexShrink: 0 }}>🚩</span>
                    {/* 問題名 */}
                    <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                      {log.challengeName}
                    </span>
                    {/* ポイント */}
                    <span style={{ color: 'var(--accent-cyan)', fontFamily: 'var(--font-display)' }}>
                      (+{log.challengeValue}pts)
                    </span>
                    {/* セパレータ */}
                    <span style={{ color: 'var(--text-muted)' }}>—</span>
                    {/* チーム名 */}
                    <span style={{ color: 'var(--accent-purple)' }}>
                      {log.teamName}
                    </span>
                    {/* ユーザー名 */}
                    <span style={{ color: 'var(--text-secondary)' }}>
                      · {log.userName}
                    </span>
                    {/* カテゴリ */}
                    <span style={{ color: 'var(--text-muted)' }}>
                      [{log.challengeCategory}]
                    </span>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>
          )}
        </div>
      </main>
      <Notification />
    </div>
  );
}
