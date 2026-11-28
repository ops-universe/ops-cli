import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,rm,readdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
import {createHash} from 'node:crypto';
import {required} from '../src/scaffold.mjs';
import {batch} from '../src/batch.mjs';
async function fixture(t){
 const dir=await mkdtemp(join(tmpdir(),'ops-batch-test-'));t.after(()=>rm(dir,{recursive:true,force:true}));
 const template=join(dir,'template'),root=join(dir,'output'),catalog=join(dir,'catalog.json');await mkdir(template);await mkdir(root);
 for(const f of required){const p=join(template,f);await mkdir(dirname(p),{recursive:true});await writeFile(p,f.endsWith('.json')?'{}':'fixture')}
 const names=['harnessOps','agentOps','contextOps'];
 const products=[...names,...Array.from({length:48},(_,i)=>'test'+i+'Ops')].map(name=>({name,id:name.toLowerCase(),maturity:'Planned',category:'Fixture',tagline:name+' tagline',description:'Synthetic fixture',brandPalette:{lightBackground:'#ffffff',lightAccent:'#123456',darkBackground:'#123456',darkAccent:'#ffffff'}}));
 const data=JSON.stringify({schemaVersion:1,products});await writeFile(catalog,data);return {names,catalog,sha256:createHash('sha256').update(data).digest('hex'),root,template};
}
test('dry run leaves output unchanged',async t=>{const f=await fixture(t);const r=await batch({...f,dryRun:true});assert.deepEqual(r.results.map(x=>x.status),Array(3).fill('planned'));assert.deepEqual(await readdir(f.root),[])});
test('reproducible batch resumes existing exact outputs',async t=>{const f=await fixture(t);assert.deepEqual((await batch({...f,names:[f.names[0]]})).results.map(x=>x.status),['generated']);assert.deepEqual((await batch(f)).results.map(x=>x.status),['already-generated','generated','generated']);assert.deepEqual((await batch(f)).results.map(x=>x.status),Array(3).fill('already-generated'))});
test('modified output blocks whole batch without overwrite',async t=>{const f=await fixture(t);await batch({...f,names:[f.names[1]]});const path=join(f.root,f.names[1],'README.md');await writeFile(path,'keep');await assert.rejects(batch(f),/Existing destination differs/);assert.equal(await readFile(path,'utf8'),'keep');assert.deepEqual(await readdir(f.root),[f.names[1]])});
test('duplicate or unknown selection denied before writes',async t=>{const f=await fixture(t);await assert.rejects(batch({...f,names:[f.names[0],f.names[0]]}),/Duplicate/);await assert.rejects(batch({...f,names:[f.names[0],'unknownOps']}),/planned products/);assert.deepEqual(await readdir(f.root),[])});
