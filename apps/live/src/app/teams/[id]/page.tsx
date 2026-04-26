"use client";

import { use, useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Sidebar } from "@/components/Sidebar";
import { TeamDetailView } from "@/components/TeamDetailView";
import { SolvePopup } from "@/components/SolvePopup";
import type {
  TeamInfo,
  ChallengeInfo,
  TeamDetail,
  SolveNotification,
} from "@ctf-visualizer/shared";

export default function TeamDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const teamId = parseInt(id, 10);

  const [teams, setTeams] = useState<TeamInfo[]>([]);
  const [challenges, setChallenges] = useState<ChallengeInfo[]>([]);
  const [detail, setDetail] = useState<TeamDetail | null>(null);
  const [popup, setPopup] = useState<SolveNotification | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const prevSolveCount = useRef(0);

  const fetchData = useCallback(async () => {
    try {
      const { trpc } = await import("@/lib/trpc");
      const [teamsData, challengesData, detailData, solvesData] =
        await Promise.all([
          trpc.scoreboard.getTeams.query(),
          trpc.scoreboard.getChallenges.query(),
          trpc.scoreboard.getTeamDetail.query({ teamId }),
          trpc.scoreboard.getSolves.query(),
        ]);

      if (
        solvesData.length > prevSolveCount.current &&
        prevSolveCount.current > 0
      ) {
        const newSolves = solvesData.slice(prevSolveCount.current);
        for (const solve of newSolves) {
          const challenge = challengesData.find(
            (c) => c.id === solve.challengeId,
          );
          const team = teamsData.find((t) => t.id === solve.teamId);
          if (challenge && team) {
            setPopup({
              challengeName: challenge.name,
              challengeCategory: challenge.category,
              challengeValue: challenge.value,
              teamId: team.id,
              teamName: team.name,
              userName: solve.userName,
            });
            break;
          }
        }
      }
      prevSolveCount.current = solvesData.length;

      setTeams(teamsData);
      setChallenges(challengesData);
      setDetail(detailData);
    } catch (err) {
      console.error("Failed to fetch team detail:", err);
    }
  }, [teamId]);

  useEffect(() => {
    fetchData();
    intervalRef.current = setInterval(fetchData, 10000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [fetchData]);

  if (!detail) {
    return (
      <div className="loading-container">
        <div className="loading-spinner" />
      </div>
    );
  }

  const teamIndex = teams.findIndex((t) => t.id === teamId);

  return (
    <div className="live-layout">
      <Sidebar teams={teams} />
      <div className="live-main">
        <div className="view-area">
          <AnimatePresence mode="wait">
            <TeamDetailView
              key={teamId}
              detail={detail}
              teamIndex={teamIndex >= 0 ? teamIndex : 0}
              challenges={challenges}
            />
          </AnimatePresence>
        </div>
      </div>
      <SolvePopup notification={popup} onClose={() => setPopup(null)} />
    </div>
  );
}
