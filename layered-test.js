'use strict';
const ns='http://www.w3.org/2000/svg',get=id=>document.getElementById(id);
const params=new URLSearchParams(location.search),testing=params.has('test'),forcedBlink=Number(params.get('blink'))||0,forcedPose=params.get('pose')===''||!params.has('pose')?null:Number(params.get('pose'));
let paused=false,visible=true,cur={x:.5,y:.5},smooth={x:.5,y:.5},firstCursor=null,mouseMoved=false,seenKey=false,seenClick=false,leftDown=false,rightDown=false;
let keyUntil=0,note=-1,hand={x:760,y:900},blinkFrame=-1;
const notes=[
 {x:895,d:'M 844 966 L 904 967 L 936 1104 L 856 1104 Z'},
 {x:855,d:'M 837 1033 Q 838 1028 847 1028 H 875 Q 883 1028 885 1037 L 896 1104 H 843 Z',raised:true},
 {x:825,d:'M 781 966 H 842 L 854 1104 H 795 Z'},
 {x:790,d:'M 773 1033 Q 774 1028 783 1028 H 810 Q 819 1028 820 1037 L 828 1104 H 773 Z',raised:true},
 {x:755,d:'M 722 966 H 779 L 793 1104 H 721 Z'},
 {x:685,d:'M 653 966 H 720 L 719 1104 H 647 Z'},
 {x:650,d:'M 631 1033 Q 632 1028 641 1028 H 669 Q 677 1028 677 1037 L 678 1104 H 621 Z',raised:true},
 {x:615,d:'M 591 966 H 651 L 645 1104 H 575 Z'}
];
const noteElements=[];for(const n of [...notes.filter(v=>!v.raised),...notes.filter(v=>v.raised)]){const p=document.createElementNS(ns,'path');for(const [k,v] of Object.entries({d:n.d,fill:n.raised?'#ec6093':'#fbe0e7',stroke:'#352314','stroke-width':8,'stroke-linejoin':'round'}))p.setAttribute(k,v);get('key-base').append(p);noteElements[notes.indexOf(n)]=p}
function report(){if(testing)get('test-status').textContent='TEST keyboard '+(seenKey?'PASS':'WAIT')+' mouse movement '+(mouseMoved?'PASS':'WAIT')+' click '+(seenClick?'PASS':'WAIT')}
function setAttr(id,name,v){get(id).setAttribute(name,String(v))}
function arm(id,sx,sy,ex,ey,side){
 const dx=ex-sx,dy=ey-sy,len=Math.max(1,Math.hypot(dx,dy)),nx=-dy/len,ny=dx/len;
 const mx=(sx+ex)/2+side*7,my=(sy+ey)/2+5,w1=29,sign=side<0?1:-1;
 const top=[sx-side*7,sy-30],inner=[sx-side*10,sy+24];
 const shoulder=[sx+side*15,sy-22],join=[sx-side*9,sy-8];
 const endOuter=[ex+sign*nx*w1,ey+sign*ny*w1],endInner=[ex-sign*nx*w1,ey-sign*ny*w1];
 const outerCurve=[mx+sign*nx*21,my+sign*ny*21],innerCurve=[mx-sign*nx*21,my-sign*ny*21];
 const innerShoulder=[sx-side*11,sy+42];
 const outerLine='M '+top.join(' ')+' C '+shoulder.join(' ')+' '+outerCurve.join(' ')+' '+endOuter.join(' ');
 const innerLine='M '+inner.join(' ')+' C '+innerShoulder.join(' ')+' '+innerCurve.join(' ')+' '+endInner.join(' ');
 get(id).setAttribute('d',outerLine+' Q '+ex+' '+ey+' '+endInner.join(' ')+' C '+innerCurve.join(' ')+' '+innerShoulder.join(' ')+' '+inner.join(' ')+' Q '+join.join(' ')+' '+top.join(' ')+' Z');
 get(id.replace('-arm','-edge1')).setAttribute('d',outerLine);
 get(id.replace('-arm','-edge2')).setAttribute('d',innerLine);
}
window.pet.cursor(v=>{if(testing){if(!firstCursor)firstCursor={...v};else if(Math.abs(v.x-firstCursor.x)+Math.abs(v.y-firstCursor.y)>.02)mouseMoved=true;report()}cur=v});
window.pet.keys(v=>{if(v.press&&!paused){seenKey=true;note=Math.floor(Math.random()*notes.length);keyUntil=performance.now()+210}leftDown=!!v.mouseLeft;rightDown=!!v.mouseRight;if(leftDown||rightDown)seenClick=true;report()});
window.pet.paused(v=>{paused=v;if(v){leftDown=rightDown=false;keyUntil=0}});window.pet.keyboard(v=>{visible=v;get('piano').style.display=v?'':'none';});
function frame(now){
 const seq=[1,2,3,4,4,3,2,1],step=Math.floor((now%4500)/45),nextBlink=forcedBlink||(paused?0:(seq[step]||0));if(nextBlink!==blinkFrame){blinkFrame=nextBlink;get('blink-image').setAttribute('visibility',nextBlink?'visible':'hidden');if(nextBlink)get('blink-image').setAttribute('href','blink'+nextBlink+'.png')}
 if(!paused){smooth.x+=(cur.x-smooth.x)*.12;smooth.y+=(cur.y-smooth.y)*.12}
 const dx=(smooth.x-.5)*70,dy=(smooth.y-.5)*26,mx=425+dx,my=900+dy;
 get('mouse').setAttribute('transform','translate('+dx+' '+dy+')');setAttr('mouse-left','fill',rightDown?'#ac859d':'#f5a8c5');setAttr('mouse-right','fill',leftDown?'#ac859d':'#f5a8c5');
 arm('left-arm',540,710,mx,my,-1);setAttr('left-hand','x',mx-72);setAttr('left-hand','y',my-72);
 const selected=forcedPose===null?note:forcedPose,active=!paused&&visible&&(forcedPose!==null||(now<keyUntil&&note>=0)),target=active?notes[selected]:{x:760,y:900};
 setAttr('smile','visibility',active?'visible':'hidden');
 hand.x+=(target.x-hand.x)*.3;hand.y+=((active?920:900)-hand.y)*.3;arm('right-arm',675,710,hand.x,hand.y,1);setAttr('right-hand','x',hand.x-72);setAttr('right-hand','y',hand.y-72);
 for(let i=0;i<notes.length;i++)noteElements[i].setAttribute('fill',active&&i===selected?'#a78399':notes[i].raised?'#ec6093':'#fbe0e7');
 requestAnimationFrame(frame)
}
report();window.pet.ready();requestAnimationFrame(frame);
