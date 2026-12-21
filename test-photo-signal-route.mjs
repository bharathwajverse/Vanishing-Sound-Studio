import assert from 'node:assert/strict';
import {photoRouteState,routePoint,branchPoint,mountPhotoSignalRoute,ROUTE_ANCHORS} from './photo-signal-route.mjs';
assert.deepEqual(routePoint(0),ROUTE_ANCHORS.speaker);assert(Math.abs(routePoint(1)[0]-884)<1e-9&&Math.abs(routePoint(1)[1]-573)<1e-9);
for(let lane=0;lane<3;lane++){assert.deepEqual(branchPoint(lane,0),ROUTE_ANCHORS.monitor);assert.deepEqual(branchPoint(lane,1),ROUTE_ANCHORS.lanes[lane]);}
for(const p of [0,.02,.96,1])assert.equal(photoRouteState(p).visible,false);
assert.equal(photoRouteState(.13).split,0);assert(photoRouteState(.13).visible);assert(photoRouteState(.13).reveal<1&&photoRouteState(.13).reveal>0);assert.equal(photoRouteState(.22).reveal,1);assert.equal(photoRouteState(.38).split,1);for(const p of [.34,.59,.78,.85])assert.equal(photoRouteState(p).opacity,1);assert.equal(photoRouteState(.32,{admitting:true}).visible,false);assert.equal(photoRouteState(.32,{reduced:true}).visible,false);
const make=(name,attrs={})=>({name,attrs:{...attrs},children:[],append(...c){this.children.push(...c)},setAttribute(k,v){this.attrs[k]=String(v)},remove(){this.removed=true}});
const art=make('svg'),defs=make('defs'),route=mountPhotoSignalRoute(make,art,defs);
route.update({progress:.13,playing:false});const first=route.inspect();route.update({progress:.5,playing:true});route.update({progress:.13,playing:true});assert.deepEqual(first,route.inspect());route.reset();assert.equal(route.inspect().visible,false);route.update({progress:.28,admitting:true});assert.equal(route.inspect().visible,false);route.dispose();assert(art.children.at(-1).removed);assert(defs.children.every(x=>x.removed));
console.log('PASS photo-only route: one shared dustcap/monitor anchor, scroll-only reveal, split joins, deterministic reverse, no play trigger, admission/reduced-motion hidden and cleanup');
