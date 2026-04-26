"use client";

import { useEffect, useState } from "react";

function fmt(ms: number) {
  if (ms <= 0) return "00:00:00";
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

export function ContestTimer() {
  const [times, setTimes] = useState<{ start: number; end: number } | null>(null);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    async function fetchTimes() {
      try {
        const { trpc } = await import("@/lib/trpc");
        const info = await trpc.contest.getInfo.query();
        setTimes({
          start: new Date(info.startTime).getTime(),
          end: new Date(info.endTime).getTime(),
        });
      } catch (err) {
        console.error("Failed to fetch contest times:", err);
      }
    }
    fetchTimes();
  }, []);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!times || now === null) return null;

  const { start: startTime, end: endTime } = times;
  const before = now < startTime;
  const during = now >= startTime && now < endTime;
  const countdown = before
    ? fmt(startTime - now)
    : during
      ? fmt(endTime - now)
      : null;
  
  const label = before ? "Starts" : during ? "Left" : "Ended";
  const color = before
    ? "var(--accent-purple)"
    : during
      ? "var(--accent-cyan)"
      : "var(--text-muted)";
  
  const pct = during
    ? Math.max(0, Math.min(100, ((endTime - now) / (endTime - startTime)) * 100))
    : now >= endTime
      ? 0
      : 100;

  const fmtDate = (ts: number) =>
    new Date(ts).toLocaleString("ja-JP", {
      month: "numeric",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <div className="contest-timer" style={{ padding: "8px 12px", marginBottom: "12px" }}>
      {/* 期間表示 (よりコンパクトに) */}
      <div style={{ 
        fontSize: "0.62rem", 
        color: "var(--text-muted)",
        marginBottom: "6px",
        display: "flex",
        justifyContent: "space-between",
        borderBottom: "1px solid rgba(255,255,255,0.05)",
        paddingBottom: "4px"
      }}>
        <span>{fmtDate(startTime)}</span>
        <span style={{ opacity: 0.5 }}>→</span>
        <span>{fmtDate(endTime)}</span>
      </div>

      {/* カウントダウン (横並びでコンパクトに) */}
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "8px", margin: "2px 0" }}>
        <span
          style={{
            fontSize: "0.6rem",
            color: "var(--text-secondary)",
            textTransform: "uppercase",
            letterSpacing: "1px",
            fontWeight: 600
          }}
        >
          {label}
        </span>
        {countdown ? (
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "1.4rem", // 少し小さく
              fontWeight: 700,
              color,
              letterSpacing: "0.5px",
              lineHeight: 1,
              textShadow: `0 0 10px ${color}33`
            }}
          >
            {countdown}
          </span>
        ) : (
          <span style={{ fontSize: "1rem", fontWeight: 700, color: "var(--text-muted)" }}>ENDED</span>
        )}
      </div>

      {/* プログレスバー (右寄せで、右に向かって短くなる) */}
      <div
        style={{
          height: "3px",
          background: "rgba(255,255,255,0.05)",
          borderRadius: "1.5px",
          overflow: "hidden",
          marginTop: "6px",
          display: "flex",
          justifyContent: "flex-end"
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${pct}%`,
            borderRadius: "1.5px",
            background: during
              ? "linear-gradient(90deg, var(--accent-purple), var(--accent-cyan))"
              : "var(--text-muted)",
            transition: "width 1s linear",
            boxShadow: during ? "0 0 8px var(--accent-cyan)66" : "none"
          }}
        />
      </div>
    </div>
  );
}
