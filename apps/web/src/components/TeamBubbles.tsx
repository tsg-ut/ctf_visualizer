'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import type { TeamInfo } from '@ctf-visualizer/shared';
import { getTeamColor, getTeamInitials } from '@/lib/colors';

interface TeamBubblesProps {
  teams: TeamInfo[];
}

// 固定的だが見映えのする配置位置（8チーム用）
const POSITIONS = [
  { x: 15, y: 18 },
  { x: 55, y: 10 },
  { x: 78, y: 25 },
  { x: 30, y: 45 },
  { x: 65, y: 42 },
  { x: 12, y: 70 },
  { x: 50, y: 72 },
  { x: 80, y: 65 },
];

export function TeamBubbles({ teams }: TeamBubblesProps) {
  const maxScore = useMemo(() => Math.max(...teams.map((t) => t.score), 1), [teams]);

  return (
    <div className="teams-scatter">
      {teams.map((team, index) => {
        const pos = POSITIONS[index % POSITIONS.length];
        // スコアに応じてアバターサイズを変更 (60px〜120px)
        const ratio = team.score / maxScore;
        const size = 60 + ratio * 60;

        return (
          <Link
            key={team.id}
            href={`/teams/${team.id}`}
            className="team-bubble"
            style={{
              left: `${pos.x}%`,
              top: `${pos.y}%`,
              transform: `translate(-50%, -50%)`,
            }}
          >
            <div
              className="team-bubble-avatar"
              style={{
                width: `${size}px`,
                height: `${size}px`,
                background: getTeamColor(index),
                fontSize: `${size * 0.25}px`,
              }}
            >
              {getTeamInitials(team.name)}
            </div>
            <div className="team-bubble-name">{team.name}</div>
            <div className="team-bubble-score">{team.score} pts</div>
          </Link>
        );
      })}
    </div>
  );
}
