import {chromium} from 'playwright';
import {mkdir} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';

const widths=[1440,1280,768,390];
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
    viewportWidth:document.documentElement.clientWidth
   }));
   if(!result.heading || result.scrollWidth>result.viewportWidth+2){
    failures.push({relative,width,...result});
   }
   console.log(JSON.stringify({relative,width,...result}));
  }
  await page.close();
 }
} finally {await browser.close();}
if(failures.length){console.error('Responsive QA failures:',JSON.stringify(failures,null,2));process.exitCode=1;}
