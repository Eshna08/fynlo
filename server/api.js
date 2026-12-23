import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { read, submit, update } from './store.js';
import { createFynloMcpServer } from './mcp-server.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (_, r) => r.json({ ok: true, product: 'Fynlo' }));
app.get('/api/bills', (_, r) => r.json(read()));
app.post('/api/bills', (q, r) => {
  try {
    const out = submit(q.body);
    r.status(out.duplicate ? 409 : 201).json(out);
  } catch (e) { r.status(400).json({ error: e.message }); }
});
app.patch('/api/bills/:id', (q, r) => {
  try { r.json(update(q.params.id, q.body.status, q.body.comment || '')); }
  catch (e) { r.status(404).json({ error: e.message }); }
});

// Stateless Streamable HTTP MCP endpoint. A fresh server/transport is created per request.
app.post('/mcp', async (req, res) => {
  const mcpServer = createFynloMcpServer();
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true
  });
  try {
    await mcpServer.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch (error) {
    console.error('Fynlo MCP request failed:', error);
    if (!res.headersSent) res.status(500).json({ error: 'MCP request failed' });
  } finally {
    try { await mcpServer.close(); } catch {}
  }
});
app.get('/mcp', (_, res) => res.status(405).send('MCP uses POST requests.'));
app.delete('/mcp', (_, res) => res.status(405).send('Stateless MCP does not use DELETE.'));

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dist = path.resolve(__dirname, '../dist');
app.use(express.static(dist));
app.use((q, r) => r.sendFile(path.join(dist, 'index.html')));
const port = process.env.PORT || 3001;
app.listen(port, '0.0.0.0', () => console.log(`Fynlo API running on ${port}`));
