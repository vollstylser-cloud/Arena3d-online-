const express = require('express');
const http = require('http');
const { ExpressPeerServer } = require('peer');
const path = require('path');
const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 3000;
const rooms = new Map();
app.use(express.json({ limit: '32kb' }));
app.use(express.static(path.join(__dirname, 'public')));
const peerServer = ExpressPeerServer(server, {
  path: '/', proxied: true, allow_discovery: false,
  alive_timeout: 60000, expire_timeout: 5000
});
app.use('/peerjs', peerServer);
function cleanRooms() {
  const now = Date.now();
  for (const [code, room] of rooms) if (now - room.updatedAt > 35000) rooms.delete(code);
}
setInterval(cleanRooms, 10000).unref();
app.get('/api/rooms', (_req, res) => {
  cleanRooms();
  res.set('Cache-Control', 'no-store');
  res.json([...rooms.values()].map(({ code, type, players }) => ({ code, type, players })));
});
app.post('/api/rooms', (req, res) => {
  const { code, type, peerId, secret, players } = req.body || {};
  if (!/^\d{6}$/.test(String(code || '')) || !['public', 'private'].includes(type) || typeof peerId !== 'string' || typeof secret !== 'string') return res.status(400).json({ error: 'Invalid room data' });
  const existing = rooms.get(code);
  if (existing && existing.secret !== secret) return res.status(409).json({ error: 'Room code already in use' });
  const room = { code, type, peerId, secret, players: Math.max(1, Math.min(8, Number(players) || 1)), updatedAt: Date.now() };
  rooms.set(code, room);
  res.json({ ok: true });
});
app.post('/api/rooms/:code/heartbeat', (req, res) => {
  const room = rooms.get(req.params.code);
  if (!room || !req.body || req.body.secret !== room.secret) return res.status(404).json({ error: 'Room not found' });
  room.players = Math.max(1, Math.min(8, Number(req.body.players) || 1));
  room.updatedAt = Date.now();
  res.json({ ok: true });
});
app.post('/api/rooms/:code/close', (req, res) => {
  const room = rooms.get(req.params.code);
  if (room && req.body && req.body.secret === room.secret) rooms.delete(req.params.code);
  res.json({ ok: true });
});
app.delete('/api/rooms/:code', (req, res) => {
  const room = rooms.get(req.params.code);
  if (room && req.body && req.body.secret === room.secret) rooms.delete(req.params.code);
  res.json({ ok: true });
});
app.get('/health', (_req, res) => res.json({ ok: true, rooms: rooms.size }));
server.listen(PORT, '0.0.0.0', () => console.log(`Arena 3D server listening on ${PORT}`));
