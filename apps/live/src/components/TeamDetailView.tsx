"use client";

import { motion } from "framer-motion";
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
} from "recharts";
import type { TeamDetail, ChallengeInfo } from "@ctf-visualizer/shared";
import { getTeamColor, getCategoryColor } from "@/lib/colors";
import { TeamIcon } from "./TeamIcon";

interface TeamDetailViewProps {
  detail: TeamDetail;
  teamIndex: number;
  challenges: ChallengeInfo[];
  onBack?: () => void;
}

export function TeamDetailView({
  detail,
  teamIndex,
  challenges,
  onBack,
}: TeamDetailViewProps) {
  const { team, categoryBreakdown, scoreHistory, solves } = detail;
  const teamColor = getTeamColor(teamIndex);
  const challengeMap = new Map(challenges.map((c) => [c.id, c]));

  const pieData = categoryBreakdown.map((cb) => ({
    name: cb.category,
    value: cb.score,
    color: getCategoryColor(cb.category),
  }));

  const lineData = scoreHistory
    .map((h) => ({
      timestamp: new Date(h.timestamp).getTime(),
      score: h.score,
    }))
    .sort((a, b) => a.timestamp - b.timestamp);

  return (
    <motion.div
      key={`detail-${team.id}`}
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.4 }}
      style={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        padding: "16px 24px",
        overflow: "hidden",
      }}
    >
      {/* ヘッダーエリア */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "20px",
          marginBottom: "16px",
          flexShrink: 0,
        }}
      >
        {/* 戻るボタン (アバターの左) */}
        {onBack && (
          <button
            onClick={onBack}
            style={{
              background: "rgba(255,255,255,0.06)",
              border: "1px solid var(--border-subtle)",
              borderRadius: "8px",
              color: "var(--text-secondary)",
              padding: "8px 12px",
              fontSize: "0.8rem",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              height: "44px",
            }}
          >
            ←
          </button>
        )}

        <TeamIcon
          teamId={team.id}
          teamName={team.name}
          size={60}
          index={teamIndex}
          style={{
            boxShadow: `0 0 20px ${teamColor}66`,
          }}
        />

        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              gap: "12px",
              marginBottom: "4px",
            }}
          >
            <h2
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "1.6rem",
                fontWeight: 400,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {team.name}
            </h2>
            <div
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "1.1rem",
                color: "var(--accent-cyan)",
                flexShrink: 0,
              }}
            >
              {team.score} pts
            </div>
          </div>
          {/* メンバーリスト */}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "6px",
              fontSize: "0.75rem",
            }}
          >
            {team.members.map((member, i) => (
              <span
                key={i}
                style={{
                  background: "rgba(255,255,255,0.06)",
                  padding: "2px 10px",
                  borderRadius: "12px",
                  border: "1px solid var(--border-subtle)",
                  color: "var(--text-secondary)",
                }}
              >
                👤 {member}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* メインコンテンツエリア */}
      <div
        style={{
          flex: 1,
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gridTemplateRows: "1fr 1.2fr",
          gap: "16px",
          minHeight: 0,
        }}
      >
        {/* 左上 1/4: Category Breakdown */}
        <div className="card" style={{ display: "flex", flexDirection: "column", padding: "12px 16px" }}>
          <div className="card-title" style={{ fontSize: "0.85rem", marginBottom: "8px" }}>Category</div>
          <div style={{ flex: 1, minHeight: 0 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="45%"
                  cy="50%"
                  innerRadius={20}
                  outerRadius={45}
                  paddingAngle={3}
                  dataKey="value"
                  label={({ name, value }) => `${name} (${value} pts)`}
                  labelLine={true}
                >
                  {pieData.map((e, i) => (
                    <Cell key={i} fill={e.color} fillOpacity={0.88} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "rgba(19,4,20,0.95)",
                    border: "1px solid rgba(255,255,255,0.15)",
                    borderRadius: "8px",
                    fontSize: "0.75rem",
                  }}
                  itemStyle={{ color: "rgba(222,242,255,0.95)" }}
                  labelStyle={{ color: "rgba(222,242,255,0.95)" }}
                  formatter={(v: number, n: string) => [`${v} pts`, n]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 右上 1/4: Solves */}
        <div className="card" style={{ display: "flex", flexDirection: "column", padding: "12px 16px", minHeight: 0 }}>
          <div className="card-title" style={{ fontSize: "0.85rem", marginBottom: "8px", flexShrink: 0 }}>
            Solves ({solves.length})
          </div>
          <div style={{ flex: 1, overflowY: "auto", paddingRight: "4px" }}>
            {[...solves]
              .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
              .map((solve) => {
                const c = challengeMap.get(solve.challengeId);
                return (
                  <div
                    key={solve.id}
                    style={{
                      padding: "6px 0",
                      borderBottom: "1px solid var(--border-subtle)",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "8px"
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: "0.75rem", fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        🚩 {c?.name ?? `#${solve.challengeId}`}
                      </div>
                      <div style={{ fontSize: "0.65rem", color: "var(--text-muted)" }}>
                        {solve.userName}
                      </div>
                    </div>
                    <div style={{ textAlign: "right", flexShrink: 0 }}>
                      <div style={{ color: "var(--accent-cyan)", fontSize: "0.7rem", fontWeight: 600 }}>
                        +{c?.value ?? "?"}
                      </div>
                      <div style={{ fontSize: "0.6rem", color: "var(--text-muted)" }}>
                        {new Date(solve.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        {/* 下半分: Score Progress */}
        <div className="card" style={{ gridColumn: "span 2", display: "flex", flexDirection: "column", padding: "12px 16px" }}>
          <div className="card-title" style={{ fontSize: "0.85rem", marginBottom: "8px" }}>Score Progress</div>
          <div style={{ flex: 1, minHeight: 0 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={lineData} margin={{ top: 5, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis
                  dataKey="timestamp"
                  type="number"
                  domain={["auto", "auto"]}
                  stroke="rgba(222,242,255,0.4)"
                  tick={{ fontSize: 9 }}
                  tickFormatter={(ts) => new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                />
                <YAxis stroke="rgba(222,242,255,0.4)" tick={{ fontSize: 9 }} />
                <Tooltip
                  contentStyle={{
                    background: "rgba(19,4,20,0.95)",
                    border: "1px solid rgba(255,255,255,0.15)",
                    borderRadius: "8px",
                    fontSize: "0.75rem",
                  }}
                  labelFormatter={(ts) => new Date(Number(ts)).toLocaleString()}
                  formatter={(v: number) => [`${v} pts`, "Score"]}
                />
                <Line
                  type="linear"
                  dataKey="score"
                  stroke={teamColor}
                  strokeWidth={2}
                  dot={{ r: 2 }}
                  activeDot={{ r: 4 }}
                  animationDuration={1000}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
