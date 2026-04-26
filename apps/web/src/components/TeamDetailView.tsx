'use client';

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import type { TeamDetail, ChallengeInfo } from '@ctf-visualizer/shared';
import { getTeamColor, getTeamInitials, getCategoryColor } from '@/lib/colors';

interface TeamDetailViewProps {
  detail: TeamDetail;
  teamIndex: number;
  challenges: ChallengeInfo[];
}

export function TeamDetailView({ detail, teamIndex, challenges }: TeamDetailViewProps) {
  const { team, categoryBreakdown, scoreHistory, solves } = detail;
  const teamColor = getTeamColor(teamIndex);

  // チャレンジIDから名前・カテゴリへのマップ
  const challengeMap = new Map(challenges.map((c) => [c.id, c]));

  // 円グラフデータ（カテゴリ別スコア）
  const pieData = categoryBreakdown.map((cb) => ({
    name: cb.category,
    value: cb.score,
    count: cb.count,
    color: getCategoryColor(cb.category),
  }));

  // スコア推移データ
  const lineData = scoreHistory.map((h) => {
    const date = new Date(h.timestamp);
    return {
      time: `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`,
      score: h.score,
    };
  });

  return (
    <div>
      {/* ヘッダー */}
      <div className="team-detail-header">
        <div
          className="team-detail-avatar"
          style={{ background: teamColor }}
        >
          {getTeamInitials(team.name)}
        </div>
        <div className="team-detail-info">
          <h2>{team.name}</h2>
          <div className="team-detail-score">{team.score} pts</div>
        </div>
      </div>

      <div className="team-detail-grid">
        {/* カテゴリ別円グラフ */}
        <div className="card">
          <div className="card-title">Category Breakdown</div>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={3}
                dataKey="value"
                animationDuration={800}
                label={({ name, value }) => `${name} ${value}`}
              >
                {pieData.map((entry, index) => (
                  <Cell key={index} fill={entry.color} fillOpacity={0.85} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: 'rgba(30,15,40,0.95)',
                  border: '1px solid rgba(255,255,255,0.15)',
                  borderRadius: '8px',
                  color: 'rgba(222,242,255,0.95)',
                }}
                itemStyle={{ color: 'rgba(222,242,255,0.95)' }}
                labelStyle={{ color: 'rgba(222,242,255,0.95)' }}
                formatter={(value: number, name: string) => [`${value} pts`, name]}
              />
            </PieChart>
          </ResponsiveContainer>
          {/* 中央にスコア表示 */}
          <div style={{
            textAlign: 'center',
            marginTop: '-180px',
            position: 'relative',
            zIndex: 1,
            pointerEvents: 'none',
          }}>
            <div style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.5rem',
              color: 'var(--text-primary)',
            }}>
              {team.score}
            </div>
          </div>
          <div style={{ height: '150px' }} />
        </div>

        {/* メンバーリスト + Solves一覧 */}
        <div className="card">
          <div className="card-title">Members</div>
          <ul className="team-members-list">
            {team.members.map((member, idx) => (
              <li key={idx} className="team-member-item">
                <span className="team-member-icon">👤</span>
                {member}
              </li>
            ))}
            {team.members.length === 0 && (
              <li className="team-member-item" style={{ color: 'var(--text-muted)' }}>
                No members data available
              </li>
            )}
          </ul>

          {/* Solves一覧（問題名を含む） */}
          <div className="card-title" style={{ marginTop: '24px' }}>
            Solves ({solves.length})
          </div>
          <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
            {solves.map((solve) => {
              const challenge = challengeMap.get(solve.challengeId);
              return (
                <div
                  key={solve.id}
                  style={{
                    padding: '8px 12px',
                    fontSize: '0.8rem',
                    borderBottom: '1px solid var(--border-subtle)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '2px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 600 }}>
                      🚩 {challenge?.name ?? `Challenge #${solve.challengeId}`}
                    </span>
                    <span style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: '0.75rem',
                      color: 'var(--accent-cyan)',
                    }}>
                      +{challenge?.value ?? '?'} pts
                    </span>
                  </div>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.75rem',
                    color: 'var(--text-muted)',
                  }}>
                    <span>
                      {challenge?.category && (
                        <span style={{
                          color: getCategoryColor(challenge.category),
                          marginRight: '8px',
                        }}>
                          [{challenge.category}]
                        </span>
                      )}
                      by {solve.userName}
                    </span>
                    <span>
                      {new Date(solve.date).toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* スコア推移 */}
        <div className="card" style={{ gridColumn: '1 / -1' }}>
          <div className="card-title">Score Progress</div>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={lineData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="time" stroke="rgba(222,242,255,0.4)" tick={{ fontSize: 11 }} />
              <YAxis stroke="rgba(222,242,255,0.4)" tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  background: 'rgba(30,15,40,0.95)',
                  border: '1px solid rgba(255,255,255,0.15)',
                  borderRadius: '8px',
                  color: 'rgba(222,242,255,0.95)',
                }}
                itemStyle={{ color: 'rgba(222,242,255,0.95)' }}
                labelStyle={{ color: 'rgba(222,242,255,0.95)' }}
                formatter={(value: number) => [`${value} pts`, 'Score']}
              />
              <Line
                type="stepAfter"
                dataKey="score"
                stroke={teamColor}
                strokeWidth={3}
                dot={false}
                activeDot={{ r: 5, strokeWidth: 0, fill: teamColor }}
                animationDuration={1000}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
