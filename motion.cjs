'use strict';
function normalizeCursor(pt,b){return {x:Math.max(0,Math.min(1,(pt.x-b.x)/Math.max(1,b.width))),y:Math.max(0,Math.min(1,(pt.y-b.y)/Math.max(1,b.height)))};}
function decodeGroup(line){const m=/^([01]),([01]),([01])$/.exec(line);return m?{press:m[1]==='1',mouseLeft:m[2]==='1',mouseRight:m[3]==='1'}:null;}
module.exports={normalizeCursor,decodeGroup};
