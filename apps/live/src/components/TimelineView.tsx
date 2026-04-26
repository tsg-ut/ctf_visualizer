"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import type { TeamInfo, ScoreHistoryPoint } from "@ctf-visualizer/shared";
import { getTeamColor } from "@/lib/colors";

interface TimelineViewProps {
  teams: TeamInfo[];
  scoreHistory: ScoreHistoryPoint[];
}

export function TimelineView({ teams, scoreHistory }: TimelineViewProps) {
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
    <motion.div
      key="timeline"
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      style={{ height: "100%", padding: "20px 24px", overflowY: "auto" }}
    >
      <div
        style={{
          fontSize: "1.8rem",
          fontFamily: "var(--font-display)",
          marginBottom: "20px",
        }}
      >
        Score{" "}
        <span
          style={{
            background: "var(--gradient-accent)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          Timeline
        </span>
      </div>
      <ResponsiveContainer width="100%" height={420}>
        <LineChart margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="rgba(255,255,255,0.05)"
          />
          <XAxis
            dataKey="timestamp"
            type="number"
            domain={["auto", "auto"]}
            stroke="rgba(222,242,255,0.4)"
            tick={{ fontSize: 11 }}
            tickFormatter={(ts) =>
              new Date(ts).toLocaleTimeString("ja-JP", {
                hour: "2-digit",
                minute: "2-digit",
              })
            }
          />
          <YAxis stroke="rgba(222,242,255,0.4)" tick={{ fontSize: 11 }} />
          <Tooltip
            contentStyle={{
              background: "rgba(19,4,20,0.95)",
              border: "1px solid rgba(255,255,255,0.15)",
              borderRadius: "8px",
            }}
            itemStyle={{ color: "rgba(222,242,255,0.95)" }}
            labelStyle={{ color: "rgba(222,242,255,0.95)" }}
            labelFormatter={(ts) => new Date(Number(ts)).toLocaleString()}
          />
          <Legend
            verticalAlign="bottom"
            align="center"
            wrapperStyle={{
              paddingTop: "20px",
              fontSize: "0.8rem",
            }}
          />
          {sortedTeams.slice(0, 10).map((team) => (
            <Line
              key={team.id}
              data={dataByTeam.get(team.id)}
              name={team.name}
              dataKey="score"
              type="linear"
              stroke={getTeamColor(teams.findIndex((t) => t.id === team.id))}
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 4 }}
              animationDuration={1000}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </motion.div>
  );
}
