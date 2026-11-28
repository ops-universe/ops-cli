import {lstat, realpath, readdir, readFile, mkdtemp, rm} from 'node:fs/promises';
import {join,relative,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import {loadProduct} from './catalog.mjs';
import {plan,init,validateName} from './scaffold.mjs';

async function exists(path){
  try{return await lstat(path)}catch(e){if(e.code==='ENOENT')return null;throw e}
}
// Full tree comparison, not a caller-supplied success flag. Refuse symlinks.
async function manifest(root){
  const entries=[];
  async function walk(dir){
    for(const name of (await readdir(dir)).sort()){
      const path=join(dir,name),s=await lstat(path);
      if(s.isSymbolicLink())throw new Error('Symlink refused: '+relative(root,path));
      if(s.isDirectory()){entries.push([relative(root,path),'directory']);await walk(path)}
      else if(s.isFile())entries.push([relative(root,path),'file',s.mode&0o777,createHash('sha256').update(await readFile(path)).digest('hex')]);
      else throw new Error('Unsupported tree entry');
    }
  }
  await walk(root);return JSON.stringify(entries);
}
export async function batch({names,catalog,sha256,template,root,dryRun=false}){
  if(!Array.isArray(names)||!names.length||names.length>44)throw new Error('Select 1–44 planned products');
  names.forEach(validateName);
  if(new Set(names.map(n=>n.toLowerCase())).size!==names.length)throw new Error('Duplicate selection');
  const stat=await lstat(root);
  if(!stat.isDirectory()||stat.isSymbolicLink())throw new Error('Root must be a real directory');
  root=await realpath(root);template=await realpath(template);
  const products=await Promise.all(names.map(n=>loadProduct(catalog,n,sha256)));
  const results=[];
  // Preflight every product before any destination write.
  for(const product of products){
    const dest=join(root,product.name),s=await exists(dest);
    if(s){
      if(!s.isDirectory()||s.isSymbolicLink())throw new Error('Destination collision: '+product.name);
      // Reconstruct expected tree in isolated temporary space; never modify existing destination.
      const tmp=await mkdtemp(join(tmpdir(),'ops-batch-'));
      try{
        const expected=join(tmp,product.name);
        await init({name:product.name,product,template,dest:expected});
        if(await manifest(expected)!==await manifest(dest))throw new Error('Existing destination differs: '+product.name);
      }finally{await rm(tmp,{recursive:true,force:true})}
      results.push({name:product.name,destination:dest,status:'already-generated'});
    }else{
      await plan({name:product.name,product,template,dest});
      results.push({name:product.name,destination:dest,status:'planned'});
    }
  }
  if(!dryRun){
    for(let i=0;i<products.length;i++){
      if(results[i].status!=='planned')continue;
      try{await init({name:products[i].name,product:products[i],template,dest:results[i].destination});results[i].status='generated'}
      catch(e){results[i].status='blocked';results[i].error=e.message;break}
    }
  }
  return {schemaVersion:1,catalogSha256:sha256,dryRun,remoteWrites:false,ok:!results.some(r=>r.status==='blocked'),results};
}
