'use client';

import { useEffect, useState } from 'react';

function formatDuration(ms: number): string {
  if (ms <= 0) return '00:00:00';
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
}

function formatDateShort(d: Date): string {
  return d.toLocaleString('ja-JP', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function ContestTimer() {
  const startStr = process.env.NEXT_PUBLIC_CONTEST_START;
  const endStr = process.env.NEXT_PUBLIC_CONTEST_END;

  const startTime = startStr ? new Date(startStr).getTime() : null;
  const endTime = endStr ? new Date(endStr).getTime() : null;

  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  // 環境変数未設定時は非表示
  if (!startTime || !endTime) return null;
  // SSR中は非表示（ハイドレーション不一致を防ぐ）
  if (now === null) return null;

  let status: 'before' | 'during' | 'after';
  let countdown = '';
  let statusLabel = '';
  let statusColor = 'var(--text-muted)';

  if (now < startTime) {
    status = 'before';
    countdown = formatDuration(startTime - now);
    statusLabel = 'Starts in';
    statusColor = 'var(--accent-purple)';
  } else if (now < endTime) {
    status = 'during';
    countdown = formatDuration(endTime - now);
    statusLabel = 'Remaining';
    statusColor = 'var(--accent-cyan)';
  } else {
    status = 'after';
    countdown = '00:00:00';
    statusLabel = 'Contest Ended';
    statusColor = 'var(--text-muted)';
  }

  const progressPct =
    status === 'during'
      ? Math.min(100, ((now - startTime) / (endTime - startTime)) * 100)
      : status === 'after'
      ? 100
      : 0;

  return (
    <div style={{
      position: 'fixed',
      bottom: '24px',
      right: '24px',
      zIndex: 100,
      background: 'rgba(19, 4, 20, 0.85)',
      border: '1px solid var(--border-light)',
      borderRadius: 'var(--radius-md)',
      padding: '12px 16px',
      backdropFilter: 'blur(16px)',
      boxShadow: 'var(--shadow-card)',
      minWidth: '200px',
      display: 'flex',
      flexDirection: 'column',
      gap: '6px',
    }}>
      {/* コンテスト期間 */}
      <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', letterSpacing: '0.5px' }}>
        {formatDateShort(new Date(startTime))} – {formatDateShort(new Date(endTime))}
      </div>

      {/* ステータス + カウントダウン */}
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
        <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>
          {statusLabel}
        </span>
        {status !== 'after' && (
          <span style={{
            fontFamily: 'var(--font-mono, monospace)',
            fontSize: '1.1rem',
            fontWeight: 700,
            color: statusColor,
            letterSpacing: '2px',
          }}>
            {countdown}
          </span>
        )}
      </div>

      {/* プログレスバー */}
      <div style={{
        height: '3px',
        background: 'var(--border-subtle)',
        borderRadius: '2px',
        overflow: 'hidden',
      }}>
        <div style={{
          height: '100%',
          width: `${progressPct}%`,
          background: status === 'during'
            ? 'linear-gradient(90deg, var(--accent-purple), var(--accent-cyan))'
            : 'var(--text-muted)',
          transition: 'width 1s linear',
          borderRadius: '2px',
        }} />
      </div>
    </div>
  );
}
