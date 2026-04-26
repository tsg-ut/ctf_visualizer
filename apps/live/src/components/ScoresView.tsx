"use client";

import { motion } from "framer-motion";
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
} from "recharts";
import type { TeamInfo } from "@ctf-visualizer/shared";
import { getTeamColor } from "@/lib/colors";

interface ScoresViewProps {
  teams: TeamInfo[];
}

export function ScoresView({ teams }: ScoresViewProps) {
  const sorted = [...teams].sort((a, b) => b.score - a.score);

  const data = sorted.map((team) => ({
    name: team.name,
    score: team.score,
    color: getTeamColor(teams.findIndex((t) => t.id === team.id)),
  }));

  return (
    <motion.div
      key="scores"
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      style={{
        height: "100%",
        padding: "20px 24px",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          fontSize: "1.8rem",
          fontFamily: "var(--font-display)",
          marginBottom: "20px",
          flexShrink: 0,
        }}
      >
        Team{" "}
        <span
          style={{
            background: "var(--gradient-accent)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          Scores
        </span>
      </div>
      <div style={{ flex: 1, minHeight: 0 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 5, right: 80, left: 20, bottom: 5 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(255,255,255,0.05)"
              horizontal={false}
            />
            <XAxis
              type="number"
              stroke="rgba(222,242,255,0.4)"
              tick={{ fontSize: 12 }}
            />
            <YAxis
              type="category"
              dataKey="name"
              width={130}
              stroke="rgba(222,242,255,0.4)"
              tick={{ fontSize: 13, fill: "rgba(222,242,255,0.85)" }}
            />
            <Tooltip
              contentStyle={{
                background: "rgba(19,4,20,0.95)",
                border: "1px solid rgba(255,255,255,0.15)",
                borderRadius: "8px",
              }}
              itemStyle={{ color: "rgba(222,242,255,0.95)" }}
              labelStyle={{ color: "rgba(222,242,255,0.95)" }}
              formatter={(v: number) => [`${v} pts`, "Score"]}
            />
            <Bar
              dataKey="score"
              radius={[0, 8, 8, 0]}
              animationDuration={900}
              isAnimationActive={true}
            >
              {data.map((e, i) => (
                <Cell key={i} fill={e.color} fillOpacity={0.85} />
              ))}
              <LabelList
                dataKey="score"
                position="right"
                fill="rgba(222,242,255,0.7)"
                fontSize={13}
                formatter={(v: number) => `${v} pts`}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
