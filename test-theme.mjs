import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {THEMES,themeName,getTheme,ALIASES} from './theme.mjs';
const lum=hex=>{const [r,g,b]=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b};
const contrast=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
const css=fs.readFileSync(new URL('./theme.css',import.meta.url),'utf8');
const html=fs.readFileSync(new URL('./index.html',import.meta.url),'utf8');
const boot=html.match(/<script>(\(\(\)=>\{const requested=.*?\}\)\(\))<\/script>/)?.[1];
assert.ok(boot,'prepaint theme bootstrap present');
for(const name of [...Object.keys(THEMES),...Object.keys(ALIASES),'toString','__proto__','missing',null]){
 assert.equal(themeName(name),Object.hasOwn(THEMES,name)?name:Object.hasOwn(ALIASES,name)?ALIASES[name]:'mineral');
 let meta={};const ctx={URLSearchParams,location:{search:name===null?'':'?theme='+name},document:{documentElement:{dataset:{}},querySelector:()=>meta}};
 vm.runInNewContext(boot,ctx);assert.equal(ctx.document.documentElement.dataset.theme,themeName(name));assert.equal(meta.content,getTheme(name).room);
}
for(const [name,t] of Object.entries(THEMES)){
 const tokenBlock=name==='mineral'?css.match(/:root:not\(\[data-theme\]\),\[data-theme="mineral"\]\{([^}]+)\}/)?.[1]:css.match(new RegExp('\\[data-theme="'+name+'"\\]\\{([^}]+)\\}'))?.[1];
 assert.ok(tokenBlock,name+' block missing');
 for(const k of ['room','panel','secondary','accent','text','muted','border','ambient'])assert.ok(tokenBlock.includes('--'+k+':'+t[k]),name+': token '+k);
 const pair=[[t.text,t.room],[t.text,t.panel],[t.room,t.accent],[t.secondary,t.panel],[t.accent,t.panel],[t.muted,t.panel]];
 for(const [a,b] of pair)assert.ok(contrast(a,b)>=4.5,name+' '+a+' / '+b);
 assert.ok(contrast(t.border,t.panel)>=3,name+' border');
 console.log(name,pair.map(([a,b])=>contrast(a,b).toFixed(2)).join('/'),'border',contrast(t.border,t.panel).toFixed(2));
 if(t.proof){
  const p=t.proof,proofBlock=css.match(new RegExp('html\\[data-theme="'+name+'"\\] \\.paper\\{(--room:[^}]+)\\}'))?.[1];assert.ok(proofBlock);
  for(const k of ['room','panel','text','secondary','accent','muted','border'])assert.ok(proofBlock.includes('--'+k+':'+p[k]),'proof '+k);
  for(const [k,token] of [['onAccent','proof-on-accent'],['left','channel-left'],['right','channel-right'],['output','channel-output']])assert.ok(proofBlock.includes('--'+token+':'+p[k]),'proof '+k);
  const pp=[[p.text,p.room],[p.text,p.panel],[p.onAccent,p.accent],[p.secondary,p.panel],[p.muted,p.panel],[p.left,p.panel],[p.right,p.panel],[p.output,p.panel]];
  for(const [a,b] of pp)assert.ok(contrast(a,b)>=4.5,name+' paper '+a+'/'+b);
  assert.ok(contrast(p.border,p.panel)>=3);console.log(name+' paper',pp.map(([a,b])=>contrast(a,b).toFixed(2)).join('/'),'border',contrast(p.border,p.panel).toFixed(2));
 }
}
console.log('PASS three material-led palettes, 3 legacy aliases, prepaint bootstrap, 3 light-paper themes with corresponding chart colors, and flat contrast checks. Rendered-frame contrast requires visual QA.');
