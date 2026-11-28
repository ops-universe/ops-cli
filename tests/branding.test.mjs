import test from 'node:test';
import assert from 'node:assert/strict';
import {brandCatalog,brandSvg} from '../src/shared-brand/brand.mjs';
import {branding,brandHtml} from '../src/branding.mjs';
import {selectPalette} from '../src/palette.mjs';
test('all 51 products resolve registered palettes and identical shared assets',()=>{
 assert.equal(brandCatalog.products.length,51);
 for(const p of brandCatalog.products){
  const b=branding(p.name);
  assert.equal(selectPalette(p.name).paletteStatus,'registered');
  assert.equal(b.logo,brandSvg(p.id,{kind:'logo'}));
  assert.equal(b.favicon,brandSvg(p.id));
  assert.equal(b.logoLight,brandSvg(p.id,{kind:'logo',mode:'light'}));
  assert.equal(b.faviconLight,brandSvg(p.id,{mode:'light'}));
  const html=brandHtml('<html><head><title>Starter</title><meta name="description" content="Starter"></head></html>',b);
  assert.match(html,/favicon-light\.svg/);
 }
});
test('mismatched catalog brand is rejected',()=>{
 const p=brandCatalog.products.find(p=>p.id==='agentops');
 assert.throws(()=>branding(p.name,{name:p.name,tagline:p.tagline,brandPalette:{...p.palette,darkAccent:'#123456'}}),/differs/);
});
test('noncanonical identity remains explicitly unregistered',()=>{assert.equal(branding('newOps').paletteStatus,'pending-registration')});
