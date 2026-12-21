import { readFile, readdir } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { normalizeProduct } from './normalize.mjs';

function parseCsv(text) {
  const rows=[]; let row=[], cell='', quoted=false;
  for(let i=0;i<text.length;i++){const c=text[i], n=text[i+1]; if(c==='"'&&quoted&&n==='"'){cell+='"';i++;}else if(c==='"')quoted=!quoted;else if(c===','&&!quoted){row.push(cell);cell='';}else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&n==='\n')i++;row.push(cell);if(row.some(Boolean))rows.push(row);row=[];cell='';}else cell+=c;}
  if(cell||row.length){row.push(cell);rows.push(row);} const [headers,...data]=rows;
  return data.map(values=>Object.fromEntries(headers.map((h,i)=>[h.trim(),values[i]??''])));
}

export async function importFile(path) {
  const raw=await readFile(path,'utf8'); const ext=extname(path).toLowerCase();
  const rows=ext==='.json' ? JSON.parse(raw) : ext==='.csv' ? parseCsv(raw) : (()=>{throw new Error('Only .csv and .json imports are supported');})();
  const usedSkus=new Set(); return (Array.isArray(rows)?rows:rows.products).map(row=>normalizeProduct(row,{usedSkus}));
}

export async function indexLocalImages(path) {
  const allowed=new Set(['.jpg','.jpeg','.png','.webp','.gif','.avif']);
  return (await readdir(path,{withFileTypes:true})).filter(entry=>entry.isFile()&&allowed.has(extname(entry.name).toLowerCase())).map((entry,index)=>({original_url:'',local_path:join(path,entry.name),role:index?'detail':'main',sort_order:index+1,sha256:'',status:'pending'}));
}
