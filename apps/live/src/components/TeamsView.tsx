"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import type { TeamInfo } from "@ctf-visualizer/shared";
import { getTeamColor } from "@/lib/colors";
import { TeamIcon } from "./TeamIcon";

interface TeamsViewProps {
  teams: TeamInfo[];
  onTeamClick?: (teamId: number) => void;
}

interface BubblePos {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
}

const POSITIONS = [
  { x: 20, y: 25 },
  { x: 75, y: 15 },
  { x: 50, y: 50 },
  { x: 15, y: 70 },
  { x: 80, y: 65 },
  { x: 40, y: 80 },
  { x: 65, y: 35 },
  { x: 30, y: 45 },
  { x: 85, y: 40 },
  { x: 55, y: 20 },
];

export function TeamsView({ teams, onTeamClick }: TeamsViewProps) {
  const sorted = [...teams].sort((a, b) => b.score - a.score);
  const maxScore = Math.max(...teams.map((t) => t.score), 1);

  const [offsets, setOffsets] = useState<{ x: number; y: number }[]>(() =>
    teams.map(() => ({ x: 0, y: 0 })),
  );
  const timeRef = useRef(0);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const phases = teams.map((_, i) => (i * Math.PI * 2) / teams.length);
    const speeds = teams.map((_, i) => 0.4 + (i % 3) * 0.15);
    const amplitudes = teams.map((_, i) => 8 + (i % 4) * 4);

    const loop = (ts: number) => {
      timeRef.current = ts / 1000;
      const t = timeRef.current;
      setOffsets(
        teams.map((_, i) => ({
          x: Math.sin(t * speeds[i] + phases[i]) * amplitudes[i],
          y:
            Math.cos(t * speeds[i] * 0.7 + phases[i] * 1.3) *
            amplitudes[i] *
            0.8,
        })),
      );
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, [teams.length]);

  return (
    <motion.div
      key="teams"
      className="teams-view"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div
        style={{
          position: "absolute",
          top: "16px",
          left: "20px",
          fontSize: "1.8rem",
          fontFamily: "var(--font-display)",
          zIndex: 1,
        }}
      >
        <span
          style={{
            background: "var(--gradient-accent)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          Teams
        </span>
      </div>

      {sorted.map((team, index) => {
        const pos = POSITIONS[index % POSITIONS.length];
        const ratio = team.score / maxScore;
        const size = 56 + ratio * 64;
        const off = offsets[index] ?? { x: 0, y: 0 };

        return (
          <div
            key={team.id}
            className="team-bubble-wrap"
            style={{
              left: `${pos.x}%`,
              top: `${pos.y}%`,
              transform: `translate(calc(-50% + ${off.x}px), calc(-50% + ${off.y}px))`,
              transition: "none",
              zIndex: 2,
            }}
            onClick={() => onTeamClick?.(team.id)}
          >
            <motion.div whileHover={{ scale: 1.12 }}>
              <TeamIcon
                teamId={team.id}
                teamName={team.name}
                size={size}
                index={index}
                className="team-bubble-avatar"
                style={{
                  boxShadow: `0 4px 24px ${getTeamColor(index)}55`,
                }}
              />
            </motion.div>
            <div
              className="team-bubble-name"
              style={{ fontSize: Math.max(0.75, 0.75 + ratio * 0.2) + "rem" }}
            >
              {team.name}
            </div>
            <div
              className="team-bubble-score"
              style={{
                fontFamily: "var(--font-display)",
                color: getTeamColor(index),
              }}
            >
              {team.score} pts
            </div>
          </div>
        );
      })}
    </motion.div>
  );
}

