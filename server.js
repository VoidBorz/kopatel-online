'use strict';
/*  КОПАТЕЛЬ ONLINE — сервер.  Запуск:  node server.js   (нужен только Node.js 18+) */
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto'),os=require('os');
const {attach}=require('./lib/ws'),{Room}=require('./lib/room');
const ROOT=__dirname,CFG_FILE=path.join(ROOT,'config.json');
let cfg={port:3000,host:'0.0.0.0',devUser:'Dev',devPassword:'',allowRegistration:true,maxRoomsPerUser:3,maxPlayersPerRoom:16,dataDir:'data',motd:'Добро пожаловать в Копатель Online!'};
try{Object.assign(cfg,JSON.parse(fs.readFileSync(CFG_FILE,'utf8')))}catch(e){console.log('config.json не найден — использую значения по умолчанию')}
if(!cfg.devPassword){cfg.devPassword=crypto.randomBytes(6).toString('hex');try{fs.writeFileSync(CFG_FILE,JSON.stringify(cfg,null,2))}catch(e){}console.log('Создан пароль разработчика:',cfg.devPassword)}
if(process.env.PORT)cfg.port=+process.env.PORT;
const DATA=path.resolve(ROOT,cfg.dataDir);fs.mkdirSync(path.join(DATA,'worlds'),{recursive:true});
const PUB=path.join(ROOT,'public');
/* ---------- аккаунты ---------- */
const ACC_FILE=path.join(DATA,'accounts.json'),ROOM_FILE=path.join(DATA,'rooms.json');
let db={users:{},sessions:{}};try{db=JSON.parse(fs.readFileSync(ACC_FILE,'utf8'))}catch(e){}
db.users=db.users||{};db.sessions=db.sessions||{};
let dbDirty=false;const markDb=()=>{dbDirty=true};
function writeJson(file,obj){const tmp=file+'.tmp';fs.writeFileSync(tmp,JSON.stringify(obj));fs.renameSync(tmp,file)}
setInterval(()=>{if(dbDirty){try{writeJson(ACC_FILE,db);dbDirty=false}catch(e){console.error('Ошибка записи аккаунтов',e.message)}}},4000);
const hashPass=(pass,salt)=>crypto.scryptSync(String(pass),salt,32).toString('hex');
const same=(a,b)=>{const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&crypto.timingSafeEqual(x,y)};
function makeAcc(name,pass,role){const salt=crypto.randomBytes(16).toString('hex');return{name,key:name.toLowerCase(),salt,hash:hashPass(pass,salt),role,created:Date.now(),banned:false,chars:{}}}
function ensureDev(){const key=cfg.devUser.toLowerCase();let a=db.users[key];
 if(!a){a=db.users[key]=makeAcc(cfg.devUser,cfg.devPassword,'dev');console.log('Создан аккаунт разработчика:',cfg.devUser);markDb()}
 else{if(a.role!=='dev'){a.role='dev';markDb()}if(!same(a.hash,hashPass(cfg.devPassword,a.salt))){a.salt=crypto.randomBytes(16).toString('hex');a.hash=hashPass(cfg.devPassword,a.salt);console.log('Пароль разработчика обновлён из config.json');markDb()}a.banned=false}}
ensureDev();
const NAME_RE=/^[A-Za-zА-Яа-яЁё0-9_]{3,16}$/u;
const fails=new Map();
function tooMany(ip){const f=fails.get(ip);return f&&f.n>=8&&Date.now()-f.t<60000}
function fail(ip){const f=fails.get(ip)||{n:0,t:0};if(Date.now()-f.t>60000)f.n=0;f.n++;f.t=Date.now();fails.set(ip,f)}
function newToken(acc){const tok=crypto.randomBytes(24).toString('hex');db.sessions[tok]={key:acc.key,exp:Date.now()+30*864e5};markDb();return tok}
function authReply(ws,acc,token){ws.acc=acc;ws.send(JSON.stringify({t:'auth',ok:true,user:{name:acc.name,role:acc.role,token},motd:cfg.motd}))}
/* ---------- комнаты ---------- */
let metas=[];try{metas=JSON.parse(fs.readFileSync(ROOM_FILE,'utf8'))}catch(e){}
const rooms=new Map();
const mgr={
 saveChar(p,roomId,d){if(!d||typeof d!=='object')return;const inv={};let n=0;if(d.inv&&typeof d.inv==='object')for(const k of Object.keys(d.inv)){if(++n>600)break;const v=+d.inv[k];if(Number.isFinite(v)&&v>0&&/^[A-Za-z0-9_]{1,12}$/.test(k))inv[k]=Math.min(999999,Math.floor(v))}
  const hb=Array.isArray(d.hb)?d.hb.slice(0,10).map(v=>(typeof v==='number'||typeof v==='string'&&/^[A-Za-z0-9_]{1,12}$/.test(v))?v:null):[];
  const c=(v,lo,hi,def)=>Number.isFinite(+v)?Math.max(lo,Math.min(hi,+v)):def;
  p.acc.chars[roomId]={inv,hb,hp:c(d.hp,1,100,100),food:c(d.food,0,100,100),x:c(d.x,1,1199,600),y:c(d.y,-5,218,50),sp:c(d.sp,1,1199,600),spy:c(d.spy,0,218,0)};markDb()},
 wipeChar(p,roomId){delete p.acc.chars[roomId];markDb()},
 leaveRoom(ws){const r=ws.room,p=ws.player;ws.room=null;ws.player=null;if(r&&p)r.leave(p)},
 setBan(name,flag,by){const a=db.users[String(name||'').toLowerCase()];if(!a)return'Аккаунт не найден';if(a.role==='dev')return'Нельзя банить разработчика';a.banned=flag;markDb();return a.name+(flag?' забанен':' разбанен')},
 setRole(name,role,by){const a=db.users[String(name||'').toLowerCase()];if(!a)return'Аккаунт не найден';if(a.key===cfg.devUser.toLowerCase())return'Роль главного разработчика менять нельзя';if(!['player','mod','dev'].includes(role))return'Роли: player, mod, dev';a.role=role;markDb();for(const r of rooms.values())for(const p of r.players.values())if(p.acc===a){p.role=role;p.ws.send(JSON.stringify({t:'role',role}))}return a.name+' → '+role}
};
function saveRooms(){try{writeJson(ROOM_FILE,metas)}catch(e){console.error(e.message)}}
function getRoom(id){let r=rooms.get(id);if(!r){const m=metas.find(q=>q.id===id);if(!m)return null;r=new Room(m,DATA,mgr);rooms.set(id,r)}return r}
if(!metas.length){metas.push({id:'main',name:'Главный сервер',owner:cfg.devUser.toLowerCase(),ownerName:cfg.devUser,seed:'kopatel',mode:'survival',diff:1,max:cfg.maxPlayersPerRoom,pass:null,official:true,created:Date.now()});saveRooms()}
const roomList=()=>metas.map(m=>{const r=rooms.get(m.id);return{id:m.id,name:m.name,owner:m.ownerName,mode:m.mode,diff:m.diff,max:m.max,n:r?r.players.size:0,locked:!!m.pass,official:!!m.official}});
/* ---------- HTTP ---------- */
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.ico':'image/x-icon','.json':'application/json','.txt':'text/plain; charset=utf-8'};
const server=http.createServer((req,res)=>{
 let u=decodeURIComponent((req.url||'/').split('?')[0]);
 if(u==='/api/status'){res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify({game:'kopatel-online',rooms:metas.length,players:[...rooms.values()].reduce((s,r)=>s+r.players.size,0)}));return}
 if(u==='/')u='/index.html';
 const f=path.normalize(path.join(PUB,u));
 if(!f.startsWith(PUB)){res.writeHead(403);res.end('403');return}
 fs.readFile(f,(err,buf)=>{if(err){res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'});res.end('Не найдено');return}
  res.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream','Cache-Control':'no-cache'});res.end(buf)})});
/* ---------- WebSocket ---------- */
const conns=new Set();
attach(server,'/ws',(ws,req)=>{
 ws.ip=String(req.headers['x-forwarded-for']||req.socket.remoteAddress||'').split(',')[0].trim();ws.alive=true;ws.acc=null;ws.room=null;ws.player=null;conns.add(ws);
 const out=o=>ws.send(JSON.stringify(o));
 ws.on('pong',()=>{ws.alive=true});
 ws.on('close',()=>{conns.delete(ws);mgr.leaveRoom(ws)});
 ws.on('message',raw=>{let m;try{m=JSON.parse(raw)}catch(e){return}if(!m||typeof m.t!=='string')return;
  try{onMessage(ws,m,out)}catch(e){console.error('Ошибка обработки сообщения',m.t,e.stack)}});
});
function kickOther(acc,except){for(const c of conns)if(c!==except&&c.acc===acc){try{c.send(JSON.stringify({t:'kick',m:'Вы зашли с другого устройства'}))}catch(e){}mgr.leaveRoom(c);c.acc=null}}
function onMessage(ws,m,out){
 if(m.t==='register'||m.t==='login'){
  if(tooMany(ws.ip))return out({t:'auth',ok:false,err:'Слишком много попыток, подождите минуту'});
  const name=String(m.user||'').trim(),pass=String(m.pass||''),key=name.toLowerCase();
  if(m.t==='register'){
   if(!cfg.allowRegistration)return out({t:'auth',ok:false,err:'Регистрация отключена'});
   if(!NAME_RE.test(name))return out({t:'auth',ok:false,err:'Ник: 3–16 символов, буквы/цифры/_'});
   if(pass.length<4||pass.length>64)return out({t:'auth',ok:false,err:'Пароль: от 4 символов'});
   if(db.users[key])return out({t:'auth',ok:false,err:'Такой ник уже занят'});
   const acc=db.users[key]=makeAcc(name,pass,'player');markDb();kickOther(acc,ws);return authReply(ws,acc,newToken(acc))}
  const acc=db.users[key];
  if(!acc||!same(acc.hash,hashPass(pass,acc.salt))){fail(ws.ip);return out({t:'auth',ok:false,err:'Неверный ник или пароль'})}
  if(acc.banned)return out({t:'auth',ok:false,err:'Аккаунт заблокирован'});
  kickOther(acc,ws);return authReply(ws,acc,newToken(acc))}
 if(m.t==='token'){const s=db.sessions[String(m.token||'')];if(!s||s.exp<Date.now()){return out({t:'auth',ok:false,err:'',silent:1})}
  const acc=db.users[s.key];if(!acc||acc.banned)return out({t:'auth',ok:false,err:'Аккаунт недоступен'});kickOther(acc,ws);return authReply(ws,acc,String(m.token))}
 if(m.t==='ping')return out({t:'pong',ts:m.ts});
 if(!ws.acc)return out({t:'auth',ok:false,err:'Нужно войти',silent:1});
 if(ws.room&&ws.player&&!['leave','logout','rooms','create','join','delroom'].includes(m.t))return ws.room.handle(ws.player,m);
 switch(m.t){
  case'rooms':return out({t:'rooms',list:roomList()});
  case'logout':{mgr.leaveRoom(ws);if(m.token)delete db.sessions[String(m.token)];markDb();ws.acc=null;return out({t:'loggedout'})}
  case'leave':{mgr.leaveRoom(ws);return out({t:'left'})}
  case'create':{
   const acc=ws.acc,name=String(m.name||'').trim().slice(0,24),seed=String(m.seed||'').trim().slice(0,24),mode=['survival','creative','hardcore'].includes(m.mode)?m.mode:'survival',diff=[0,1,2].includes(m.diff)?m.diff:1;
   const max=Math.max(2,Math.min(cfg.maxPlayersPerRoom,parseInt(m.max)||8)),pass=String(m.pass||'').slice(0,32);
   if(name.length<3)return out({t:'err',m:'Название: от 3 символов'});
   const mine=metas.filter(r=>r.owner===acc.key&&!r.official).length;if(acc.role!=='dev'&&mine>=cfg.maxRoomsPerUser)return out({t:'err',m:'Лимит серверов на аккаунт: '+cfg.maxRoomsPerUser});
   if(metas.some(r=>r.name.toLowerCase()===name.toLowerCase()))return out({t:'err',m:'Сервер с таким названием уже есть'});
   const meta={id:crypto.randomBytes(4).toString('hex'),name,owner:acc.key,ownerName:acc.name,seed:seed||String(Math.floor(Math.random()*1e9)),mode,diff,max,pass:null,official:false,created:Date.now()};
   if(pass){const salt=crypto.randomBytes(8).toString('hex');meta.pass={salt,hash:hashPass(pass,salt)}}
   metas.push(meta);saveRooms();console.log('Новый сервер:',name,'от',acc.name);return out({t:'created',id:meta.id,list:roomList()})}
  case'delroom':{const meta=metas.find(r=>r.id===m.id);if(!meta)return out({t:'err',m:'Сервер не найден'});if(ws.acc.role!=='dev'&&meta.owner!==ws.acc.key)return out({t:'err',m:'Нет прав'});if(meta.official&&ws.acc.role!=='dev')return out({t:'err',m:'Нет прав'});
   const r=rooms.get(meta.id);if(r){for(const p of [...r.players.values()]){p.ws.send(JSON.stringify({t:'kick',m:'Сервер удалён'}));mgr.leaveRoom(p.ws)}r.stop();rooms.delete(meta.id)}
   metas=metas.filter(q=>q.id!==meta.id);saveRooms();try{fs.unlinkSync(path.join(DATA,'worlds',meta.id+'.json'))}catch(e){}return out({t:'rooms',list:roomList()})}
  case'join':{
   const r=getRoom(String(m.id||''));if(!r)return out({t:'err',m:'Сервер не найден'});
   if(r.meta.pass&&!(ws.acc.role==='dev'||ws.acc.key===r.meta.owner||(m.pass&&same(r.meta.pass.hash,hashPass(String(m.pass),r.meta.pass.salt)))))return out({t:'err',m:'Неверный пароль сервера',pass:1});
   if(r.players.size>=r.meta.max)return out({t:'err',m:'Сервер заполнен'});
   mgr.leaveRoom(ws);
   const p=r.join(ws,ws.acc,ws.acc.chars[r.meta.id]||null);ws.room=r;ws.player=p;console.log(ws.acc.name,'→',r.meta.name);return}
 }
}
setInterval(()=>{for(const c of conns){if(!c.alive){c.terminate();continue}c.alive=false;c.ping()}},20000);
function shutdown(){console.log('\nСохранение…');for(const r of rooms.values())r.stop();try{writeJson(ACC_FILE,db)}catch(e){}saveRooms();process.exit(0)}
process.on('SIGINT',shutdown);process.on('SIGTERM',shutdown);
process.on('uncaughtException',e=>console.error('Необработанная ошибка:',e.stack));
server.listen(cfg.port,cfg.host,()=>{
 console.log('\n  ⛏  КОПАТЕЛЬ ONLINE запущен');
 console.log('  Локально:  http://localhost:'+cfg.port);
 const ips=[];for(const l of Object.values(os.networkInterfaces()))for(const i of l||[])if(i.family==='IPv4'&&!i.internal)ips.push(i.address);
 ips.forEach(ip=>console.log('  По сети:   http://'+ip+':'+cfg.port));
 console.log('  Аккаунт разработчика: '+cfg.devUser+' / (пароль в config.json)\n');
});
