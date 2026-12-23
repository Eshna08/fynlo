<div align="center">

# 🧾 Fynlo

### From outlet bill to head-office decision, in one conversation.

Purchase approvals for multi-location businesses, run from Claude.

[![Live App](https://img.shields.io/badge/Live_App-Open-6556d9?style=for-the-badge)](https://fynlo-so46.onrender.com)
[![MCP Endpoint](https://img.shields.io/badge/MCP-Connect-111827?style=for-the-badge)](#-try-it-in-2-minutes)

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![Node](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js&logoColor=white)
![MCP](https://img.shields.io/badge/MCP-Streamable_HTTP-111827)
![No AI inside](https://img.shields.io/badge/AI_inside-none-success)

*Built for the Volopay Product & Tech assignment: "Build a business that runs on Claude, with no AI inside it."*

</div>

![Fynlo dashboard](docs/dashboard.png)

---

## 💡 The problem

Businesses with many outlets need head office to see and approve what each location buys. When bills travel through chats and calls, it is easy to lose track of what is pending, why a bill was sent back, or whether it was already submitted.

## ✅ The solution

| Who | Does what |
|---|---|
| 🏪 **Outlet manager** | Shares a bill with Claude and says which outlet it is for |
| 🤖 **Claude** | Reads the details and calls Fynlo |
| ⚙️ **Fynlo** | Validates, checks for duplicates and queues the bill |
| 🏢 **Head office** | Approves it, or returns it with a note |

**Why not just Claude?** A chat ends. Fynlo keeps one shared queue, so one person can submit and another can decide later.

## 🔄 How it works

```mermaid
flowchart LR
    A[📄 Bill] --> B[Claude]
    B -->|MCP tool call| C{Duplicate?}
    C -->|Yes| D[⛔ Not created]
    C -->|No| E[🕒 Pending]
    E --> F{Head office}
    F -->|Approve| G[✅ Approved]
    F -->|Return with note| H[↩️ Returned]
    H -->|Fix and resubmit| C
```

> Returned bills appear under the **Rejected** tab in the dashboard.

## ✨ Features

- **Submit from Claude** or from the dashboard's **New bill** form
- **Approval queue** with search and status tabs
- **Approve or return** with a correction note
- **Resubmit** a corrected bill through Claude
- **Duplicate blocking** on vendor + invoice number + outlet (case-insensitive)
- **Live refresh:** the dashboard updates every 5 seconds

![Reviewing a bill](docs/review.png)

## 🧠 No AI inside

Fynlo has **no AI model, AI API call or AI API key**. Claude, running on the user's own account, reads the bill. Fynlo only validates, stores and displays it using ordinary code.

```text
Claude (user's account)  ──MCP──▶  Fynlo server  ──▶  Records  ◀──  Dashboard
   understands the bill            applies rules                   human decides
```

## 🚀 Try it in 2 minutes

> ⏳ The app runs on a free server. The first load after a quiet spell can take about a minute.

1. In Claude, open **Settings → Connectors → Add custom connector**.
2. Name it `Fynlo` and paste:
   ```text
   https://fynlo-so46.onrender.com/mcp
   ```
3. Enable it in a chat and try these in order:

| # | Say to Claude | What happens |
|---|---|---|
| 1 | *Submit a bill to Fynlo: Velachery outlet, Fresh Dairy Co, invoice FD-2041, 23 Dec 2026, ₹4,200* | A pending bill is created |
| 2 | *Submit that same bill again* | Blocked as a duplicate |
| 3 | *Return it with the note "Attach the itemised bill"* | It is marked returned |
| 4 | *Resubmit it with the note "Itemised bill checked"* | It is pending again |
| 5 | *Approve it* | It is approved |

If FD-2041 already exists, use a new invoice number. Watch the changes on the **[dashboard](https://fynlo-so46.onrender.com)**. No login is needed.

## 🧰 MCP tools

| Tool | What it does |
|---|---|
| `submit_bill` | Submits a bill after a duplicate check |
| `list_bills` | Lists bills, filtered by outlet or status |
| `get_bill` | Fetches one bill by its Fynlo ID |
| `approve_bill` | Approves a bill |
| `return_bill` | Returns a bill with a comment |
| `resubmit_bill` | Sends corrected details back for review |

## 🛠️ Tech stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, Lucide |
| Backend | Node.js, Express |
| MCP | Model Context Protocol SDK (Streamable HTTP and stdio) |
| Validation | Zod (MCP tool inputs) |
| Storage | JSON file |
| Hosting | Render |

## 💻 Run locally

Requires Node.js 20+.

```bash
git clone https://github.com/Eshna08/fynlo.git
cd fynlo
npm install
npm run dev
```

Open **http://localhost:5173** (API on port 3001). For production: `npm run build && npm start`.

<details>
<summary><b>Connect Claude Desktop to a local copy</b></summary>

Add this to `claude_desktop_config.json`, using your own path, then restart Claude Desktop:

```json
{
  "mcpServers": {
    "fynlo": {
      "command": "node",
      "args": ["C:\\path\\to\\fynlo\\server\\mcp.js"]
    }
  }
}
```

The local server keeps its own data, separate from the live app.
</details>

## 📁 Project structure

```text
fynlo/
├── client/src/          React dashboard
├── server/
│   ├── api.js           REST API and remote MCP endpoint
│   ├── mcp-server.js    MCP tool definitions
│   ├── mcp.js           Local stdio entry point
│   └── store.js         Storage and business rules
├── docs/                Screenshots
└── vite.config.js
```

## ⚠️ MVP limits

- No login or roles, and the MCP endpoint is open. **Use sample data only.**
- Data is stored in a JSON file and may reset when the free server restarts.
- Bill details cannot be edited in the dashboard yet; corrections go through Claude.
- Dashboard names, the header date and some sidebar items are demo placeholders.

## 🗺️ Next steps

Login and roles · a managed database · editing in the dashboard · outlet budgets

---

<div align="center">

**Fynlo** · Built by [Eshna](https://github.com/Eshna08)

</div>
