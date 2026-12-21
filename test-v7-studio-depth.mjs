import assert from 'node:assert/strict';
import {studioDepthAt,depthJourney,projectStudioPoint} from './v7-studio-depth.mjs';
assert.equal(depthJourney(0),0);assert.ok(depthJourney(.23)<1e-10);assert.equal(depthJourney(.115),1);
for(let i=0;i<=230;i++){const p=i/1000,t=depthJourney(p);assert.ok(t>=0&&t<=1);for(const point of [[435,528],[884,573],[797,225]])assert.ok(projectStudioPoint(...point,t).every(Number.isFinite));}
assert.deepEqual(projectStudioPoint(435,528,0),[435,528]);
assert.ok(studioDepthAt(435,528)<studioDepthAt(797,225));
const cone=projectStudioPoint(435,528,1),wall=projectStudioPoint(797,225,1);assert.ok(Math.abs(cone[0]-435)>Math.abs(wall[0]-797)*5);
console.log('V7 constrained depth: endpoints, 231 reversible samples, finite projection and true near/far parallax pass');
