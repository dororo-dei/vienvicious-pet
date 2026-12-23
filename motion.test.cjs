'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {normalizeCursor,decodeGroup}=require('./motion.cjs');
test('only activity and mouse button states are accepted',()=>{assert.deepEqual(decodeGroup('1,0,1'),{press:true,mouseLeft:false,mouseRight:true});assert.deepEqual(decodeGroup('0,0,0'),{press:false,mouseLeft:false,mouseRight:false});for(const s of ['2,0,0','0,6,0','-1,0,0','key A','1,0,1 extra'])assert.equal(decodeGroup(s),null)});
test('cursor is normalized on the current display',()=>{assert.deepEqual(normalizeCursor({x:-500,y:250},{x:-1000,y:0,width:1000,height:500}),{x:.5,y:.5});assert.deepEqual(normalizeCursor({x:1100,y:-25},{x:0,y:0,width:1000,height:500}),{x:1,y:0})});
