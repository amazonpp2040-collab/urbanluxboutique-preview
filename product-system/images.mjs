import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

const imageSignatures=[Buffer.from([0xff,0xd8,0xff]),Buffer.from([0x89,0x50,0x4e,0x47]),Buffer.from('GIF8'),Buffer.from('RIFF')];
export const isImageBuffer = buffer => buffer.length>12 && imageSignatures.some(signature=>buffer.subarray(0,signature.length).equals(signature));
export const sha256 = buffer => createHash('sha256').update(buffer).digest('hex');
const safe = value => String(value).replace(/[^a-zA-Z0-9._-]+/g,'-').replace(/^-|-$/g,'') || 'product';

export async function archiveProductImages(product, root, { fetchImpl=globalThis.fetch }={}) {
  const folder=join(root,safe(product.product_id)); await mkdir(folder,{recursive:true});
  const hashes=new Set(), indexed=[];
  for(const [index,image] of product.images.entries()){
    let buffer, extension='.jpg';
    try {
      if(image.local_path){buffer=await readFile(image.local_path);extension=extname(image.local_path)||extension;}
      else {const response=await fetchImpl(image.original_url,{method:'GET',redirect:'follow'});if(!response.ok)throw new Error(`HTTP ${response.status}`);buffer=Buffer.from(await response.arrayBuffer());extension=extname(new URL(response.url||image.original_url).pathname)||extension;}
      if(!isImageBuffer(buffer))throw new Error('invalid or damaged image');
      const hash=sha256(buffer), duplicate=hashes.has(hash); hashes.add(hash);
      const filename=`${String(index+1).padStart(3,'0')}-${image.role==='main'?'main':'detail'}${extension.toLowerCase()}`;
      if(!duplicate)await writeFile(join(folder,filename),buffer);
      indexed.push({...image,local_path:duplicate?'':join(folder,filename),sha256:hash,status:duplicate?'duplicate':'ok'});
    }catch(error){indexed.push({...image,status:'damaged',error:error.message});}
  }
  const manifest={product_id:product.product_id,source_url:product.source_url,collected_at:product.collected_at,images:indexed};
  await writeFile(join(folder,'images.json'),JSON.stringify(manifest,null,2)+'\n');
  return {...product,images:indexed};
}
