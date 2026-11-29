import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const [template,catalog,digest]=process.argv.slice(2);
const bytes=readFileSync(catalog);
assert.equal(createHash('sha256').update(bytes).digest('hex'),digest);
const products=JSON.parse(bytes).products;
const names=products.filter(p=>p.maturity==='Planned').map(p=>p.name);
assert.equal(names.length,44);
assert.equal(new Set(names).size,44);
const script=fileURLToPath(new URL('./export-pilot.mjs',import.meta.url));
for(const name of names){
 const run=()=>execFileSync(process.execPath,[script,template,catalog,name,digest,'verify'],{encoding:'utf8',maxBuffer:1024*1024});
 const a=run(),b=run();
 const report=s=>JSON.parse(s.match(/OPS_SCAFFOLD_VERIFIED (\{[^\n]+\})/)[1]);
 assert.deepEqual(report(a),report(b),name+' nondeterministic export');
 assert.equal(report(a).name,name);
 console.log('Verified '+name+' '+report(a).sha256+' ('+report(a).files+' files; repeated)');
}
for(const name of ['evalOps','unknownOps','../escape']){
 assert.throws(()=>execFileSync(process.execPath,[script,template,catalog,name,digest,'verify'],{stdio:'pipe'}));
}
console.log('All 44 planned exports passed; no remote writes.');
