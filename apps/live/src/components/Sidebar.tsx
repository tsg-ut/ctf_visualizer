"use client";

import Link from "next/link";
import type { TeamInfo } from "@ctf-visualizer/shared";
import { getTeamColor } from "@/lib/colors";
import { ContestTimer } from "./ContestTimer";
import { TeamIcon } from "./TeamIcon";

interface SidebarProps {
  teams: TeamInfo[];
  onTeamClick?: (teamId: number) => void;
}

export function Sidebar({ teams, onTeamClick }: SidebarProps) {
  const sorted = [...teams].sort((a, b) => b.score - a.score);

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-title">TSG CTF</div>
        <div className="sidebar-subtitle">Live</div>
      </div>
      <div className="sidebar-rankings">
        <div style={{ padding: "0 16px" }}>
          <ContestTimer />
        </div>
        <div className="sidebar-rankings-title">Rankings</div>
        {sorted.map((team, i) => (
          <div
            key={team.id}
            className="ranking-item"
            onClick={() => onTeamClick?.(team.id)}
            style={{ cursor: onTeamClick ? "pointer" : "default" }}
          >
            <span className="ranking-position">{i + 1}</span>
            <TeamIcon
              teamId={team.id}
              teamName={team.name}
              size={30}
              index={i}
              className="ranking-avatar"
            />
            <div className="ranking-info">
              <div className="ranking-name">{team.name}</div>
              <div className="ranking-score">{team.score} pts</div>
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}

