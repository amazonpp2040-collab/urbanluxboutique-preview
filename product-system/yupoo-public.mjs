import { URL } from 'node:url';

const entities = value => value.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
const matches = (html, regex) => [...html.matchAll(regex)].map(match=>match.groups || match.slice(1));
const absolute = (href, base) => { try { return new URL(href,base).href; } catch { return ''; } };

export class PublicYupooAdapter {
  constructor({ fetchImpl=globalThis.fetch, maxPages=100 }={}) { this.fetch=fetchImpl; this.maxPages=maxPages; }
  async get(url) {
    const response=await this.fetch(url,{method:'GET',redirect:'follow',headers:{'user-agent':'UrbanLuxBoutiqueAuthorizedCatalog/1.0'}});
    if(response.status===401||response.status===403||response.status===429) throw new Error(`Public access unavailable (${response.status}); authentication, access controls and rate limits are not bypassed.`);
    if(!response.ok) throw new Error(`Could not read public page: HTTP ${response.status}`);
    return response.text();
  }
  parseCategories(html, baseUrl) {
    return matches(html,/<a\b[^>]*href=["'](?<href>[^"']*(?:categories|albums)[^"']*)["'][^>]*>(?<name>[\s\S]*?)<\/a>/gi)
      .map(({href,name})=>({name:entities(name),url:absolute(href,baseUrl)})).filter(item=>item.name&&item.url);
  }
  parseListing(html, baseUrl) {
    const products=matches(html,/<a\b[^>]*href=["'](?<href>[^"']*\/albums\/[^"']+)["'][^>]*>(?<name>[\s\S]*?)<\/a>/gi)
      .map(({href,name})=>({name:entities(name),url:absolute(href,baseUrl)})).filter(item=>item.url);
    const next=html.match(/<a\b[^>]*(?:rel=["']next["']|class=["'][^"']*next[^"']*["'])[^>]*href=["']([^"']+)["']/i)?.[1];
    return {products:[...new Map(products.map(p=>[p.url,p])).values()],next_url:next?absolute(next,baseUrl):''};
  }
  parseProduct(html, sourceUrl, collectedAt=new Date().toISOString()) {
    const title=entities(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]||html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]||'');
    const description=entities(html.match(/<(?:div|p)\b[^>]*(?:class|id)=["'][^"']*(?:description|album__desc|showalbumheader)[^"']*["'][^>]*>([\s\S]*?)<\/(?:div|p)>/i)?.[1]||'');
    const imageUrls=matches(html,/<img\b[^>]*(?:data-origin-src|data-src|src)=["'](?<src>https?:\/\/[^"']+)["'][^>]*>/gi).map(({src})=>entities(src));
    const meta=(label)=>description.match(new RegExp(`(?:${label})\\s*[:：]\\s*([^|;\\n]+)`,'i'))?.[1]?.trim()||'';
    return {source_url:sourceUrl,collected_at:collectedAt,product_name:title,brand:meta('brand|品牌'),description,
      sizes:(meta('size|尺码')).split(/[\s,/|]+/).filter(Boolean),colors:(meta('color|颜色')).split(/[,/|]+/).map(x=>x.trim()).filter(Boolean),
      images:[...new Set(imageUrls)].map((url,index)=>({original_url:url,local_path:'',role:index?'detail':'main',sort_order:index+1,sha256:'',status:'pending'})),
      image_rights_status:'Public Source',authenticity_status:'Pending Review',review_status:'Collected'};
  }
  async collectCategory(startUrl) {
    const queue=[startUrl], seen=new Set(), products=[];
    while(queue.length&&seen.size<this.maxPages){const url=queue.shift();if(seen.has(url))continue;seen.add(url);const parsed=this.parseListing(await this.get(url),url);products.push(...parsed.products);if(parsed.next_url&&!seen.has(parsed.next_url))queue.push(parsed.next_url);}
    return [...new Map(products.map(product=>[product.url,product])).values()];
  }
}
