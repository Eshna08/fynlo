import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url));
export const DB=process.env.FYNLO_DB || path.join(here,'data.json');
const seed=[
{id:'FYN-1048',outlet:'Velachery',vendor:'Metro Cash & Carry',invoiceNumber:'MCC-88421',date:'2026-12-21',amount:8500,category:'Groceries',status:'pending',submittedBy:'Arun Kumar',note:'Weekly kitchen supplies',createdAt:'2026-12-21T10:20:00.000Z'},
{id:'FYN-1047',outlet:'Adyar',vendor:'Sri Lakshmi Traders',invoiceNumber:'SLT-23091',date:'2026-12-20',amount:12400,category:'Packaging',status:'approved',submittedBy:'Priya S',note:'Takeaway packaging',createdAt:'2026-12-20T08:30:00.000Z'},
{id:'FYN-1046',outlet:'OMR',vendor:'FreshFarm Foods',invoiceNumber:'FFF-77812',date:'2026-12-20',amount:6200,category:'Produce',status:'rejected',submittedBy:'Karthik R',note:'Produce order',reviewComment:'Please attach the itemised bill.',createdAt:'2026-12-20T07:15:00.000Z'}
];
export function read(){if(!fs.existsSync(DB)) write(seed);try{return JSON.parse(fs.readFileSync(DB,'utf8'));}catch{return seed;}}
export function write(rows){fs.mkdirSync(path.dirname(DB),{recursive:true});fs.writeFileSync(DB,JSON.stringify(rows,null,2));return rows;}
export function duplicateOf(b,rows){return rows.find(x=>x.invoiceNumber?.toLowerCase()===b.invoiceNumber?.toLowerCase() && x.vendor?.toLowerCase()===b.vendor?.toLowerCase() && x.outlet?.toLowerCase()===b.outlet?.toLowerCase());}
export function submit(b){const rows=read();const dup=duplicateOf(b,rows);if(dup) return {duplicate:true,matchedBill:dup};const bill={id:`FYN-${1050+rows.length}`,outlet:b.outlet,vendor:b.vendor,invoiceNumber:b.invoiceNumber,date:b.date,amount:Number(b.amount),category:b.category||'General',status:'pending',submittedBy:b.submittedBy||'Outlet Manager',note:b.note||'',createdAt:new Date().toISOString()};rows.unshift(bill);write(rows);return {duplicate:false,bill};}
export function update(id,status,comment=''){const rows=read();const i=rows.findIndex(x=>x.id===id);if(i<0) throw new Error('Bill not found');rows[i]={...rows[i],status,reviewComment:comment,reviewedAt:new Date().toISOString()};write(rows);return rows[i];}
