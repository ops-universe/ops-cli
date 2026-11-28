import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {validateName} from './scaffold.mjs';
export async function loadProduct(path,name,expectedHash){
  validateName(name);
  if(!/^[a-f0-9]{64}$/.test(expectedHash??''))throw new Error('Expected SHA-256 of reviewed catalog required');
  const bytes=await readFile(path);
  if(bytes.length>1024*1024)throw new Error('Catalog too large');
  if(createHash('sha256').update(bytes).digest('hex')!==expectedHash)throw new Error('Catalog digest mismatch');
  const c=JSON.parse(bytes);
  if(c.schemaVersion!==1||!Array.isArray(c.products)||c.products.length!==51||new Set(c.products.map(p=>p.id)).size!==51||new Set(c.products.map(p=>p.name.toLowerCase())).size!==51)throw new Error('Invalid catalog identity set');
  const p=c.products.find(p=>p.name===name);
  if(!p||p.id!==name.toLowerCase()||p.maturity!=='Planned')throw new Error('Only canonical planned products may use catalog scaffolding');
  for(const field of ['category','tagline','description'])if(typeof p[field]!=='string'||!p[field].trim()||p[field].length>2000||/[\r\n<>]/.test(p[field]))throw new Error('Invalid catalog '+field);
  for(const field of ['lightBackground','lightAccent','darkBackground','darkAccent'])if(!/^#[a-fA-F0-9]{6}$/.test(p.brandPalette?.[field]??''))throw new Error('Invalid catalog palette');
  return p;
}
