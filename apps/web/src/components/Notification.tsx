'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import type { SolveNotification } from '@ctf-visualizer/shared';

interface NotificationItem {
  id: number;
  data: SolveNotification;
  hiding: boolean;
}

let nextId = 0;

export function Notification() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const soundRef = useRef<HTMLAudioElement | null>(null);

  // 通知を追加
  const addNotification = useCallback((data: SolveNotification) => {
    const id = nextId++;
    setNotifications((prev) => [...prev, { id, data, hiding: false }]);

    // 効果音再生
    if (soundRef.current) {
      soundRef.current.currentTime = 0;
      soundRef.current.play().catch(() => {
        // Autoplay policy — ユーザーインタラクション前は再生できない場合がある
      });
    }

    // 10秒後にフェードアウト
    setTimeout(() => {
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, hiding: true } : n))
      );
      // アニメーション完了後に削除
      setTimeout(() => {
        setNotifications((prev) => prev.filter((n) => n.id !== id));
      }, 300);
    }, 10000);
  }, []);

  // WebSocket subscription
  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;

    async function subscribe() {
      try {
        const { trpc } = await import('@/lib/trpc');
        if (!active) return;

        const sub = trpc.notification.onSolve.subscribe(undefined, {
          onData: (data: SolveNotification) => {
            addNotification(data);
          },
          onError: (err: unknown) => {
            console.error('[Notification] Subscription error:', err);
          },
        });

        if (!active) {
          sub.unsubscribe();
        } else {
          unsubscribe = () => sub.unsubscribe();
        }
      } catch (err) {
        console.error('[Notification] Failed to subscribe:', err);
      }
    }

    subscribe();
    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [addNotification]);

  return (
    <>
      {/* Audio element for notification sound */}
      <audio ref={soundRef} src="/sounds/notify.mp3" preload="auto" />

      <div className="notification-container">
        {notifications.map((n) => (
          <div
            key={n.id}
            className={`notification ${n.hiding ? 'hiding' : ''}`}
          >
            <div className="notification-header">
              <span className="notification-flag">🚩</span>
              <span className="notification-title">
                {n.data.teamName}
              </span>
            </div>
            <div className="notification-body">
              <strong>{n.data.userName}</strong> solved{' '}
              <strong>{n.data.challengeName}</strong>{' '}
              <span className="notification-points">
                +{n.data.challengeValue} pts
              </span>
              <br />
              <small style={{ color: 'var(--text-muted)' }}>
                [{n.data.challengeCategory}]
              </small>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
