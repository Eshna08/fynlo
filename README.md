# Fynlo
### Purchase approvals for multi-location businesses

Fynlo is a lightweight bill-to-approval workflow for businesses that operate across multiple outlets—such as restaurant groups, retail chains, hotel operators and coworking spaces.

Outlet teams submit purchase bills. Head office reviews them, approves them or returns them for correction. Fynlo checks for duplicate invoices before a new bill is created.

**Live app:** https://fynlo-so46.onrender.com  
**Remote MCP endpoint:** https://fynlo-so46.onrender.com/mcp  
**Repository:** https://github.com/Eshna08/fynlo

> Built as a working MVP for the Volopay Product & Tech assignment: “Build a business that runs on Claude, with no AI inside it.”

---

## The idea

In a multi-location business, purchase bills can arrive from several outlets and need a consistent review process. Fynlo brings that workflow into one place:

1. An outlet manager submits a bill.
2. Claude can read the user-provided invoice and extract its key details.
3. Fynlo checks whether the same vendor, invoice number and outlet already exist.
4. A new bill enters the pending queue.
5. Head office approves it or returns it with a correction comment.
6. The outlet can resubmit corrected details.

Fynlo owns the workflow, records, duplicate rules and status changes. Claude is the conversational interface that can interpret a bill and call Fynlo's tools.

## Why “no AI inside it”?

There are no AI models, AI API calls or AI API keys inside the Fynlo application. The app is a conventional web application with deterministic business logic.

Claude operates outside the app and connects through the Model Context Protocol (MCP). It can extract information from a bill supplied in a Claude conversation and pass structured fields to Fynlo. Fynlo then validates and processes those fields using ordinary application code.

**Architecture at a glance**

```text
User / Outlet Manager
        |
        | bill details or invoice image
        v
      Claude
        |
        | MCP tool call (structured fields)
        v
   Fynlo MCP Server
        |
        v
 Fynlo business logic
  |       |        |
  |       |        +--> Duplicate check
  |       +-----------> Approval / return workflow
  +-------------------> Bill records
        |
        v
 Fynlo dashboard
```

## Product capabilities

- **Bill submission:** Capture outlet, vendor, invoice number, date, amount, category and submitter.
- **Central review queue:** View bills and their approval status from the dashboard.
- **Approve or return:** Approve a bill or return it with a comment explaining what needs correction.
- **Resubmission:** Submit corrected details after a bill has been returned.
- **Duplicate detection:** Check vendor + invoice number + outlet before creating a bill.
- **Claude integration:** Use natural language to list, retrieve, submit, approve, return and resubmit bills through MCP.

### Duplicate matching rule

A bill is treated as a duplicate when all three fields match an existing record (case-insensitive):

- Vendor
- Invoice number
- Outlet

This is a straightforward duplicate-prevention rule, not a fraud-detection system.

## Claude + MCP tools

Fynlo exposes six tools:

| Tool | Purpose |
|---|---|
| `submit_bill` | Submit a bill and check for a duplicate before creating it. |
| `list_bills` | List bills, optionally filtered by outlet or status. |
| `get_bill` | Retrieve a bill using its Fynlo ID. |
| `approve_bill` | Approve a bill. |
| `return_bill` | Return a bill with a correction comment. |
| `resubmit_bill` | Resubmit corrected bill details after a return, with duplicate checking. |

### Connect to the hosted Fynlo MCP server

Use a Claude client that supports custom remote MCP connectors:

1. Open Claude **Settings → Connectors**.
2. Add a custom connector.
3. Name it **Fynlo-mcp**.
4. Set the server URL to:

   `https://fynlo-so46.onrender.com/mcp`

5. Complete the connection. The current demo endpoint does not require a sign-in flow.
6. Open a Claude chat, enable the connector and try:

   > Use Fynlo-mcp to list all purchase bills and show each bill's ID, outlet, vendor, amount and status.

Other useful prompts:

- “Submit this invoice to Fynlo for the Velachery outlet.”
- “Check whether this invoice already exists before submitting it.”
- “Show pending bills for the Adyar outlet.”
- “Return bill FYN-1048 and ask the outlet to attach the itemised bill.”
- “Approve bill FYN-1048.”

**MCP endpoint:** `https://fynlo-so46.onrender.com/mcp`

### Run the local Claude Desktop MCP server

The repository also includes a local stdio MCP entry point.

1. Install dependencies and locate the project folder.
2. Open Claude Desktop's config file. On Windows, it is usually:

   `%APPDATA%\\Claude\\claude_desktop_config.json`

3. Add the following entry, replacing the example path with the actual absolute path to `server/mcp.js`:

   ```json
   {
     "mcpServers": {
       "fynlo": {
         "command": "node",
         "args": [
           "C:\\\\Users\\\\YOURNAME\\\\Downloads\\\\fynlo\\\\server\\\\mcp.js"
         ]
       }
     }
   }
   ```

4. Preserve any other MCP server entries already in the config.
5. Restart Claude Desktop and enable the Fynlo tools.

The local stdio connection uses the local machine's data file. The hosted remote connector uses the deployed service's data file; they are separate environments.

## Run locally

### Requirements

- Node.js 20 or later
- npm

### Start the app

```bash
npm install
npm run dev
```

Open the Vite frontend at:

`http://localhost:5173`

The Express API runs at:

`http://localhost:3001`

### Production build

```bash
npm run build
npm start
```

The Express server serves the built frontend and API. It listens on the `PORT` environment variable, defaulting to `3001`.

## Deployment

Fynlo is deployed as a Node web service on Render.

- **Build command:** `npm install && npm run build`
- **Start command:** `npm start`
- **Hosted app:** `https://fynlo-so46.onrender.com`
- **Hosted MCP endpoint:** `https://fynlo-so46.onrender.com/mcp`

The service exposes the dashboard, REST API and Streamable HTTP MCP endpoint from the same deployment.

### Data persistence note

The MVP uses a JSON file for storage. Render's free web-service instances do not support persistent disks, so data written to the instance filesystem is not guaranteed to survive restarts, redeployments or instance replacement. Treat the hosted free deployment as a demonstration environment. For reliable long-term data storage, connect a managed database or use a hosting plan with persistent storage and configure the app's data path accordingly.

## Tech stack

- **Frontend:** React, Vite, Lucide React
- **Backend:** Node.js, Express
- **Integration:** Model Context Protocol (MCP) SDK
- **Validation:** Zod
- **Storage:** JSON file for the MVP
- **Hosting:** Render
- **Source control:** GitHub

## Project structure

```text
fynlo/
├── client/              # React frontend
├── server/
│   ├── api.js           # Express API and remote MCP endpoint
│   ├── mcp-server.js    # Shared MCP tool definitions
│   ├── mcp.js           # Local stdio MCP entry point
│   ├── store.js         # Bill storage and business rules
│   └── data.json        # Local/demo data file (created at runtime)
├── index.html
├── package.json
└── vite.config.js
```

## Current MVP scope and limitations

- This is a demonstration MVP, not a production-ready financial control system.
- The current demo does not include user authentication, role-based access control or multi-tenant isolation.
- The hosted MCP endpoint is currently unauthenticated. Do not send confidential, personal or real financial documents to this demo.
- JSON-file storage is suitable for a small prototype, not concurrent production workloads.
- Duplicate detection uses an exact match on vendor, invoice number and outlet; it does not establish whether an invoice is fraudulent.
- Claude handles invoice interpretation in the Claude client. Fynlo does not perform OCR or run an AI model internally.
- The hosted free instance may spin down after inactivity and may lose file-based data on restart or redeployment.

## Demo checklist

A walkthrough can demonstrate:

1. Open the live Fynlo dashboard.
2. Submit a bill and confirm it appears in the pending queue.
3. Approve a bill or return it with a correction comment.
4. Use Claude with the remote Fynlo connector to list bills.
5. Ask Claude to submit an invoice that already exists and show the duplicate match.
6. Show that no second bill is created.

---

**Fynlo — from outlet bill to head-office decision, in one workflow.**
