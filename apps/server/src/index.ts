import { createHTTPHandler } from '@trpc/server/adapters/standalone';
import { applyWSSHandler } from '@trpc/server/adapters/ws';
import { appRouter } from './router';
import { startPolling } from './lib/ctfd-poller';
import { Env } from './lib/env';
import http from 'http';
import { WebSocketServer } from 'ws';
import 'dotenv/config';

console.log('[SERVER] Starting CTF Visualizer server...');

// HTTP サーバーの作成
const server = http.createServer();

// WebSocket サーバーのセットアップ (tRPC Subscription用)
const wss = new WebSocketServer({ server });
applyWSSHandler({
  wss,
  router: appRouter,
  createContext: () => ({}),
});

// HTTP リクエストハンドラー (tRPC Query/Mutation用)
const trpcHandler = createHTTPHandler({
  router: appRouter,
  createContext: () => ({}),
});

// リクエスト処理
server.on('request', (req, res) => {
  // CORS ヘッダー
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  console.log(`[SERVER] Received ${req.method} request for ${req.url}`);

  if (req.url?.startsWith('/trpc')) {
    // tRPCルーターが期待するパスにURLを書き換え
    req.url = req.url.slice(5);
    trpcHandler(req, res);
  } else if (req.url === '/api/debug/solve' && req.method === 'POST') {
    // デバッグ用: 強制的にSolveイベントを発火するエンドポイント
    let body = '';
    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', () => {
      try {
        const { ee, Events } = require('./lib/emitter');
        const data = JSON.parse(body);
        ee.emit(Events.NEW_SOLVE, data);
        console.log('[DEBUG] Emitted NEW_SOLVE event with data:', data);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, message: 'Solve event emitted' }));
      } catch (e) {
        console.error('[DEBUG] Error occurred while emitting NEW_SOLVE event:', e);
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: false, error: String(e) }));
      }
    });
  } else {
    res.writeHead(404);
    res.end('Not Found');
  }
});

// CTFd ポーリング開始
// startPolling();

// サーバー起動
server.listen(Env.PORT, () => {
  console.log(`[SERVER] HTTP + WebSocket server running at http://localhost:${Env.PORT}/`);
  console.log(`[SERVER] tRPC endpoint: http://localhost:${Env.PORT}/trpc`);
  console.log(`[SERVER] CTFd host: ${Env.CTFD_HOST}`);
});
