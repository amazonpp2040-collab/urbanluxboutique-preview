import {chromium} from 'playwright';
import {mkdir} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';

const widths=[1440,1280,900,768,700,430,390,320];
const pages=[
 'categories/shoes/index.html',
 'categories/bags/index.html',
 'categories/watches/index.html',
 'categories/clothing/index.html',
 ...['tops','outerwear','bottoms','sets'].map(x=>'categories/clothing/'+x+'/index.html'),
 'categories/sunglasses/index.html',
 ...['aviator','square','round','cat-eye'].map(x=>'categories/sunglasses/'+x+'/index.html'),
 'categories/belts/index.html',
 ...['leather','woven','statement','minimal'].map(x=>'categories/belts/'+x+'/index.html'),
 'categories/jewelry/index.html',
 ...['necklaces','bracelets','rings','earrings'].map(x=>'categories/jewelry/'+x+'/index.html'),
 'categories/accessories/index.html',
 ...['hats','scarves','wallets','small-goods'].map(x=>'categories/accessories/'+x+'/index.html')
];
await mkdir('visual-qa',{recursive:true});
const browser=await chromium.launch({headless:true});
const failures=[];
try {
 for(const width of widths){
  const page=await browser.newPage({viewport:{width,height:900},deviceScaleFactor:1});
  for(const relative of pages){
   const url=pathToFileURL(resolve(relative)).href;
   await page.goto(url,{waitUntil:'load'});
   await page.screenshot({path:'visual-qa/'+relative.replaceAll('/','-')+'-'+width+'.png',fullPage:true});
   const result=await page.evaluate(()=>({
    title:document.title,
    heading:document.querySelector('h1')?.textContent?.trim(),
    scrollWidth:document.documentElement.scrollWidth,
    viewportWidth:document.documentElement.clientWidth,
    waterfall:(()=>{const grid=document.querySelector('.shoe-brand-products.is-waterfall-preview');if(!grid)return null;const cards=[...grid.querySelectorAll('.waterfall-slot')];const style=getComputedStyle(grid);const rects=cards.map(c=>c.getBoundingClientRect());const gridRect=grid.getBoundingClientRect();const clipped=rects.some(r=>r.left<gridRect.left-1||r.right>gridRect.right+1);const cardOverflow=cards.some(c=>c.scrollWidth>c.clientWidth+2);return {count:cards.length,columns:style.columnCount,clipped,cardOverflow};})()
   }));
   if(!result.heading || result.scrollWidth>result.viewportWidth+2 || (result.waterfall && (result.waterfall.count!==8 || result.waterfall.clipped || result.waterfall.cardOverflow || Number(result.waterfall.columns)!==(width<=700?2:width<=900?3:4)))){
    failures.push({relative,width,...result});
   }
   console.log(JSON.stringify({relative,width,...result}));
  }
  await page.close();
 }
} finally {await browser.close();}
if(failures.length){console.error('Responsive QA failures:',JSON.stringify(failures,null,2));process.exitCode=1;}
