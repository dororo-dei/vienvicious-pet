'use strict';
const {app,BrowserWindow,Tray,Menu,nativeImage,screen,session,ipcMain}=require('electron');
const path=require('node:path'),fs=require('node:fs'),{spawn}=require('node:child_process'),readline=require('node:readline');
const {normalizeCursor,decodeGroup}=require('./motion.cjs');
const root=__dirname, preview=process.argv.includes('--design-preview'), layered=process.argv.includes('--layer-test'), music=process.argv.includes('--music-test'), zoom=process.argv.includes('--zoom-test'), test=process.argv.includes('--input-test')||preview||music||layered;
app.setName('vienvicious pet');
app.setPath('userData',test?path.join(root,'test-profile'):path.join(process.env.LOCALAPPDATA,'VienviciousPetShared','profile'));
if(!app.requestSingleInstanceLock()){app.quit();process.exit(0)}
let win,tray,child,timer,paused=false,keyboard=true,saveTimer;
const position=path.join(process.env.LOCALAPPDATA,'VienviciousPetShared','profile','position.json');
function placeSecondary(){const d=screen.getAllDisplays().find(d=>d.id!==screen.getPrimaryDisplay().id)||screen.getPrimaryDisplay(),a=d.workArea;win.setPosition(a.x+Math.max(0,a.width-374),a.y+Math.max(0,a.height-350))}
function restoreWindow(){try{const b=JSON.parse(fs.readFileSync(position,'utf8'));if(!Number.isInteger(b.x)||!Number.isInteger(b.y))return false;const a=screen.getDisplayMatching({x:b.x,y:b.y,width:360,height:320}).workArea;win.setPosition(Math.max(a.x,Math.min(a.x+a.width-360,b.x)),Math.max(a.y,Math.min(a.y+a.height-320,b.y)));return true}catch{return false}}
function send(ch,data){if(win&&!win.isDestroyed())win.webContents.send(ch,data)}
function stopInput(){if(child){child.kill();child=null}send('motion:keys',{active:false})}
function startInput(){if(paused||child)return;const exe=path.join(root,'input.exe');if(!fs.existsSync(exe))return;
 child=spawn(exe,[String(process.pid)],{windowsHide:true,stdio:['ignore','pipe','ignore']});const local=child;
 readline.createInterface({input:local.stdout}).on('line',line=>{if(child!==local||paused)return;const pos=decodeGroup(line);if(pos)send('motion:keys',pos)});
 local.on('error',()=>{if(child===local)child=null});local.on('exit',()=>{if(child===local){child=null;send('motion:keys',{active:false})}});
}
function menu(){return Menu.buildFromTemplate([{label:paused?'Resume animation':'Pause animation',click:()=>{paused=!paused;if(paused)stopInput();else startInput();send('motion:pause',paused)}},{label:'Move to secondary monitor',click:placeSecondary},{label:'Keyboard visible',type:'checkbox',checked:keyboard,click:i=>{keyboard=i.checked;send('motion:keyboard',keyboard)}},{type:'separator'},{label:'Quit vienvicious pet',click:()=>app.quit()}])}
app.whenReady().then(async()=>{
 session.defaultSession.webRequest.onBeforeRequest({urls:['<all_urls>']},(d,cb)=>cb({cancel:/^(https?|wss?):/i.test(d.url)}));
 session.defaultSession.setPermissionRequestHandler((_w,_p,cb)=>cb(false));session.defaultSession.setPermissionCheckHandler(()=>false);
 win=new BrowserWindow({width:zoom?720:360,height:zoom?640:320,frame:false,transparent:true,alwaysOnTop:true,resizable:false,skipTaskbar:true,hasShadow:false,show:false,webPreferences:{preload:path.join(root,'preload.cjs'),sandbox:true,contextIsolation:true,nodeIntegration:false,webSecurity:true}});if(zoom)win.webContents.setZoomFactor(2);
 win.webContents.setWindowOpenHandler(()=>({action:'deny'}));win.webContents.on('will-navigate',e=>e.preventDefault());win.webContents.on('context-menu',()=>menu().popup({window:win}));win.on('closed',()=>app.quit());
 win.on('move',()=>{if(test)return;clearTimeout(saveTimer);saveTimer=setTimeout(()=>{if(win&&!win.isDestroyed()){const b=win.getBounds();fs.mkdirSync(path.dirname(position),{recursive:true});fs.writeFileSync(position,JSON.stringify({x:b.x,y:b.y}))}},160)});
 ipcMain.on('pet:ready',e=>{if(e.sender!==win.webContents)return;if(test){win.setAlwaysOnTop(true,'screen-saver');win.show();win.moveTop();win.focus()}else{win.showInactive();win.setAlwaysOnTop(true,'floating')}if(!preview)startInput()});
 const ico=nativeImage.createFromPath(path.join(root,'vienvicious_char_sheet.png')).crop({x:219,y:108,width:344,height:302});if(!ico.isEmpty()){tray=new Tray(ico.resize({width:24,height:24}));tray.setToolTip(test?'vienvicious pet test':'vienvicious pet');tray.on('click',()=>tray.popUpContextMenu(menu()));tray.on('right-click',()=>tray.popUpContextMenu(menu()))}
 if(test){const a=screen.getDisplayNearestPoint(screen.getCursorScreenPoint()).workArea;win.setPosition(a.x+Math.round((a.width-(zoom?720:360))/2),a.y+Math.round((a.height-(zoom?640:320))/2))}else if(!restoreWindow())placeSecondary();
 screen.on('display-removed',()=>{if(win&&!win.isDestroyed())placeSecondary()});
 await win.loadFile(path.join(root,'layered-test.html'),test?{query:{test:'1',blink:process.argv.includes('--blink-test')?'4':process.argv.includes('--blink-half')?'2':'0',pose:process.argv.includes('--pose-left')?'7':process.argv.includes('--pose-right')?'0':''}}:{});timer=setInterval(()=>{if(paused||preview)return;const p=screen.getCursorScreenPoint();send('motion:cursor',normalizeCursor(p,screen.getDisplayNearestPoint(p).bounds))},24);
}).catch(()=>app.quit());
app.on('before-quit',()=>{stopInput();clearInterval(timer);clearTimeout(saveTimer)});
