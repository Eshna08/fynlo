# Fynlo
**Purchase approvals for multi-location businesses**

Fynlo turns outlet purchase bills into a trackable head-office approval workflow. Teams submit bills, reviewers approve or return them, and duplicate invoices are flagged before a second record is created.

<p align="left">
  <a href="https://fynlo-so46.onrender.com"><strong>Live app ↗</strong></a>
  &nbsp;·&nbsp;
  <a href="https://fynlo-so46.onrender.com/mcp"><strong>Remote MCP endpoint ↗</strong></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/Eshna08/fynlo"><strong>Source code ↗</strong></a>
</p>

> Built for the Volopay Product & Tech assignment: **“Build a business that runs on Claude, with no AI inside it.”**

---

## How it works

1. **Submit** — An outlet manager submits purchase bill details.
2. **Check** — Fynlo checks the vendor, invoice number and outlet against existing records.
3. **Review** — A new bill enters the pending queue for head-office review.
4. **Decide** — The reviewer approves the bill or returns it with a correction note.
5. **Resubmit** — The outlet can submit corrected details for another review.

## The Claude + MCP approach

Fynlo contains **no AI model, AI API call or AI API key**. Its business rules and workflow are ordinary application code.

Claude acts as the conversational interface. It can interpret an invoice shared in a Claude conversation and pass the extracted fields to Fynlo using the Model Context Protocol (MCP). Fynlo validates the request, checks for duplicates and updates its records.

```text
Invoice / User request
        |
        v
      Claude
  (understands request)
        |
        | MCP tool call
        v
   Fynlo MCP server
        |
        v
 Fynlo application logic
   |       |        |
   |       |        +--> Duplicate check
   |       +-----------> Approval workflow
   +-------------------> Bill records
        |
        v
   Fynlo dashboard
```

## Core features

| Feature | What it does |
|---|---|
| Bill submission | Records outlet, vendor, invoice number, date, amount and category. |
| Approval queue | Gives head office a central view of submitted bills. |
| Approve / return | Approves a bill or returns it with a correction comment. |
| Resubmission | Allows corrected bill details to be submitted again. |
| Duplicate detection | Prevents a matching invoice from being created twice. |
| Claude integration | Lets Claude operate the workflow through MCP tools. |

**Duplicate rule:** Fynlo flags a bill when the **vendor + invoice number + outlet** match an existing record (case-insensitive). This is duplicate prevention, not fraud detection.

## MCP tools

Claude can use these six Fynlo tools:

| Tool | Action |
|---|---|
| `submit_bill` | Submit a bill; check for duplicates first. |
| `list_bills` | List bills, optionally filtered by outlet or status. |
| `get_bill` | Retrieve a bill by its Fynlo ID. |
| `approve_bill` | Approve a bill. |
| `return_bill` | Return a bill with a correction comment. |
| `resubmit_bill` | Resubmit corrected details after a return. |

## Connect Claude to the live Fynlo server

Use a Claude client that supports custom remote MCP connectors.

1. Open **Claude → Settings → Connectors**.
2. Add a **custom connector**.
3. Name it `Fynlo-mcp`.
4. Enter this server URL: **`https://fynlo-so46.onrender.com/mcp`**
5. Complete the connection, then enable Fynlo-mcp in a chat.
6. Try this prompt:

   > Use Fynlo-mcp to list all purchase bills. Show each bill's ID, outlet, vendor, invoice number, amount and status.

**More prompts to try**
- “Submit this invoice to Fynlo for the Velachery outlet.”
- “Check whether this invoice already exists before submitting it.”
- “Show pending bills for the Adyar outlet.”
- “Return bill FYN-1048 and ask the outlet to attach the itemised bill.”
- “Approve bill FYN-1048.”

## Run locally

**Requirements:** Node.js 20+ and npm.

```bash
# Install dependencies
npm install

# Start the frontend and API
npm run dev
```

Open **http://localhost:5173**. The API runs on **http://localhost:3001**.

To create and run the production build:

```bash
npm run build
npm start
```

The Express server serves the built frontend and API. It listens on the `PORT` environment variable (default: `3001`).

### Optional: connect Claude Desktop locally

The repository includes a local stdio MCP entry point at `server/mcp.js`.

1. Open Claude Desktop's configuration file. On Windows, the usual location is `%APPDATA%\\Claude\\claude_desktop_config.json`.
2. Add the following entry, replacing the example path with the full path to your own `server/mcp.js` file:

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

3. Save the file and restart Claude Desktop.

Keep any existing MCP server entries in the configuration. The local stdio server and hosted remote MCP server are separate connections and use separate data environments.

## Deployment

The live app is hosted on Render as one Node web service.

| Setting | Value |
|---|---|
| Build command | `npm install && npm run build` |
| Start command | `npm start` |
| App URL | [fynlo-so46.onrender.com](https://fynlo-so46.onrender.com) |
| MCP URL | [fynlo-so46.onrender.com/mcp](https://fynlo-so46.onrender.com/mcp) |

The same service serves the React dashboard, REST API and Streamable HTTP MCP endpoint.

## Tech stack

- **Frontend:** React, Vite, Lucide React
- **Backend:** Node.js, Express
- **MCP:** Model Context Protocol SDK (Streamable HTTP + stdio)
- **Validation:** Zod
- **MVP storage:** JSON file
- **Hosting:** Render

## Project structure

```text
fynlo/
├── client/              # React user interface
├── server/
│   ├── api.js           # REST API and remote MCP endpoint
│   ├── mcp-server.js    # Shared MCP tool definitions
│   ├── mcp.js           # Local stdio MCP entry point
│   ├── store.js         # Bill storage and business rules
│   └── data.json        # Runtime data file
├── index.html
├── package.json
└── vite.config.js
```

## Demo walkthrough

For a quick product demonstration:

1. Open the live dashboard and show the bill queue.
2. Submit a new bill and show it appear as pending.
3. Approve a bill or return it with a correction comment.
4. In Claude, ask Fynlo-mcp to list the live bills.
5. Ask Claude to submit an invoice that already exists.
6. Show the duplicate match and confirm that no second bill was created.

## MVP scope and important notes

- This is a working demonstration MVP, not a production financial system.
- There is no user authentication, role-based access control or multi-tenant isolation.
- The hosted MCP endpoint is currently unauthenticated. **Do not submit confidential, personal or real financial documents.**
- The app uses JSON-file storage. Render's free instances do not provide persistent disks, so demo data may be lost after a restart or redeployment.
- For production use, add authentication and connect a managed database with durable storage.
- Claude handles invoice interpretation outside Fynlo. Fynlo itself does not run OCR or an AI model.

---

**Fynlo — from outlet bill to head-office decision, in one workflow.**
