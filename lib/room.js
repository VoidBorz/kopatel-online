'use strict';
const vm=require('vm'),fs=require('fs'),path=require('path');
const CORE=fs.readFileSync(path.join(__dirname,'core.js'),'utf8');
const r2=v=>Math.round(v*100)/100;
const num=(v,lo,hi)=>Number.isFinite(v)?Math.max(lo,Math.min(hi,v)):null;
function mkEl(){const el={style:{},dataset:{},children:[],_html:'',textContent:'',value:'',width:300,height:200,
 classList:{add(){},remove(){},toggle(){},contains(){return false}},getContext(){return new Proxy({},{get(t,p){if(p==='createImageData')return(w,h)=>({data:new Uint8ClampedArray(w*h*4)});if(p==='createLinearGradient'||p==='createRadialGradient')return()=>({addColorStop(){}});return t[p]||(()=>{})},set(t,p,v){t[p]=v;return true}})},
 addEventListener(){},append(){},appendChild(x){return x},querySelector(){return null},querySelectorAll(){return[]},set innerHTML(v){el._html=v},get innerHTML(){return el._html}};return el}
class Room{
 constructor(meta,dir,manager){this.meta=meta;this.dir=dir;this.mgr=manager;this.players=new Map();this.inst=null;this.timer=null;this.nextId=1;this.idleSince=Date.now();this.chat=[];this.dirty=false;this.lastSave=Date.now();this.tickN=0;this.lastTick=Date.now()}
 file(){return path.join(this.dir,'worlds',this.meta.id+'.json')}
 ensure(){
  if(this.inst)return;
  const self=this,ns={players:this.players,cur:null,send:(p,m)=>self.sendTo(p,m),broadcast:m=>self.broadcast(m),count:()=>self.players.size};
  const ctx=vm.createContext({console:{log(){},warn(){},error:console.error},Math,Date,JSON,Object,Array,Set,Map,String,Number,Uint8Array,Uint16Array,Int16Array,Float32Array,Uint8ClampedArray,isNaN,parseInt,
   NETSERVER:ns,innerWidth:1280,innerHeight:720,performance:{now:()=>Date.now()},
   document:{getElementById:()=>mkEl(),createElement:()=>mkEl(),querySelectorAll:()=>[],addEventListener(){}},
   localStorage:{getItem:()=>null,setItem(){},removeItem(){}},addEventListener(){},requestAnimationFrame(){},setTimeout(){},clearTimeout(){},matchMedia:()=>({matches:false}),getComputedStyle:()=>({fontSize:'20px'})});
  ctx.window=ctx;
  vm.runInContext(CORE,ctx,{filename:'game-core.js'});
  this.inst=ns.api;
  let loaded=false;try{if(fs.existsSync(this.file())){this.inst.load(JSON.parse(fs.readFileSync(this.file(),'utf8')));loaded=true}}catch(e){console.error('Не удалось загрузить мир',this.meta.id,e.message)}
  if(!loaded){this.inst.newWorld(this.meta.seed,this.meta.mode,this.meta.diff);this.save()}
  this.lastTick=Date.now();this.timer=setInterval(()=>this.tick(),50);
 }
 stop(){if(this.timer){clearInterval(this.timer);this.timer=null}if(this.inst){this.save();this.inst=null}}
 save(){if(!this.inst)return;try{fs.mkdirSync(path.join(this.dir,'worlds'),{recursive:true});const tmp=this.file()+'.tmp';fs.writeFileSync(tmp,JSON.stringify(this.inst.dump()));fs.renameSync(tmp,this.file());this.dirty=false;this.lastSave=Date.now()}catch(e){console.error('Ошибка сохранения мира',e.message)}}
 sendTo(p,m){if(p&&p.ws)p.ws.send(JSON.stringify(m))}
 broadcast(m){const s=JSON.stringify(m);for(const p of this.players.values())if(p.ws)p.ws.send(s)}
 sys(msg,to){const m={t:'chat',sys:1,m:msg};if(to)this.sendTo(to,m);else this.broadcast(m)}
 level(p){return p.role==='dev'?2:(p.role==='mod'||p.acc.key===this.meta.owner)?1:0}
 tick(){
  if(!this.inst)return;const now=Date.now(),dt=Math.min(.12,(now-this.lastTick)/1000);this.lastTick=now;this.tickN++;
  const pl=[...this.players.values()].filter(p=>p.joined);
  try{this.inst.tick(dt,pl)}catch(e){console.error('Ошибка симуляции комнаты',this.meta.name,e.stack)}
  const ch=this.inst.flush();if(ch.length){this.dirty=true;for(let i=0;i<ch.length;i+=2500)this.broadcast({t:'b',c:ch.slice(i,i+2500)})}
  if(this.tickN%2==0&&pl.length){const list=pl.map(q=>[q.id,q.name,q.role,r2(q.x),r2(q.y),q.f,q.wk,q.mn,q.ac,Math.round(q.hp),q.dead?1:0]),clk=this.inst.clock();
   for(const p of pl)this.sendTo(p,{t:'s',p:list,m:this.inst.snap(p),ti:clk.t,d:clk.day,w:clk.weather})}
  if(this.tickN%40==0&&pl.length){const la=this.inst.lairList().map(l=>l.alive),k=la.map(v=>v?1:0).join('');if(k!==this.lastLairs){this.lastLairs=k;this.broadcast({t:'lairs',a:la})}}
  if(this.dirty&&now-this.lastSave>60000)this.save();
  if(!this.players.size&&now-this.idleSince>120000)this.stop();
 }
 join(ws,acc,char){
  this.ensure();
  const p={id:this.nextId++,name:acc.name,role:acc.role,ws,acc,x:0,y:0,vx:0,vy:0,f:1,wk:0,mn:0,ac:'',hp:100,dead:false,iv:0,joined:false,muted:false,bucket:60,bt:Date.now()};
  this.players.set(p.id,p);
  const w=this.inst.dump();
  this.sendTo(p,{t:'joined',you:p.id,role:p.role,room:{id:this.meta.id,name:this.meta.name,mode:this.meta.mode,diff:this.meta.diff,owner:this.meta.ownerName},world:w,char,chat:this.chat.slice(-25),lair:this.inst.lairList()});
  p.joined=true;this.idleSince=Date.now();this.sys('➕ '+p.name+' зашёл на сервер');return p}
 leave(p){if(!this.players.has(p.id))return;this.players.delete(p.id);p.joined=false;this.sys('➖ '+p.name+' вышел');if(!this.players.size){this.idleSince=Date.now();this.inst&&this.inst.reset();this.save()}}
 handle(p,m){
  const now=Date.now();p.bucket=Math.min(80,p.bucket+(now-p.bt)/1000*60);p.bt=now;
  switch(m.t){
   case'p':{const x=num(m.x,1,1199),y=num(m.y,-5,218);if(x===null||y===null)return;p.x=x;p.y=y;p.vx=num(m.vx,-60,60)||0;p.vy=num(m.vy,-60,60)||0;p.f=m.f<0?-1:1;p.wk=num(m.wk,0,1e6)||0;p.mn=m.mn?1:0;p.ac=typeof m.ac==='string'?m.ac.slice(0,2):'';p.hp=num(m.hp,0,100)??p.hp;p.dead=!!m.d;break}
   case'e':{if(p.bucket<1)return;p.bucket--;if(!this.inst.edit(p,m.i,m.j,m.b)){const i=m.i|0,j=m.j|0;if(i>0&&j>0&&i<1200&&j<220)this.sendTo(p,{t:'b',c:[[i,j,this.inst.cell(i,j)]]})}break}
   case'h':if(p.bucket>=1){p.bucket--;this.inst.hit(p,m.id|0,m.d,m.m,m.s)}break;
   case'chest':{const ok=this.inst.chest(p,m.i|0,m.j|0);this.sendTo(p,{t:ok?'chestok':'chestno',i:m.i|0,j:m.j|0});break}
   case'summon':if(!this.inst.summon(p,String(m.tp),m.x,m.y))this.sys('Босс уже существует',p);break;
   case'chat':this.onChat(p,String(m.m||''));break;
   case'cmd':this.command(p,String(m.c||''),Array.isArray(m.a)?m.a.slice(0,6):[]);break;
   case'save':this.mgr.saveChar(p,this.meta.id,m.data);break;
   case'hcdead':this.mgr.wipeChar(p,this.meta.id);this.sendTo(p,{t:'kick',m:'Хардкор: ваш персонаж погиб и удалён.'});this.mgr.leaveRoom(p.ws);break;
   case'ping':this.sendTo(p,{t:'pong',ts:m.ts});break;
  }
 }
 onChat(p,text){text=text.replace(/[\u0000-\u001f]/g,' ').trim().slice(0,200);if(!text)return;
  if(text[0]==='/'){const parts=text.slice(1).split(/\s+/);this.command(p,parts[0].toLowerCase(),parts.slice(1));return}
  if(p.muted){this.sys('Вы заглушены',p);return}
  const m={t:'chat',id:p.id,n:p.name,r:p.role,m:text};this.chat.push(m);if(this.chat.length>60)this.chat.shift();this.broadcast(m)}
 find(name){name=String(name||'').toLowerCase();for(const q of this.players.values())if(q.name.toLowerCase()===name)return q;return null}
 command(p,c,a){
  const L=this.level(p),deny=()=>this.sys('Недостаточно прав для команды /'+c,p),inst=this.inst;
  switch(c){
   case'help':this.sys('Команды: /players /tp ник /time день|ночь|утро|вечер /weather clear|rain /kick ник /mute ник /killmobs /say текст /save'+(L>=2?' /give предмет число [ник] /spawn моб [число] /boss тип /heal [ник] /ban ник /unban ник /role ник dev|mod|player /tpxy x y':''),p);break;
   case'players':this.sys('Онлайн ('+this.players.size+'): '+[...this.players.values()].map(q=>q.name+(q.role==='dev'?' ★':q.role==='mod'?' ◆':'')).join(', '),p);break;
   case'time':{if(L<1)return deny();const v=({'утро':0,'день':.25,'вечер':.45,'ночь':.75,'day':.25,'night':.75,'morning':0,'evening':.45})[String(a[0]||'').toLowerCase()];const n=v!==undefined?v:parseFloat(a[0]);if(!Number.isFinite(n))return this.sys('/time день|ночь|утро|вечер|0..1',p);inst.setTime(n);this.sys(p.name+' изменил время',null);break}
   case'weather':{if(L<1)return deny();const w=String(a[0]||'').toLowerCase();inst.setWeather(w==='rain'||w==='дождь'||w==='1');this.sys(p.name+' изменил погоду');break}
   case'kick':{if(L<1)return deny();const q=this.find(a[0]);if(!q)return this.sys('Игрок не найден',p);if(q.role==='dev'&&p.role!=='dev')return deny();this.sendTo(q,{t:'kick',m:'Вас выгнал '+p.name});this.mgr.leaveRoom(q.ws);this.sys(q.name+' выгнан');break}
   case'mute':{if(L<1)return deny();const q=this.find(a[0]);if(!q)return this.sys('Игрок не найден',p);q.muted=!q.muted;this.sys(q.name+(q.muted?' заглушен':' снова может писать'));break}
   case'say':{if(L<1)return deny();this.broadcast({t:'chat',sys:1,m:'📢 '+a.join(' ').slice(0,200)});break}
   case'killmobs':{if(L<1)return deny();this.sys('Убито существ: '+inst.killMobs());break}
   case'save':{if(L<1)return deny();this.save();this.sys('Мир сохранён',p);break}
   case'tp':{if(L<1)return deny();const q=this.find(a[0]);if(!q)return this.sys('Игрок не найден',p);this.sendTo(p,{t:'tp',x:q.x,y:q.y});break}
   case'tpxy':{if(L<2)return deny();const x=+a[0],y=+a[1];if(!Number.isFinite(x)||!Number.isFinite(y))return;this.sendTo(p,{t:'tp',x:Math.max(2,Math.min(1198,x)),y:Math.max(2,Math.min(215,y))});break}
   case'give':{if(L<2)return deny();const k=inst.itemKey(/^\d+$/.test(a[0]||'')?+a[0]:a[0]);const n=Math.max(1,Math.min(9999,parseInt(a[1])||1));const q=a[2]?this.find(a[2]):p;if(k===null||!q)return this.sys('Неизвестный предмет или игрок',p);this.sendTo(q,{t:'loot',k,n,q:0});this.sys('Выдано '+n+' × '+a[0]+' → '+q.name,p);break}
   case'spawn':{if(L<2)return deny();const tp=a[0],n=Math.max(1,Math.min(20,parseInt(a[1])||1));if(!inst.mobTypes().includes(tp))return this.sys('Типы: '+inst.mobTypes().join(', '),p);for(let i=0;i<n;i++)inst.spawnMob(p,tp,p.x+(Math.random()-.5)*8,p.y-2);break}
   case'boss':{if(L<2)return deny();if(!inst.summon(p,a[0],p.x+6,p.y-5))this.sys('Босс уже есть или неверный тип',p);break}
   case'heal':{if(L<2)return deny();const q=a[0]?this.find(a[0]):p;if(!q)return;this.sendTo(q,{t:'heal'});break}
   case'ban':case'unban':{if(L<2)return deny();const r=this.mgr.setBan(a[0],c==='ban',p);this.sys(r,p);if(c==='ban'){const q=this.find(a[0]);if(q){this.sendTo(q,{t:'kick',m:'Вы забанены'});this.mgr.leaveRoom(q.ws)}}break}
   case'role':{if(L<2)return deny();this.sys(this.mgr.setRole(a[0],a[1],p),p);break}
   default:this.sys('Неизвестная команда. /help',p)}
 }
}
module.exports={Room};
