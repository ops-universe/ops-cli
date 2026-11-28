#!/usr/bin/env node
import {init,validate,plan} from './scaffold.mjs';
import {audit} from './audit.mjs';
import {capture, verify, readManifest, doctor} from './snapshot.mjs';
import {loadProduct} from './catalog.mjs';
import {batch} from './batch.mjs';
const [command,...args]=process.argv.slice(2);
try{
  if(command==='init' && (args.length===5 || (args.length===6 && args[5]==='--dry-run')) && args[1]==='--template' && args[3]==='--dest') console.log(JSON.stringify(await (args[5]==='--dry-run'?plan:init)({name:args[0],template:args[2],dest:args[4]}),null,2));
  else if(command==='catalog-init' && (args.length===9||(args.length===10&&args[9]==='--dry-run'))&&args[1]==='--catalog'&&args[3]==='--sha256'&&args[5]==='--template'&&args[7]==='--dest'){
    const product=await loadProduct(args[2],args[0],args[4]);
    console.log(JSON.stringify(await (args[9]==='--dry-run'?plan:init)({name:product.name,product,template:args[6],dest:args[8]}),null,2));
  }
  else if(command==='catalog-batch' && args.length>=9 && args[0]==='--catalog' && args[2]==='--sha256' && args[4]==='--template' && args[6]==='--root'){
    const dryRun=args[8]==='--dry-run';const names=args.slice(dryRun?9:8);
    const result=await batch({names,catalog:args[1],sha256:args[3],template:args[5],root:args[7],dryRun});console.log(JSON.stringify(result,null,2));if(!result.ok)process.exitCode=1;
  }
  else if(command==='audit' && args.length===1){const result=await audit(args[0]);console.log(JSON.stringify(result,null,2));if(!result.ok)process.exitCode=1;}
  else if(command==='validate' && args.length===1){const result=await validate(args[0]);console.log(JSON.stringify(result,null,2));if(!result.ok)process.exitCode=1;}
  else if(command==='snapshot' && args[0]==='create' && args.length>=3) console.log(JSON.stringify(capture(args[1],args.slice(2)),null,2));
  else if(command==='snapshot' && args[0]==='verify' && args.length===3) console.log(JSON.stringify(verify(args[1],readManifest(args[2])),null,2));
  else if(command==='workspace' && args[0]==='doctor' && args.length>=3){const result=doctor(args[1],args.slice(2));console.log(JSON.stringify(result,null,2));if(!result.ok)process.exitCode=1;}
  else {console.error('Usage: ops-cli init NAME --template PATH --dest PATH [--dry-run] | ops-cli catalog-init NAME --catalog PATH --sha256 DIGEST --template PATH --dest PATH [--dry-run] | ops-cli catalog-batch --catalog PATH --sha256 DIGEST --template PATH --root DIR [--dry-run] NAME... | ops-cli validate PATH | ops-cli audit PATH | ops-cli snapshot create ROOT NAME... | ops-cli snapshot verify ROOT MANIFEST | ops-cli workspace doctor ROOT NAME...');process.exitCode=2;}
}catch(e){console.error(e.message);process.exitCode=1;}
