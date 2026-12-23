import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { read, submit, update, write } from './store.js';

export function createFynloMcpServer() {
  const server = new McpServer({ name: 'fynlo', version: '1.0.0' });

  server.registerTool('submit_bill', {
    title: 'Submit a purchase bill',
    description: 'Submit a bill to Fynlo for a specific outlet. Extract vendor, invoice number, date and amount from the user-provided bill, then call this tool. Checks for an existing matching invoice before creating a pending approval.',
    inputSchema: {
      outlet: z.string(), vendor: z.string(), invoiceNumber: z.string(),
      date: z.string().describe('YYYY-MM-DD'), amount: z.number().positive(),
      category: z.string().optional(), submittedBy: z.string().optional(), note: z.string().optional()
    }
  }, async args => ({ content: [{ type: 'text', text: JSON.stringify(submit(args), null, 2) }] }));

  server.registerTool('list_bills', {
    title: 'List purchase bills',
    description: 'List bills in Fynlo. Optionally filter by outlet and status.',
    inputSchema: { outlet: z.string().optional(), status: z.enum(['pending','approved','rejected']).optional() }
  }, async args => {
    let rows = read();
    if (args.outlet) rows = rows.filter(x => x.outlet.toLowerCase() === args.outlet.toLowerCase());
    if (args.status) rows = rows.filter(x => x.status === args.status);
    return { content: [{ type: 'text', text: JSON.stringify(rows, null, 2) }] };
  });

  server.registerTool('get_bill', {
    title: 'Get bill details', description: 'Get a purchase bill by its Fynlo ID.',
    inputSchema: { billId: z.string() }
  }, async ({ billId }) => {
    const bill = read().find(x => x.id === billId);
    return { content: [{ type: 'text', text: JSON.stringify(bill || { error: 'Bill not found' }, null, 2) }] };
  });

  server.registerTool('resubmit_bill', {
    title: 'Resubmit a corrected bill',
    description: 'Resubmit a bill after head office has returned it. Supply corrected invoice details. Duplicate checks still apply.',
    inputSchema: {
      billId: z.string(), outlet: z.string(), vendor: z.string(), invoiceNumber: z.string(),
      date: z.string(), amount: z.number().positive(), category: z.string().optional(), note: z.string().optional()
    }
  }, async args => {
    const old = read().find(x => x.id === args.billId);
    if (!old) return { content: [{ type: 'text', text: 'Bill not found' }], isError: true };
    const duplicate = read().find(x => x.id !== args.billId &&
      x.vendor.toLowerCase() === args.vendor.toLowerCase() &&
      x.invoiceNumber.toLowerCase() === args.invoiceNumber.toLowerCase() &&
      x.outlet.toLowerCase() === args.outlet.toLowerCase());
    if (duplicate) return { content: [{ type: 'text', text: JSON.stringify({ duplicate: true, matchedBill: duplicate }, null, 2) }] };
    const changed = {
      ...old, ...args, amount: Number(args.amount), status: 'pending',
      reviewComment: '', createdAt: new Date().toISOString()
    };
    write(read().map(x => x.id === args.billId ? changed : x));
    return { content: [{ type: 'text', text: JSON.stringify(changed, null, 2) }] };
  });

  server.registerTool('approve_bill', {
    title: 'Approve a bill', description: 'Approve a pending purchase bill in Fynlo.',
    inputSchema: { billId: z.string() }
  }, async ({ billId }) => ({ content: [{ type: 'text', text: JSON.stringify(update(billId, 'approved'), null, 2) }] }));

  server.registerTool('return_bill', {
    title: 'Return a bill for correction', description: 'Return a bill to its outlet manager with a clear comment explaining what must be fixed.',
    inputSchema: { billId: z.string(), comment: z.string().min(3) }
  }, async ({ billId, comment }) => ({ content: [{ type: 'text', text: JSON.stringify(update(billId, 'rejected', comment), null, 2) }] }));

  return server;
}
