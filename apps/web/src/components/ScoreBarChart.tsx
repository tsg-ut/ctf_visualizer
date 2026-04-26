'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  LabelList,
} from 'recharts';
import type { TeamInfo } from '@ctf-visualizer/shared';
import { getTeamColor } from '@/lib/colors';

interface ScoreBarChartProps {
  teams: TeamInfo[];
}

export function ScoreBarChart({ teams }: ScoreBarChartProps) {
  // 降順ソート（上が1位）
  const sortedTeams = [...teams].sort((a, b) => b.score - a.score);

  const data = sortedTeams.map((team) => ({
    name: team.name,
    score: team.score,
    color: getTeamColor(teams.findIndex((t) => t.id === team.id)),
  }));

  return (
    <div className="card">
      <div className="card-title">Team Scores</div>
      <ResponsiveContainer width="100%" height={400}>
        <BarChart data={data} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
          <XAxis type="number" stroke="rgba(222,242,255,0.4)" tick={{ fontSize: 12 }} />
          <YAxis
            type="category"
            dataKey="name"
            width={120}
            stroke="rgba(222,242,255,0.4)"
            tick={{ fontSize: 12, fill: 'rgba(222,242,255,0.8)' }}
          />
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
          <Bar dataKey="score" radius={[0, 6, 6, 0]} animationDuration={800}>
            {data.map((entry, index) => (
              <Cell key={index} fill={entry.color} fillOpacity={0.8} />
            ))}
            <LabelList
              dataKey="score"
              position="right"
              fill="rgba(222,242,255,0.7)"
              fontSize={12}
              formatter={(value: number) => `${value} pts`}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
