"use client";

import { motion } from "framer-motion";
import type {
  TeamInfo,
  ChallengeInfo,
  SolveInfo,
} from "@ctf-visualizer/shared";
import { getTeamColor, getCategoryColor } from "@/lib/colors";
import { TeamIcon } from "./TeamIcon";

interface SolveMatrixViewProps {
  teams: TeamInfo[];
  challenges: ChallengeInfo[];
  solves: SolveInfo[];
}

export function SolveMatrixView({
  teams,
  challenges,
  solves,
}: SolveMatrixViewProps) {
  // カテゴリグループ
  const categoryMap = new Map<string, ChallengeInfo[]>();
  for (const c of challenges) {
    if (!categoryMap.has(c.category)) categoryMap.set(c.category, []);
    categoryMap.get(c.category)!.push(c);
  }
  const groups = [...categoryMap.entries()]
    .sort(([a], [b]) => - a.localeCompare(b))
    .map(([category, chals]) => ({
      category,
      challenges: chals.sort((a, b) => a.value - b.value),
    }));

  const allChallenges = groups.flatMap((g) => g.challenges);
  const solveSet = new Set(solves.map((s) => `${s.teamId}-${s.challengeId}`));
  const sortedTeams = [...teams].sort((a, b) => b.score - a.score);

  return (
    <motion.div
      key="matrix"
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      style={{ height: "100%" }}
    >
      <div className="solve-matrix">
        <table>
          <thead>
            <tr>
              <th
                className="team-cell"
                rowSpan={3}
                style={{
                  verticalAlign: "top",
                  borderBottom: "1px solid var(--border-subtle)",
                  padding: "12px 10px",
                }}
              >
                <div
                  style={{
                    fontSize: "1.8rem",
                    fontFamily: "var(--font-display)",
                    lineHeight: 1.1,
                    marginBottom: "12px",
                    textAlign: "left",
                    background: "var(--gradient-accent)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  Solves
                </div>
                <div
                  style={{ 
                    fontSize: "0.62rem", 
                    color: "var(--text-muted)", 
                    textTransform: "uppercase", 
                    letterSpacing: "1px",
                    textAlign: "left"
                  }}
                >
                  Team
                </div>
              </th>
              {groups.map((g) => (
                <th
                  key={g.category}
                  colSpan={g.challenges.length}
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: "0.72rem",
                    color: getCategoryColor(g.category),
                    textTransform: "uppercase",
                    letterSpacing: "1px",
                    borderBottom: `2px solid ${getCategoryColor(g.category)}`,
                    padding: "6px 4px",
                    verticalAlign: "bottom",
                  }}
                >
                  {g.category}
                </th>
              ))}
            </tr>
            <tr>
              {allChallenges.map((c, i) => (
                <motion.th
                  key={c.id}
                  className="challenge-header"
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03, duration: 0.3 }}
                  title={`${c.name} (${c.category})`}
                >
                  {c.name}
                </motion.th>
              ))}
            </tr>
            <tr>
              {allChallenges.map((c) => (
                <th key={`pts-${c.id}`} style={{ padding: "4px 2px" }}>
                  <div
                    style={{ fontSize: "0.62rem", color: "var(--text-muted)" }}
                  >
                    {c.value}pt
                  </div>
                  <div
                    style={{ fontSize: "0.62rem", color: "var(--text-muted)" }}
                  >
                    {c.solves}✓
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sortedTeams.map((team) => (
              <tr key={team.id}>
                <td className="team-cell">
                  <div className="team-cell-content">
                    <TeamIcon
                      teamId={team.id}
                      teamName={team.name}
                      size={26}
                      index={teams.findIndex((t) => t.id === team.id)}
                      className="ranking-avatar"
                    />
                    <div>
                      <div style={{ fontSize: "0.78rem", fontWeight: 600 }}>
                        {team.name}
                      </div>
                      <div
                        style={{
                          fontSize: "0.68rem",
                          color: "var(--text-secondary)",
                          fontFamily: "var(--font-display)",
                        }}
                      >
                        {team.score} pts
                      </div>
                    </div>
                  </div>
                </td>
                {allChallenges.map((c) => {
                  const solved = solveSet.has(`${team.id}-${c.id}`);
                  return (
                    <td key={`${team.id}-${c.id}`} className="solve-cell">
                      <span
                        className={`solve-flag ${solved ? "solved" : "unsolved"}`}
                      >
                        {solved ? "🚩" : "·"}
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}

