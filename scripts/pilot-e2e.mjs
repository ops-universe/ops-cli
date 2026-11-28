import {brandSvg} from '../src/shared-brand/brand.mjs';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,rm,readdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {batch} from '../src/batch.mjs';
const [template,catalog]=process.argv.slice(2);
const root=await mkdtemp(join(tmpdir(),'ops-pilots-'));
const names=['harnessOps','agentOps','contextOps'];
const sha256=createHash('sha256').update(await readFile(catalog)).digest('hex');
const args={names,template:resolve(template),catalog:resolve(catalog),root,sha256};
const run=(cwd,args,env={})=>execFileSync('npm',args,{cwd,stdio:'inherit',env:{...process.env,...env}});
try{
 assert.equal((await batch({...args,dryRun:true})).ok,true);
 assert.deepEqual(await readdir(root),[]);
 assert.deepEqual((await batch(args)).results.map(x=>x.status),Array(3).fill('generated'));
 assert.deepEqual((await batch(args)).results.map(x=>x.status),Array(3).fill('already-generated'));
 for(const name of names){
   const dest=join(root,name),web=join(dest,'website-react');
   const p=JSON.parse(await readFile(join(dest,'product.json'),'utf8'));
   assert.equal(p.name,name);assert.equal(p.maturity,'Scaffolded');assert.equal(p.verificationEvidence.releaseAuthorized,false);
   assert.match(await readFile(join(web,'src/main.jsx'),'utf8'),/SCAFFOLD ONLY/);
   assert.match(await readFile(join(web,'src/main.jsx'),'utf8'),/@ops-universe\/ui\/brand/);
   assert.match(await readFile(join(web,'package.json'),'utf8'),/734f6485affea44e962a64d06fd7571ba48d43d7/);
   run(dest,['ci']);run(dest,['test']);run(web,['ci']);run(web,['audit','--audit-level=high']);run(web,['run','build'],{VITE_BASE_PATH:'/'+name+'/'});
   assert.match(await readFile(join(web,'dist/index.html'),'utf8'),new RegExp('/'+name+'/assets/'));
   for(const [file,kind,mode] of [['logo.svg','logo','dark'],['favicon.svg','icon','dark'],['logo-light.svg','logo','light'],['favicon-light.svg','icon','light']])assert.equal(await readFile(join(web,'dist',file),'utf8'),brandSvg(name,{kind,mode}));
   assert.equal(JSON.parse(await readFile(join(dest,'.ops/project.json'),'utf8')).paletteStatus,'registered');
   console.log('Local starter build and smoke passed: '+name+'; product-specific functionality remains a separate gate.');
 }
}finally{await rm(root,{recursive:true,force:true})}
