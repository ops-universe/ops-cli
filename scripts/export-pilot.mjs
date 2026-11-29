import assert from 'node:assert/strict';
import {mkdtemp,readFile,writeFile,mkdir,readdir,lstat,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve,relative} from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {batch} from '../src/batch.mjs';
import {loadProduct} from '../src/catalog.mjs';
const [template,catalog,name,expectedDigest,mode='export']=process.argv.slice(2);
assert.ok(['export','verify'].includes(mode),'Unsupported mode');
assert.match(expectedDigest??'',/^[a-f0-9]{64}$/,'Reviewed catalog digest required');
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const sha256=hash(await readFile(catalog));
assert.equal(sha256,expectedDigest,'Catalog digest mismatch');
const record=await loadProduct(catalog,name,expectedDigest);
const root=await mkdtemp(join(tmpdir(),'ops-export-'));
const plan={
 harnessOps:{slice:'Bounded deterministic execution envelope with budget consumption, cancellation and evidence; no external effects.',threats:'Budget bypass, untrusted handler output, cancellation failure, misleading execution evidence. No OS sandbox guarantee.'},
 agentOps:{slice:'Deterministic agent lifecycle with explicit task state transitions and cancellation; no remote tools.',threats:'Unauthorized transitions, repeated execution, lost cancellation, forged state. No distributed agent runtime guarantee.'},
 contextOps:{slice:'Deterministic context assembly with explicit source provenance, ordering and byte budget; no live retrieval.',threats:'Untrusted source content, provenance confusion, budget overflow and cross-scope mixing. No factual or ACL certification.'}
}[name]??{slice:'Proposed bounded synthetic vertical slice: '+record.functionalScope.join('; ')+'. Define the interface, acceptance cases and threat model before implementing; no external effects.',threats:'Preliminary common risks: untrusted input, authority confusion, resource exhaustion and incorrect evidence. Product-specific threat analysis remains pending.'};
try{
 const args={names:[name],template:resolve(template),catalog:resolve(catalog),root,sha256};
 assert.ok((await batch({...args,dryRun:true})).ok);
 assert.equal((await batch(args)).results[0].status,'generated');
 assert.equal((await batch(args)).results[0].status,'already-generated');
 const dest=join(root,name),p=JSON.parse(await readFile(join(dest,'product.json'),'utf8'));
 assert.equal(p.maturity,'Scaffolded');
 const put=(path,content)=>writeFile(join(dest,path),content);
 await put('README.md','# '+name+'\n\n'+record.tagline+'\n\n**Scaffold only.** Product-specific functionality and release are pending.\n\n## Planned scope\n'+record.description+'\n\nFirst vertical slice: '+plan.slice+'\n\nRun `npm ci && npm test` and `npm run demo` for the inherited synthetic policy example. Website: `cd website-react && npm ci && npm run build`. The example does not establish product functionality. See ROADMAP.md and docs/status/IMPLEMENTATION-STATUS.md.\n');
 await put('ROADMAP.md','# '+name+' roadmap\n\n'+record.implementationPhases.map((x,i)=>'- Phase '+(i+1)+': '+x+' — pending acceptance.').join('\n')+'\n\nFirst product slice: '+plan.slice+'\n\nNon-goals:\n'+record.nonGoals.map(x=>'- '+x).join('\n')+'\n');
 await put('docs/architecture/overview.md','# '+name+' planned architecture\n\n'+record.description+'\n\nFirst vertical slice: '+plan.slice+'\n\nMandatory integration boundaries: '+(record.dependencies.mandatory.join(', ')||'none')+'. Proposed contracts: '+record.interoperabilityContracts.map(x=>x.name).join(', ')+'. These are not implemented interfaces.\n\nThe inherited policy demo is a pure allow/review/deny example, not product runtime. No external execution or release.\n');
 await put('docs/security/threat-model.md','# '+name+' preliminary threat model\n\n'+plan.threats+'\n\nInputs and model outputs are untrusted. Use bounded synthetic fixtures, trusted local configuration, fail-closed validation and explicit authority. The inherited starter policy tests do not establish these product-specific controls.\n');
 await put('docs/status/IMPLEMENTATION-STATUS.md','# Implementation status\n\nState: scaffold only; exact repository CI and acceptance pending. No product runtime implementation or release authorization.\n\nPinned inputs: CLI export provenance is recorded by the exact workflow run and import report; template 7656b6f060738d3f59a183a1b7efebf8789c9ddb; standards 172c4a4ad121d3efe735b57cd1854cc9d25edd91; UI 734f6485affea44e962a64d06fd7571ba48d43d7.\n\nFirst pending slice: '+plan.slice+'\n');
 await put('docs/status/RESUME.md','# Resume checkpoint\n\nStart from actual current Git state; no implementation checkpoint is asserted by this starter. Verify exact current main, core CI and reusable scaffold acceptance. Read AGENTS.md, ROADMAP.md and threat model. Next implement only this bounded synthetic slice: '+plan.slice+'\n\nKeep all product-specific execution pending until tests and review establish evidence.\n');
 const core=await readFile(join(dest,'.github/workflows/ci.yml'),'utf8');
 await put('.github/workflows/ci.yml',core.replaceAll('/ops-template/','/'+name+'/'));
 await put('.github/workflows/scaffold-acceptance.yml','name: Shared scaffold acceptance\non: [push, pull_request]\npermissions:\n  contents: read\njobs:\n  acceptance:\n    uses: ops-universe/.github/.github/workflows/reusable-scaffold-acceptance.yml@4afcd40dc8ff962c0ce472bfa5e2108a1bd405e7\n');
 // Re-run the inherited tests after product-specific customization; export only a passing tree.
 execFileSync(process.execPath,['--test'],{cwd:dest,stdio:'inherit'});
 const entries=[];
 async function walk(dir){for(const n of (await readdir(dir)).sort()){const path=join(dir,n),st=await lstat(path);assert.ok(!st.isSymbolicLink());if(st.isDirectory())await walk(path);else{assert.ok(st.isFile());const rel=relative(dest,path);assert.ok(!rel.split('/').some(x=>['.git','node_modules','dist','.env'].includes(x)));const bytes=await readFile(path);assert.ok(bytes.length<=200000);const content=bytes.toString('utf8');assert.ok(Buffer.from(content).equals(bytes),'Non-text file refused: '+rel);entries.push({path:rel,mode:(st.mode&0o111)?'100755':'100644',content,sha256:hash(bytes)});}}}
 await walk(dest);
 assert.ok(entries.length<=100);
 const bundle=JSON.stringify({schemaVersion:1,name,catalogSha256:sha256,entries});
 assert.ok(Buffer.byteLength(bundle)<=1000000);
 // Only the deterministic public-template/catalog output, not environment, credentials or private repo content.
 if(mode==='verify'){console.log('OPS_SCAFFOLD_VERIFIED '+JSON.stringify({name,files:entries.length,sha256:hash(bundle)}));}else{
 const encoded=Buffer.from(bundle).toString('base64');
 const chunks=encoded.match(/.{1,8000}/g);
 console.log('OPS_BUNDLE_HEADER '+JSON.stringify({name,count:chunks.length,sha256:hash(bundle),files:entries.length}));
 for(let i=0;i<chunks.length;i++)console.log('OPS_BUNDLE_CHUNK '+i+' '+chunks[i]);
 console.log('OPS_BUNDLE_END '+name);
 }
}finally{await rm(root,{recursive:true,force:true})}
