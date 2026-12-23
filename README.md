# Fynlo — purchase approvals for multi-location businesses

A 24-hour MVP for the Volopay Product & Tech assignment. Claude performs bill reading/extraction; Fynlo stores, checks and routes purchase requests. There are no AI API keys or AI calls in this application.

## Included
- Responsive head-office dashboard with pending/approved/returned bill views.
- Bill submission form for local testing.
- Approval and return-with-comment actions.
- Duplicate check on vendor + invoice number + outlet.
- MCP stdio server exposing `submit_bill`, `list_bills`, `get_bill`, `resubmit_bill`, `approve_bill`, and `return_bill`.
- JSON-file persistence for a quick demo. Replace with managed Postgres before production.

## Requirements
- Node.js 20+
- npm
- Claude Desktop (for the local MCP demo)

## Run locally (Windows PowerShell)
1. Extract the ZIP and open a terminal in the `fynlo` folder.
2. Install dependencies:
   ```powershell
   npm install
   ```
3. Start the app:
   ```powershell
   npm run dev
   ```
4. Open http://localhost:5173. The API runs on http://localhost:3001.

The first run seeds three sample bills in `server/data.json`.

## Connect Claude Desktop locally (Windows)
1. Find the absolute path to this folder. Example: `C:\Users\YOURNAME\Downloads\fynlo`.
2. Open Claude Desktop's config file. On Windows it is usually:
   `%APPDATA%\Claude\claude_desktop_config.json`
3. Add this under `mcpServers` (replace the path with your actual folder path):
   ```json
   {
     "mcpServers": {
       "fynlo": {
         "command": "node",
         "args": ["C:\\Users\\YOURNAME\\Downloads\\fynlo\\server\\mcp.js"]
       }
     }
   }
   ```
   If the file already has other servers, preserve them and add only the `fynlo` entry.
4. Restart Claude Desktop. Look for Fynlo tools in its MCP/Connectors area.
5. Try: “I have a bill from Metro Cash & Carry, invoice MCC-88421, dated 2026-12-21, amount ₹8,500 for Velachery. Submit it to Fynlo.” The sample data already contains this invoice, so it should flag it as a possible duplicate. For a clean first submission, use a new invoice number such as `MCC-NEW-009`.

Claude Desktop reads the image and extracts the details. Fynlo receives the structured fields through MCP; Fynlo itself does not use OCR or AI.

## MCP tools
- `submit_bill`: create a pending bill; checks duplicate vendor + invoice number + outlet.
- `list_bills`: list all bills or filter by outlet/status.
- `get_bill`: retrieve a bill by Fynlo ID.
- `approve_bill`: approve a pending bill.
- `return_bill`: return a bill with a correction comment.
- `resubmit_bill`: resubmit corrected details after a return; still checks duplicates.

## Build for deployment
```bash
npm run build
npm start
```
The Express server serves the built frontend and API on `PORT` (default 3001). For a demo deployment, use a Node hosting provider such as Render. Set build command `npm install && npm run build`, start command `npm start`, and a persistent disk mounted at `/opt/render/project/src/server` so `server/data.json` survives restarts. Add a persistent disk before relying on this for a live demo.

## Important deployment/MCP distinction
The local stdio MCP server is for Claude Desktop on your computer. It is not automatically reachable from a hosted website. To connect Claude to a remotely deployed Fynlo instance, expose a Streamable HTTP MCP endpoint with authentication and use a Claude plan/client that supports remote MCP connectors. Do not expose the unauthenticated demo server publicly as-is. This starter intentionally ships the local stdio connection first so you can test end-to-end before deploying.

## MVP limitations
- Sample workspace and role are demo-only; no real authentication or multi-tenant isolation.
- JSON storage is for a prototype, not concurrent production use.
- Duplicate matching is a simple exact match on vendor, invoice number and outlet; it is not fraud detection.
- No real invoice image upload/OCR inside Fynlo; Claude handles image interpretation.
