"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { AnimatePresence } from "framer-motion";
import { Sidebar } from "@/components/Sidebar";
import { TabBar, type TabId } from "@/components/TabBar";
import { ScoresView } from "@/components/ScoresView";
import { TimelineView } from "@/components/TimelineView";
import { SolveMatrixView } from "@/components/SolveMatrixView";
import { TeamsView } from "@/components/TeamsView";
import { TeamDetailView } from "@/components/TeamDetailView";
import { SolvePopup } from "@/components/SolvePopup";
import { HistoryView } from "@/components/HistoryView";
import type {
  TeamInfo,
  ChallengeInfo,
  SolveInfo,
  ScoreHistoryPoint,
  SolveNotification,
  TeamDetail,
} from "@ctf-visualizer/shared";

const TAB_ORDER: TabId[] = ["scores", "timeline", "matrix", "teams", "history"];
const AUTO_INTERVAL_MS =
  parseInt(process.env.NEXT_PUBLIC_AUTO_INTERVAL ?? "20") * 1000;
const DETAIL_DISPLAY_MS = 20000;

export default function LivePage() {
  const [teams, setTeams] = useState<TeamInfo[]>([]);
  const [challenges, setChallenges] = useState<ChallengeInfo[]>([]);
  const [solves, setSolves] = useState<SolveInfo[]>([]);
  const [scoreHistory, setScoreHistory] = useState<ScoreHistoryPoint[]>([]);
  const [loaded, setLoaded] = useState(false);

  const [activeTab, setActiveTab] = useState<TabId>("scores");
  const [autoMode, setAutoMode] = useState(false);
  const [popup, setPopup] = useState<SolveNotification | null>(null);
  const lastPopupRef = useRef<SolveNotification | null>(null);

  // チーム詳細モード (Auto Mode中のsolve通知時)
  const [detailTeam, setDetailTeam] = useState<{
    teamId: number;
    detail: TeamDetail;
  } | null>(null);

  const tabIndexRef = useRef(0);
  const autoTimerRef = useRef<NodeJS.Timeout | null>(null);
  const detailTimerRef = useRef<NodeJS.Timeout | null>(null);
  const pollTimerRef = useRef<NodeJS.Timeout | null>(null);
  const prevSolveCount = useRef(0);

  // データ取得
  const fetchData = useCallback(async () => {
    try {
      const { fetchAllData } = await import("@/lib/trpc");
      const data = await fetchAllData();

      setTeams(data.teams);
      setChallenges(data.challenges);
      setSolves(data.solves);
      setScoreHistory(data.scoreHistory);
      setLoaded(true);
    } catch (err) {
      console.error("Fetch error:", err);
      setLoaded(true);
    }
  }, []);

  // Auto Mode ループ
  const startAutoLoop = useCallback(() => {
    clearTimeout(autoTimerRef.current!);
    autoTimerRef.current = setTimeout(() => {
      tabIndexRef.current = (tabIndexRef.current + 1) % TAB_ORDER.length;
      setActiveTab(TAB_ORDER[tabIndexRef.current]);
      startAutoLoop();
    }, AUTO_INTERVAL_MS);
  }, []);

  const soundRef = useRef<HTMLAudioElement | null>(null);

  // autoModeの最新値を購読コールバックから参照するためのref
  const autoModeRef = useRef(autoMode);
  useEffect(() => {
    autoModeRef.current = autoMode;
  }, [autoMode]);

  // ポップアップが閉じた時の処理
  const handlePopupClose = useCallback(async (reason: "timeout" | "click") => {
    const finishedPopup = lastPopupRef.current;
    setPopup(null);
    lastPopupRef.current = null;

    if (autoModeRef.current && finishedPopup) {
      // 手動で閉じられた場合は詳細に遷移せず、ループを再開する
      if (reason === "click") {
        startAutoLoop();
        return;
      }

      try {
        const { trpc } = await import("@/lib/trpc");
        const detail = await trpc.scoreboard.getTeamDetail.query({
          teamId: finishedPopup.teamId,
        });
        setDetailTeam({ teamId: finishedPopup.teamId, detail });

        clearTimeout(detailTimerRef.current!);
        detailTimerRef.current = setTimeout(() => {
          setDetailTeam(null);
          startAutoLoop();
        }, DETAIL_DISPLAY_MS);
      } catch (err) {
        console.error("[Live] Failed to load team detail after popup:", err);
        startAutoLoop();
      }
    }
  }, [startAutoLoop]);

  // WebSocket subscription for new solves
  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;

    async function subscribe() {
      try {
        const { trpc } = await import("@/lib/trpc");
        if (!active) return;

        const sub = trpc.notification.onSolve.subscribe(undefined, {
          onData: async (notif: SolveNotification) => {
            console.log("[Live] Received solve notification:", notif);
            setPopup(notif);
            lastPopupRef.current = notif;

            // 通知音再生
            if (soundRef.current) {
              soundRef.current.currentTime = 0;
              soundRef.current.play().catch(() => {});
            }

            // Auto Mode中: 現在のループを停止 (ポップアップが閉じるのを待つ)
            if (autoModeRef.current) {
              clearTimeout(autoTimerRef.current!);
              clearTimeout(detailTimerRef.current!);
            }
          },
          onError: (err: unknown) => {
            console.error("[Live] Subscription error:", err);
          },
        });
        
        if (!active) {
          sub.unsubscribe();
        } else {
          unsubscribe = () => sub.unsubscribe();
        }
      } catch (err) {
        console.error("[Live] Failed to subscribe:", err);
      }
    }
    subscribe();
    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [startAutoLoop]);

  useEffect(() => {
    if (autoMode) {
      tabIndexRef.current = TAB_ORDER.indexOf(activeTab);
      startAutoLoop();
    } else {
      clearTimeout(autoTimerRef.current!);
      clearTimeout(detailTimerRef.current!);
      setDetailTeam(null);
    }
    return () => {
      clearTimeout(autoTimerRef.current!);
    };
  }, [autoMode, startAutoLoop, activeTab]);

  // ポーリング
  useEffect(() => {
    fetchData();
    pollTimerRef.current = setInterval(fetchData, 10000);
    return () => clearInterval(pollTimerRef.current!);
  }, [fetchData]);

  // チーム詳細をサイドバーからクリック
  const handleTeamClick = useCallback(
    async (teamId: number) => {
      try {
        const { trpc } = await import("@/lib/trpc");
        const detail = await trpc.scoreboard.getTeamDetail.query({ teamId });
        setDetailTeam({ teamId, detail });
        if (autoMode) {
          clearTimeout(autoTimerRef.current!);
          detailTimerRef.current = setTimeout(() => {
            setDetailTeam(null);
            startAutoLoop();
          }, DETAIL_DISPLAY_MS);
        }
      } catch (err) {
        console.error("Failed to load team detail:", err);
      }
    },
    [autoMode, startAutoLoop],
  );

  const handleBack = useCallback(() => {
    setDetailTeam(null);
    clearTimeout(detailTimerRef.current!);
    if (autoMode) startAutoLoop();
  }, [autoMode, startAutoLoop]);

  if (!loaded) {
    return (
      <div className="loading-container">
        <div className="loading-spinner" />
        <div
          style={{
            color: "var(--text-muted)",
            fontSize: "0.9rem",
            marginTop: "12px",
          }}
        >
          Connecting to server...
        </div>
      </div>
    );
  }

  const teamIndex = detailTeam
    ? teams.findIndex((t) => t.id === detailTeam.teamId)
    : -1;

  return (
    <div className="live-layout">
      <Sidebar teams={teams} onTeamClick={handleTeamClick} />

      <div className="live-main">
        <TabBar
          activeTab={activeTab}
          autoMode={autoMode}
          onTabChange={(tab) => {
            setActiveTab(tab);
            tabIndexRef.current = TAB_ORDER.indexOf(tab);
            if (autoMode) {
              clearTimeout(autoTimerRef.current!);
              startAutoLoop();
            }
          }}
          onAutoToggle={setAutoMode}
        />

        <div className="view-area">
          <AnimatePresence mode="wait">
            {detailTeam ? (
              <TeamDetailView
                key={`detail-${detailTeam.teamId}`}
                detail={detailTeam.detail}
                teamIndex={teamIndex >= 0 ? teamIndex : 0}
                challenges={challenges}
                onBack={handleBack}
              />
            ) : (
              <>
                {activeTab === "scores" && (
                  <ScoresView key="scores" teams={teams} />
                )}
                {activeTab === "timeline" && (
                  <TimelineView
                    key="timeline"
                    teams={teams}
                    scoreHistory={scoreHistory}
                  />
                )}
                {activeTab === "matrix" && (
                  <SolveMatrixView
                    key="matrix"
                    teams={teams}
                    challenges={challenges}
                    solves={solves}
                  />
                )}
                {activeTab === "teams" && (
                  <TeamsView
                    key="teams"
                    teams={teams}
                    onTeamClick={handleTeamClick}
                  />
                )}
                {activeTab === "history" && (
                  <HistoryView
                    key="history"
                    teams={teams}
                    challenges={challenges}
                    solves={solves}
                  />
                )}
              </>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Solve ポップアップ */}
      <SolvePopup notification={popup} onClose={handlePopupClose} />

      {/* 通知音 */}
      <audio ref={soundRef} src="/sounds/notify.mp3" preload="auto" />
    </div>
  );
}
