import {brandCatalog} from './brand-data.mjs';
const products = new Map(brandCatalog.products.map(p=>[p.id,p]));
export function getProductBrand(id){return products.get(String(id).toLowerCase())}
export function brandSvg(id,{mode='dark',kind='icon'}={}){
 const p=getProductBrand(id);
 if(!p)throw new Error('Unknown canonical product');
 if(!['light','dark'].includes(mode)||!['icon','logo'].includes(kind))throw new Error('Invalid brand variant');
 const bg=p.palette[mode+'Background'],ink=p.palette[mode+'Accent'];
 const mark='<rect width="64" height="64" rx="14" fill="'+bg+'"/><path d="'+p.glyph+'" fill="none" stroke="'+ink+'" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
 const body=kind==='icon'?mark:'<rect width="360" height="80" rx="16" fill="'+bg+'"/><g transform="translate(8 8)">'+mark+'</g><text x="84" y="50" font-family="system-ui,sans-serif" font-size="26" font-weight="650" fill="'+ink+'">'+p.name+'</text>';
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+(kind==='icon'?'64 64':'360 80')+'" role="img" aria-label="'+p.name+'"><title>'+p.name+'</title>'+body+'</svg>\n';
}
export {brandCatalog};
