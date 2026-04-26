"use client";

import { useEffect, useRef, useMemo } from "react";
import { motion } from "framer-motion";
import type {
  TeamInfo,
  ChallengeInfo,
  SolveInfo,
} from "@ctf-visualizer/shared";

interface SolveLog extends SolveInfo {
  challengeName: string;
  challengeCategory: string;
  challengeValue: number;
  teamName: string;
}

interface HistoryViewProps {
  teams: TeamInfo[];
  challenges: ChallengeInfo[];
  solves: SolveInfo[];
}

export function HistoryView({ teams, challenges, solves }: HistoryViewProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const enrichedLogs = useMemo(() => {
    const teamMap = new Map(teams.map((t) => [t.id, t]));
    const challengeMap = new Map(challenges.map((c) => [c.id, c]));

    return solves
      .map((solve) => {
        const challenge = challengeMap.get(solve.challengeId);
        const team = teamMap.get(solve.teamId);
        return {
          ...solve,
          challengeName: challenge?.name ?? `Challenge #${solve.challengeId}`,
          challengeCategory: challenge?.category ?? "?",
          challengeValue: challenge?.value ?? 0,
          teamName: team?.name ?? `Team #${solve.teamId}`,
        };
      })
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [teams, challenges, solves]);

  // 初期ロード時およびデータ更新時に一番下へスクロール
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [enrichedLogs]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: "rgba(0, 0, 0, 0.2)",
        position: "relative",
      }}
    >
      {/* タイトル (固定) */}
      <div
        style={{
          padding: "20px 28px 12px",
          fontSize: "1.8rem",
          fontFamily: "var(--font-display)",
          flexShrink: 0,
          background: "linear-gradient(to bottom, rgba(19, 4, 20, 0.9) 70%, transparent)",
          zIndex: 10,
          pointerEvents: "none",
        }}
      >
        Solve{" "}
        <span
          style={{
            background: "var(--gradient-accent)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          History
        </span>
      </div>

      {/* ログエリア (スクロール可能、下揃え) */}
      <div
        ref={scrollRef}
        style={{
          flex: 1,
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
          padding: "0 28px 20px",
          marginTop: "-20px", // タイトルのグラデーションと重ねる
        }}
      >
        <div
          style={{
            marginTop: "auto", // これによりログが少ない時でも下側に寄る
            display: "flex",
            flexDirection: "column",
            gap: "2px",
          }}
        >
          {enrichedLogs.length === 0 ? (
            <div
              style={{
                color: "var(--text-muted)",
                fontFamily: "var(--font-mono)",
                fontSize: "0.9rem",
              }}
            >
              No solves yet...
            </div>
          ) : (
            enrichedLogs.map((log) => {
              const d = new Date(log.date);
              const time = d.toLocaleTimeString("ja-JP", {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
              });
              return (
                <motion.div
                  key={log.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  style={{
                    fontFamily: "var(--font-mono, monospace)",
                    fontSize: "0.85rem",
                    lineHeight: 1.8,
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "0 8px",
                    padding: "4px 0",
                    borderBottom: "1px solid rgba(255, 255, 255, 0.03)",
                  }}
                >
                  <span style={{ color: "var(--text-muted)", flexShrink: 0 }}>
                    [{time}]
                  </span>
                  <span style={{ flexShrink: 0 }}>🚩</span>
                  <span
                    style={{ color: "var(--text-primary)", fontWeight: 600 }}
                  >
                    {log.challengeName}
                  </span>
                  <span
                    style={{
                      color: "var(--accent-cyan)",
                      fontFamily: "var(--font-display)",
                    }}
                  >
                    (+{log.challengeValue}pts)
                  </span>
                  <span style={{ color: "var(--text-muted)" }}>—</span>
                  <span style={{ color: "var(--accent-purple)" }}>
                    {log.teamName}
                  </span>
                  <span style={{ color: "var(--text-secondary)" }}>
                    · {log.userName}
                  </span>
                  <span style={{ color: "var(--text-muted)" }}>
                    [{log.challengeCategory}]
                  </span>
                </motion.div>
              );
            })
          )}
        </div>
      </div>
    </motion.div>
  );
}
