import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {loadProduct} from '../src/catalog.mjs';
async function fixture(t){
 const root=await mkdtemp(join(tmpdir(),'catalog-'));t.after(()=>rm(root,{recursive:true,force:true}));
 const path=join(root,'catalog.json');
 const product={id:'agentops',name:'agentOps',maturity:'Planned',category:'Agent Runtime',description:'Agent lifecycle',tagline:'Run agents with purpose.',brandPalette:{lightBackground:'#ffffff',lightAccent:'#123456',darkBackground:'#123456',darkAccent:'#ffffff'}};
 const c={schemaVersion:1,products:[product,...Array.from({length:50},(_,i)=>({id:'p'+i,name:'p'+i}))]};
 async function save(){const bytes=JSON.stringify(c);await writeFile(path,bytes);return createHash('sha256').update(bytes).digest('hex')}
 return {path,product,c,save};
}
test('reviewed digest and planned product accepted',async t=>{const f=await fixture(t);assert.deepEqual(await loadProduct(f.path,'agentOps',await f.save()),f.product)});
test('mismatched digest rejected',async t=>{const f=await fixture(t);await f.save();await assert.rejects(loadProduct(f.path,'agentOps','0'.repeat(64)),/digest mismatch/)});
test('existing implementation not eligible',async t=>{const f=await fixture(t);f.product.maturity='Verified scoped complete';await assert.rejects(loadProduct(f.path,'agentOps',await f.save()),/planned products/)});
test('unsafe palette rejected',async t=>{const f=await fixture(t);f.product.brandPalette.darkAccent='"><script>';await assert.rejects(loadProduct(f.path,'agentOps',await f.save()),/palette/)});
