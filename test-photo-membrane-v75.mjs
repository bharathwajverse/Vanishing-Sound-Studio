import assert from 'node:assert/strict';
import {photoMembranePoint,routeSignal,mountPhotoSignalRoute,ROUTE_ANCHORS} from './photo-signal-route.mjs';
const n=12000,L=Float32Array.from({length:n},(_,i)=>.24*Math.sin(i*.03)),R=L.map(v=>-v),M=L.map(()=>0),clip={L,R,M,linear:true,sampleRate:48000};
const ambient=routeSignal(null,0,.8),live=routeSignal(clip,8000,.8,false),zero=routeSignal(clip,8000,.8,true);
for(const signal of [ambient,live,zero])for(let sheet=0;sheet<3;sheet++)for(const edge of [-1,0,1]){assert.deepEqual(photoMembranePoint(0,edge,{...signal,sheet}),ROUTE_ANCHORS.speaker);assert.deepEqual(photoMembranePoint(1,edge,{...signal,sheet}),ROUTE_ANCHORS.monitor)}
for(let i=0;i<=44;i++){const u=i/44,p=photoMembranePoint(u,0,{...zero,sheet:0});for(let sheet=0;sheet<3;sheet++)for(const edge of [-1,0,1])assert.deepEqual(photoMembranePoint(u,edge,{...zero,sheet}),p)}
for(let sheet=0;sheet<3;sheet++){for(const u of [.08,.15,.35]){const a=photoMembranePoint(u,-1,{...ambient,sheet}),b=photoMembranePoint(u,1,{...ambient,sheet});assert(Math.hypot(a[0]-b[0],a[1]-b[1])<4.5,'fine organic launch before cabinet edge')}}
assert.notDeepEqual(photoMembranePoint(.7,1,{...ambient,sheet:0}),photoMembranePoint(.7,1,{...ambient,sheet:2}));
const make=(name,attrs={})=>({name,attrs:{...attrs},children:[],append(...c){this.children.push(...c)},setAttribute(k,v){this.attrs[k]=String(v)},remove(){this.removed=true}});const art=make('svg'),defs=make('defs'),route=mountPhotoSignalRoute(make,art,defs);
route.update({progress:.5,clip,index:8000});const group=art.children[0].children[0],all=group.children;
assert.equal(all.filter(n=>n.attrs.class==='photo-membrane-shell').length,3);assert.equal(all.filter(n=>n.attrs.class==='photo-membrane-edge').length,6);assert.equal(all.filter(n=>n.attrs.class==='photo-membrane-spine').length,1);
assert(all.every(n=>n.attrs.d.startsWith('M435.00 528.00')));assert.equal(art.children[0].children[1].attrs.visibility,'hidden');
const d=all.map(n=>n.attrs.d);route.update({progress:.1,clip,index:8000});route.update({progress:.5,clip,index:8000});assert.deepEqual(all.map(n=>n.attrs.d),d);
route.update({progress:.5,clip,index:8000,mono:true});assert(all.every(n=>Number(n.attrs.opacity)===0));assert.deepEqual(route.inspect().signal.lanes,[route.inspect().signal.lanes[0],route.inspect().signal.lanes[1],0]);route.dispose();assert(defs.children.every(n=>n.removed));console.log('PASS actual V7.5 membrane geometry: three interlaced sheets, shared cone/input anchors, fine organic pre-cabinet launch, hidden point marker, reverse exact, zero exterior opacity.');
