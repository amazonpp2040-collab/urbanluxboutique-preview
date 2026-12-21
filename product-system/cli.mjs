#!/usr/bin/env node
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { importFile } from './importers.mjs';
import { archiveProductImages } from './images.mjs';
import { PublicYupooAdapter } from './yupoo-public.mjs';
import { normalizeProduct, findDuplicates } from './normalize.mjs';
import { toWooCommerceCsv } from './exporters.mjs';

const [command,...args]=process.argv.slice(2); const value=flag=>args[args.indexOf(flag)+1];
const save=async(path,data)=>{await mkdir(dirname(path),{recursive:true});await writeFile(path,typeof data==='string'?data:JSON.stringify(data,null,2)+'\n');};
if(command==='import'){const products=await importFile(value('--input'));await save(value('--output'),{products,duplicates:findDuplicates(products)});}
else if(command==='collect-yupoo'){
  const start=value('--url'), output=value('--output');if(!start||!output)throw new Error('collect-yupoo requires --url and --output');
  const adapter=new PublicYupooAdapter();const links=await adapter.collectCategory(start);const usedSkus=new Set();const products=[];
  for(const link of links)products.push(normalizeProduct(adapter.parseProduct(await adapter.get(link.url),link.url),{usedSkus}));
  await save(output,{source:start,products,duplicates:findDuplicates(products)});
} else if(command==='archive-images'){
  const data=JSON.parse(await readFile(value('--input'),'utf8'));const products=[];for(const product of data.products||data)products.push(await archiveProductImages(product,value('--images')));await save(value('--output'),{products,duplicates:findDuplicates(products)});
} else if(command==='export-woocommerce'){
  const data=JSON.parse(await readFile(value('--input'),'utf8'));await save(value('--output'),toWooCommerceCsv(data.products||data));
} else {
  console.log('Usage:\n  node product-system/cli.mjs import --input products.csv|json --output catalog.json\n  node product-system/cli.mjs collect-yupoo --url PUBLIC_CATEGORY_URL --output catalog.json\n  node product-system/cli.mjs archive-images --input catalog.json --images archive --output catalog-indexed.json\n  node product-system/cli.mjs export-woocommerce --input approved.json --output woocommerce-drafts.csv');
}
