"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { SolveNotification } from "@ctf-visualizer/shared";
import { getCategoryColor, getTeamColor } from "@/lib/colors";
import { TeamIcon } from "./TeamIcon";

interface SolvePopupProps {
  notification: SolveNotification | null;
  onClose: (reason: "timeout" | "click") => void;
}

export function SolvePopup({ notification, onClose }: SolvePopupProps) {
  useEffect(() => {
    if (!notification) return;
    const id = setTimeout(() => onClose("timeout"), 6000);
    return () => clearTimeout(id);
  }, [notification, onClose]);

  return (
    <div
      className="popup-overlay"
      style={{ pointerEvents: notification ? "auto" : "none" }}
    >
      <AnimatePresence>
        {notification && (
          <motion.div
            key={`${notification.teamId}-${notification.challengeName}`}
            className="solve-popup"
            initial={{ scale: 0.5, opacity: 0, y: -20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: 20 }}
            transition={{ type: "spring", damping: 18, stiffness: 260 }}
            onClick={() => onClose("click")}
          >
            {/* 旗アニメーション */}
            <motion.div
              initial={{ rotate: -30, scale: 0 }}
              animate={{ rotate: [0, -10, 10, -5, 5, 0], scale: 1 }}
              transition={{ delay: 0.1, duration: 0.6 }}
              style={{ fontSize: "3.5rem", marginBottom: "12px" }}
            >
              🚩
            </motion.div>

            {/* チームアイコン */}
            <div style={{ display: "flex", justifyContent: "center", marginBottom: "16px" }}>
              <TeamIcon
                teamId={notification.teamId}
                teamName={notification.teamName}
                size={80}
                index={0} // ポップアップ時は特定の色ではなくアイコン優先
                style={{
                  boxShadow: `0 0 30px var(--accent-purple)66`,
                  border: "2px solid rgba(255,255,255,0.1)"
                }}
              />
            </div>

            {/* チーム名 */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "2rem",
                color: "var(--accent-purple)",
                marginBottom: "4px",
              }}
            >
              {notification.teamName}
            </motion.div>

            {/* 問題名 */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              style={{
                fontSize: "1.25rem",
                fontWeight: 600,
                color: "var(--text-primary)",
                marginBottom: "6px",
              }}
            >
              {notification.challengeName}
            </motion.div>

            {/* カテゴリ + ポイント */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              style={{
                display: "flex",
                gap: "12px",
                justifyContent: "center",
                alignItems: "center",
                marginBottom: "10px",
              }}
            >
              <span
                style={{
                  padding: "2px 10px",
                  borderRadius: "20px",
                  background:
                    getCategoryColor(notification.challengeCategory) + "33",
                  color: getCategoryColor(notification.challengeCategory),
                  fontSize: "0.82rem",
                  border: `1px solid ${getCategoryColor(notification.challengeCategory)}55`,
                }}
              >
                {notification.challengeCategory}
              </span>
              <span
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "1.5rem",
                  color: "var(--accent-cyan)",
                }}
              >
                +{notification.challengeValue} pts
              </span>
            </motion.div>

            {/* Solved by */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              style={{ fontSize: "0.88rem", color: "var(--text-secondary)" }}
            >
              Solved by{" "}
              <strong style={{ color: "var(--text-primary)" }}>
                {notification.userName}
              </strong>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              style={{
                marginTop: "16px",
                fontSize: "0.7rem",
                color: "var(--text-muted)",
              }}
            >
              Click to dismiss
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

