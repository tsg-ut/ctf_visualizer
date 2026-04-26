'use client';

import { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import type { TeamInfo, ScoreHistoryPoint } from '@ctf-visualizer/shared';
import { getTeamColor } from '@/lib/colors';

interface ScoreLineChartProps {
  teams: TeamInfo[];
  scoreHistory: ScoreHistoryPoint[];
}

export function ScoreLineChart({ teams, scoreHistory }: ScoreLineChartProps) {
  // チームごとにデータをグループ化
  const dataByTeam = useMemo(() => {
    const map = new Map<number, { timestamp: number; score: number }[]>();
    for (const point of scoreHistory) {
      if (!map.has(point.teamId)) {
        map.set(point.teamId, []);
      }
      map.get(point.teamId)!.push({
        timestamp: new Date(point.timestamp).getTime(),
        score: point.score,
      });
    }
    // 各チーム内で時刻順にソート
    for (const teamData of map.values()) {
      teamData.sort((a, b) => a.timestamp - b.timestamp);
    }
    return map;
  }, [scoreHistory]);

  const sortedTeams = [...teams].sort((a, b) => b.score - a.score);

  return (
    <div className="card">
      <div className="card-title">Score Timeline</div>
      <ResponsiveContainer width="100%" height={400}>
        <LineChart margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
          <XAxis
            dataKey="timestamp"
            type="number"
            domain={['auto', 'auto']}
            stroke="rgba(222,242,255,0.4)"
            tick={{ fontSize: 11 }}
            minTickGap={30}
            tickFormatter={(ts) =>
              new Date(ts).toLocaleTimeString('ja-JP', {
                hour: '2-digit',
                minute: '2-digit',
              })
            }
          />
          <YAxis
            stroke="rgba(222,242,255,0.4)"
            tick={{ fontSize: 11 }}
          />
          <Tooltip
            contentStyle={{
              background: 'rgba(30,15,40,0.95)',
              border: '1px solid rgba(255,255,255,0.15)',
              borderRadius: '8px',
              color: 'rgba(222,242,255,0.95)',
              fontSize: '0.85rem',
            }}
            labelFormatter={(ts) => new Date(Number(ts)).toLocaleString()}
            formatter={(value: number) => [`${value} pts`]}
          />
          <Legend
            verticalAlign="bottom"
            align="center"
            layout="horizontal"
            wrapperStyle={{ fontSize: '0.8rem', paddingTop: '20px' }}
          />
          {sortedTeams.slice(0, 10).map((team) => (
            <Line
              key={team.id}
              data={dataByTeam.get(team.id)}
              name={team.name}
              dataKey="score"
              type="linear"
              stroke={getTeamColor(teams.findIndex((t) => t.id === team.id))}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, strokeWidth: 0 }}
              animationDuration={1000}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
