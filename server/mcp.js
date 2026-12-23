import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createFynloMcpServer } from './mcp-server.js';

const server = createFynloMcpServer();
await server.connect(new StdioServerTransport());
