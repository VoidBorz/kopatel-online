'use strict';
const cv=document.getElementById('c'),x=cv.getContext('2d');
let w,h,T=32;
function rs(){cv.width=w=innerWidth;cv.height=h=innerHeight;T=Math.max(24,Math.min(40,Math.round(h/22)));x.imageSmoothingEnabled=false}
addEventListener('resize',rs);rs();
const SRVMODE=typeof NETSERVER!=='undefined';let ONLINE=false,typingChat=false,MOBID=0;
const NETH={edit(){},hit(){},chest(){},summon(){},hcdead(){},pause(){},menu(){}};
const DEV={god:false,fly:false,noclip:false,speed:1,instant:false,inf:false};
const LOGO=typeof LOGOSVG!=='undefined'?LOGOSVG:'<h1>КОПАТЕЛЬ</h1>';
const W=1200,H=220,SURF=64,HELL=H-30,SEA=SURF+8;
let sd=11;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
/* ---------- реестр блоков ---------- */
const B=[null],ID={};
function def(k,n,c,hd,o){B.push(Object.assign({k,n,c,h:hd},o||{}));return ID[k]=B.length-1}
const lg2=a=>a.map(q=>Math.min(255,q+45));
def('grass','Трава',[90,168,74],.5,{t:'g',base:'dirt'});
def('dirt','Земля',[138,90,56],.5);
def('stone','Камень',[125,129,137],1.1);
def('log','Бревно',[122,82,48],.8,{t:'l',ns:1});
def('leaves','Листва',[63,143,58],.25,{t:'lf',ns:1});
def('coal','Уголь',[125,129,137],1.3,{t:'o',o:[30,32,38]});
def('iron','Железо',[125,129,137],1.7,{t:'o',o:[222,168,128]});
def('gold','Золото',[125,129,137],2.2,{t:'o',o:[247,214,74]});
def('plank','Доски',[194,138,79],.6,{t:'p'});
def('bedrock','Коренная порода',[40,42,50],99);
def('sand','Песок',[222,202,134],.4);
def('sandstone','Песчаник',[196,170,104],.8);
def('cactus','Кактус',[70,140,70],.3);
def('snow','Снег',[236,242,250],.4);
def('ice','Лёд',[160,208,240],.7);
def('ash','Пепел',[70,60,64],1);
def('hell','Адский камень',[110,40,30],3,{t:'o',o:[255,140,40],ob:1,light:3});
def('copper','Медь',[125,129,137],1.2,{t:'o',o:[208,120,70]});
def('silver','Серебро',[125,129,137],1.9,{t:'o',o:[200,215,235]});
def('diamond','Алмаз',[125,129,137],2.6,{t:'o',o:[90,230,240]});
def('pine','Хвоя',[44,110,80],.25,{t:'lf',ns:1});
def('torch','Факел',[255,176,46],.1,{ns:1,tr:1,light:8,fn:(g,fr)=>{fr(7,6,2,10,'#6b4a2a');fr(6,2,4,5,'#ffb02e');fr(7,3,2,3,'#fff3a0')}});
def('glass','Стекло',[190,225,255],.3,{tr:1,fn:(g,fr)=>{fr(0,0,16,16,'rgba(190,225,255,.28)');fr(0,0,16,1,'rgba(255,255,255,.6)');fr(0,0,1,16,'rgba(255,255,255,.6)');fr(3,3,3,1,'rgba(255,255,255,.7)');fr(3,3,1,3,'rgba(255,255,255,.7)')}});
def('brick','Кирпич',[168,71,58],1,{t:'b',mort:[217,199,184]});
def('mud','Грязь',[90,67,50],.5);
def('jgrass','Джунглевая трава',[46,138,58],.5,{t:'g',base:'mud'});
def('rsand','Красный песок',[201,112,58],.4);
def('rsandstone','Красный песчаник',[168,85,44],.8);
def('mgrass','Грибная трава',[106,90,205],.5,{t:'g',base:'dirt'});
def('stem','Ножка гриба',[232,220,200],.4,{ns:1});
def('cap','Шляпка гриба',[217,69,58],.4,{ns:1,t:'cap',light:2});
def('crystal','Кристалл',[150,90,220],1.5,{t:'o',o:[230,180,255],ob:1,light:3});
def('cloud','Облако',[244,248,255],.3);
/* новые природные блоки */
def('water','Вода',[50,110,220],0,{liq:1,ns:1,tr:1});
def('lava','Лава',[255,110,20],0,{liq:2,ns:1,tr:1,light:6});
def('obsidian','Обсидиан',[40,28,60],4);
def('gravel','Гравий',[130,125,120],.5);
def('clay','Глина',[170,150,140],.5);
def('marble','Мрамор',[225,225,230],1.1,{t:'mb'});
def('granite','Гранит',[110,80,80],1.2);
def('slate','Сланец',[70,78,95],1.3);
def('basalt','Базальт',[55,55,62],1.5);
def('terrar','Красная терракота',[170,80,60],.9);
def('terray','Жёлтая терракота',[200,150,70],.9);
def('terraw','Белая терракота',[205,190,175],.9);
def('web','Паутина',[230,230,235],.1,{ns:1,tr:1,fn:(g,fr)=>{g.strokeStyle='rgba(235,235,240,.85)';g.lineWidth=1;g.beginPath();g.moveTo(0,0);g.lineTo(16,16);g.moveTo(16,0);g.lineTo(0,16);g.moveTo(8,0);g.lineTo(8,16);g.moveTo(0,8);g.lineTo(16,8);g.stroke()}});
def('hay','Сено',[210,180,70],.4);
def('blog','Берёзовое бревно',[225,222,210],.8,{t:'l',ns:1});
def('bleaf','Берёзовая листва',[120,170,70],.25,{t:'lf',ns:1});
def('plog','Сосновое бревно',[96,66,44],.8,{t:'l',ns:1});
def('jlog','Джунглевое бревно',[84,70,40],.8,{t:'l',ns:1});
/* руды и самоцветы */
const ST=[125,129,137];
def('tin','Олово',ST,1.4,{t:'o',o:[190,205,215]});
def('lead','Свинец',ST,1.7,{t:'o',o:[95,100,140]});
def('platinum','Платина',ST,2.4,{t:'o',o:[150,205,255]});
def('cobalt','Кобальт',ST,2.8,{t:'o',o:[40,90,205]});
def('mithril','Мифрил',ST,3.2,{t:'o',o:[90,225,130]});
def('titanium','Титан',ST,3.6,{t:'o',o:[130,140,165]});
def('luminite','Люминит',ST,4.2,{t:'o',o:[200,255,240],light:4});
def('ruby','Рубин',ST,1.9,{t:'o',o:[230,40,70],light:2});
def('sapphire','Сапфир',ST,1.9,{t:'o',o:[50,90,230],light:2});
def('emerald','Изумруд',ST,1.9,{t:'o',o:[40,200,90],light:2});
def('amethyst','Аметист',ST,1.8,{t:'o',o:[170,90,230],light:2});
def('topaz','Топаз',ST,1.8,{t:'o',o:[240,200,60],light:2});
def('bplank','Берёзовые доски',[225,205,150],.6,{t:'p'});
def('pplank','Сосновые доски',[150,100,70],.6,{t:'p'});
def('jplank','Джунглевые доски',[150,120,60],.6,{t:'p'});
/* цветные блоки */
const COL=[['серый',[128,128,134],'stone'],['красный',[190,60,52],'terrar'],['синий',[60,100,200],'ice'],['зелёный',[70,150,70],'cactus'],['золотой',[230,190,70],'gold'],['розовый',[230,130,170],'cap'],['фиолетовый',[130,80,180],'crystal'],['чёрный',[40,40,48],'coal'],['белый',[235,235,240],'snow'],['оранжевый',[230,130,50],'terray'],['бирюзовый',[60,180,180],'cloud'],['коричневый',[120,80,50],'mud']];
COL.forEach(([n,c],i)=>def('cb'+i,'Кирпич: '+n,c,1,{t:'b',mort:lg2(c)}));
COL.forEach(([n,c],i)=>def('wl'+i,'Шерсть: '+n,c,.3,{t:'w'}));
COL.slice(0,8).forEach(([n,c],i)=>def('gl'+i,'Стекло: '+n,c,.3,{t:'gc',tr:1}));
['copper','iron','silver','gold','diamond','platinum','cobalt','mithril','titanium','luminite','hell'].forEach(k=>{const b=B[ID[k]];def('mb_'+k,'Блок: '+b.n.toLowerCase(),b.o||b.c,2,{t:'m'})});
['ruby','sapphire','emerald','amethyst','topaz'].forEach(k=>{const b=B[ID[k]];def('gb_'+k,'Блок: '+b.n.toLowerCase(),b.o,2,{t:'m',light:3})});
/* мебель и станции */
const F=(k,n,hd,fn,o)=>def(k,n,[160,110,60],hd,Object.assign({ns:1,tr:1,fn},o||{}));
F('bench','Верстак',.6,(g,fr)=>{fr(1,8,14,3,'#a8743a');fr(1,11,2,5,'#7a4f26');fr(13,11,2,5,'#7a4f26');fr(3,5,3,3,'#888');fr(9,6,4,2,'#bbb')});
F('furnace','Печь',.9,(g,fr)=>{fr(1,3,14,13,'#6d6d75');fr(2,4,12,11,'#4a4a52');fr(4,8,8,6,'#1a1a1a');fr(5,10,6,3,'#ff8a1c');fr(6,11,4,2,'#ffe27a')},{light:4});
F('anvil','Наковальня',.9,(g,fr)=>{fr(2,4,12,3,'#7c8088');fr(4,7,8,3,'#6a6e76');fr(5,10,6,2,'#5a5e66');fr(3,12,10,3,'#4a4e56');fr(0,5,3,2,'#7c8088')});
F('table','Стол',.6,(g,fr)=>{fr(1,7,14,2,'#b27a3e');fr(2,9,2,7,'#8a5a2a');fr(12,9,2,7,'#8a5a2a')});
F('chair','Стул',.6,(g,fr)=>{fr(3,2,2,13,'#8a5a2a');fr(3,9,9,2,'#b27a3e');fr(10,11,2,5,'#8a5a2a');fr(3,11,2,5,'#8a5a2a')});
F('bed','Кровать',.6,(g,fr)=>{fr(0,10,16,3,'#8a5a2a');fr(1,7,14,3,'#e8e0cf');fr(1,7,5,3,'#c8c0b0');fr(0,13,2,3,'#6a4420');fr(14,13,2,3,'#6a4420');fr(6,7,9,3,'#c24a4a')});
F('chest','Сундук',.8,(g,fr)=>{fr(1,6,14,9,'#9a6a32');fr(1,6,14,3,'#b88444');fr(1,9,14,1,'#5a3a18');fr(7,8,2,3,'#f0c040')});
F('chesto','Открытый сундук',.8,(g,fr)=>{fr(1,9,14,6,'#9a6a32');fr(1,3,14,4,'#b88444');fr(3,9,10,3,'#2a1a0a');fr(5,10,3,2,'#f0c040')});
F('shelf','Книжная полка',.6,(g,fr)=>{fr(0,0,16,16,'#8a5a2a');fr(1,1,14,6,'#5a3a18');fr(1,9,14,6,'#5a3a18');const a=['#c33','#38c','#3a5','#cb3','#83c'];for(let i=0;i<5;i++){fr(2+i*3,2,2,5,a[i]);fr(2+i*3,10,2,5,a[4-i])}});
F('lamp','Лампа',.3,(g,fr)=>{fr(7,0,2,5,'#444');fr(4,5,8,6,'#ffe27a');fr(5,6,6,4,'#fff6c0');fr(6,11,4,2,'#444')},{light:10});
F('chand','Люстра',.4,(g,fr)=>{fr(7,0,2,3,'#444');fr(1,3,14,2,'#b9922e');for(let i=0;i<4;i++)fr(2+i*4,5,2,3,'#ffd34a')},{light:9});
F('clock','Часы',.5,(g,fr)=>{fr(5,0,6,16,'#7a4a22');fr(6,1,4,6,'#f0e6c8');fr(7,3,1,3,'#222');fr(7,3,3,1,'#222');fr(6,10,4,4,'#c9a24a')});
F('paint1','Картина: горы',.3,(g,fr)=>{fr(1,2,14,12,'#7a4a22');fr(2,3,12,10,'#6ab0e0');fr(2,9,12,4,'#4a8a3a');fr(10,4,3,3,'#ffe27a')});
F('paint2','Картина: закат',.3,(g,fr)=>{fr(1,2,14,12,'#7a4a22');fr(2,3,12,10,'#e8884a');fr(2,9,12,4,'#2a3a5a');fr(6,6,4,4,'#ffd34a')});
F('paint3','Картина: ночь',.3,(g,fr)=>{fr(1,2,14,12,'#7a4a22');fr(2,3,12,10,'#1a2250');fr(2,10,12,3,'#1a3a2a');fr(10,4,3,3,'#e6ecf7');fr(4,5,1,1,'#fff');fr(6,7,1,1,'#fff')});
COL.slice(0,6).forEach(([n,c],i)=>F('ban'+i,'Флаг: '+n,.3,(g,fr)=>{const s='rgb('+c+')';fr(4,0,8,2,'#888');fr(5,2,6,11,s);fr(5,13,2,3,s);fr(9,13,2,3,s);fr(7,5,2,3,'#fff')}));
F('pot','Горшок',.3,(g,fr)=>{fr(4,6,8,9,'#a8573a');fr(3,5,10,2,'#c46a48');fr(7,1,2,5,'#3a8a3a');fr(5,2,2,3,'#3a8a3a');fr(9,2,2,3,'#3a8a3a')});
F('statue','Статуя',.9,(g,fr)=>{fr(5,1,6,4,'#aaa');fr(4,5,8,6,'#999');fr(3,11,10,4,'#777')});
F('sign','Табличка',.3,(g,fr)=>{fr(2,2,12,7,'#a8743a');fr(7,9,2,7,'#6a4420');fr(4,4,8,1,'#5a3a18');fr(4,6,6,1,'#5a3a18')});
F('ladder','Лестница',.3,(g,fr)=>{fr(3,0,2,16,'#8a5a2a');fr(11,0,2,16,'#8a5a2a');for(let i=0;i<4;i++)fr(3,2+i*4,10,2,'#a8743a')},{cl:1});
const NB=B.length;
const NS=new Uint8Array(NB),LIQ=new Uint8Array(NB),LGT=new Uint8Array(NB),CLB=new Uint8Array(NB),TR=new Uint8Array(NB),ROCK=new Uint8Array(NB);
for(let i=1;i<NB;i++){const b=B[i];NS[i]=b.ns?1:0;LIQ[i]=b.liq||0;LGT[i]=b.light||0;CLB[i]=b.cl?1:0;TR[i]=b.tr?1:0}
const {grass,dirt,stone,log,leaves,coal,iron,gold,plank,bedrock,sand,sandstone,cactus,snow,ice,ash,hell,copper,silver,diamond,pine,torch,glass,brick,mud,jgrass,rsand,rsandstone,mgrass,stem,cap,crystal,cloud,water,lava,obsidian,gravel,clay,marble,granite,slate,basalt,terrar,terray,terraw,web,hay,blog,bleaf,plog,jlog,tin,lead,platinum,cobalt,mithril,titanium,luminite,ruby,sapphire,emerald,amethyst,topaz,bplank,pplank,jplank,bench,furnace,anvil,table,chair,bed,chest,chesto,shelf,lamp,chand,clock,paint1,paint2,paint3,pot,statue,sign,ladder}=ID;
[stone,granite,marble,slate,basalt,sandstone,rsandstone].forEach(b=>ROCK[b]=1);
/* ---------- текстуры ---------- */
let tsd=5;const trnd=()=>{tsd=(tsd*16807)%2147483647;return tsd/2147483647};
const A=[];
function mkTile(id){const b=B[id],c=document.createElement('canvas');c.width=c.height=16;const g=c.getContext('2d');
 const cl=a=>'rgb('+a.map(Math.round)+')',sh=(a,d)=>a.map(q=>Math.max(0,Math.min(255,q+d)));
 const px=(i,j,a)=>{g.fillStyle=cl(a);g.fillRect(i,j,1,1)},fr=(i,j,w2,h2,s)=>{g.fillStyle=s;g.fillRect(i,j,w2,h2)};
 if(b.fn){b.fn(g,fr);return c}
 const t=b.t||'n';
 if(t=='gc'){g.fillStyle='rgba('+b.c+',.4)';g.fillRect(0,0,16,16);g.fillStyle='rgba(255,255,255,.55)';g.fillRect(0,0,16,1);g.fillRect(0,0,1,16);g.fillRect(3,3,3,1);g.fillRect(3,3,1,3);return c}
 if(b.liq==1){g.fillStyle='rgba(50,115,225,.62)';g.fillRect(0,0,16,16);g.fillStyle='rgba(180,220,255,.35)';for(let k=0;k<5;k++)g.fillRect(trnd()*14|0,trnd()*14|0,3,1);return c}
 if(b.liq==2){for(let j=0;j<16;j++)for(let i=0;i<16;i++)px(i,j,[255,90+trnd()*90,10+trnd()*30]);g.fillStyle='rgba(255,240,150,.5)';for(let k=0;k<4;k++)g.fillRect(trnd()*13|0,trnd()*13|0,3,2);return c}
 const bc=b.base?B[ID[b.base]].c:(t=='o'&&!b.ob?ST:b.c);
 for(let j=0;j<16;j++)for(let i=0;i<16;i++){let col=sh(bc,(trnd()-.5)*(t=='w'?10:26));
  if(t=='l')col=sh(b.c,(i%4==0?-28:i%4==2?12:0)+(trnd()-.5)*10);
  else if(t=='p'){col=sh(b.c,(j%4==3?-38:0)+(trnd()-.5)*12);if(j%4==1&&(i==1||i==14))col=sh(b.c,-55)}
  else if(t=='lf'){if(trnd()<.22)col=sh(b.c,-45);else if(trnd()<.12)col=sh(b.c,35)}
  else if(t=='cap'){if(trnd()<.1)col=[245,235,235]}
  else if(t=='b'){const off=((j>>2)%2)*4;if(j%4==3||(i+off)%8==0)col=b.mort||sh(b.c,40)}
  else if(t=='w'){if((i+j)%4==0)col=sh(b.c,-14)}
  else if(t=='mb'){if(trnd()<.1)col=sh(b.c,-30)}
  else if(t=='m'){col=sh(b.c,(i<1||j<1?30:(i>14||j>14?-40:0))+((i+j)%7==0?18:0))}
  else if(id==stone&&trnd()<.06)col=sh(b.c,-40);
  px(i,j,col)}
 if(t=='g')for(let i=0;i<16;i++){const d=3+(trnd()*3|0);for(let j=0;j<d;j++)px(i,j,sh(b.c,(trnd()-.5)*24+(j==0?18:0)))}
 if(b.o)for(let k=0;k<5;k++){const i=1+(trnd()*12|0),j=1+(trnd()*12|0);[[0,0],[1,0],[0,1],[1,1]].forEach(([a,d],q)=>{if(trnd()<.88)px(i+a,j+d,q==0?sh(b.o,45):b.o)})}
 return c}
if(!SRVMODE)for(let id=1;id<NB;id++)A[id]=[mkTile(id),mkTile(id),mkTile(id)];
/* ---------- мир ---------- */
const BN=['forest','snow','desert','jungle','mesa','mushroom','ocean'],BL=['Лес','Снежная тундра','Пустыня','Джунгли','Бесплодные земли','Грибной лес','Океан'];
const TOP=[grass,snow,sand,jgrass,rsand,mgrass,sand],SOIL=[dirt,snow,sand,mud,rsandstone,dirt,sand];
const world=new Uint16Array(W*H),surf0=new Int16Array(W),sky=new Int16Array(W),bm=new Uint8Array(W),lit=new Float32Array(W*H);
let lairs=[],spX=W/2,spY=0;
const bio=i=>BN[bm[Math.max(0,Math.min(W-1,Math.floor(i)))]];
const G=(i,j)=>j<0?0:(i<0||i>=W||j>=H)?bedrock:world[j*W+i];
const SOL=(i,j)=>{const b=G(i,j);return b&&!NS[b]};
function calcSky(i){let j=38;while(j<H){const b=world[j*W+i];if(b&&!NS[b])break;j++}sky[i]=j}
function lightAdd(ci,cj,r){for(let b=Math.max(0,cj-r);b<=Math.min(H-1,cj+r);b++)for(let a=Math.max(0,ci-r);a<=Math.min(W-1,ci+r);a++){const d=Math.hypot(a-ci,b-cj);if(d<r){const v=1-d/r;if(v>lit[b*W+a])lit[b*W+a]=v}}}
function relight(ci,cj){const R=12;for(let j=Math.max(0,cj-R);j<=Math.min(H-1,cj+R);j++)for(let i=Math.max(0,ci-R);i<=Math.min(W-1,ci+R);i++)lit[j*W+i]=0;
 for(let j=Math.max(0,cj-R-10);j<=Math.min(H-1,cj+R+10);j++)for(let i=Math.max(0,ci-R-10);i<=Math.min(W-1,ci+R+10);i++){const L=LGT[world[j*W+i]];if(L)lightAdd(i,j,L)}}
function relightAll(){lit.fill(0);for(let j=0;j<H;j++)for(let i=0;i<W;i++){const L=LGT[world[j*W+i]];if(L)lightAdd(i,j,L)}}
function carveC(cx,cy,r){const r2=r*r;for(let j=Math.floor(cy-r);j<=cy+r;j++)for(let i=Math.floor(cx-r);i<=cx+r;i++)if((i-cx)*(i-cx)+(j-cy)*(j-cy)<=r2&&i>1&&i<W-2&&j>1&&j<H-3)world[j*W+i]=0}
function carve(cx,cy,rx,ry){for(let i=cx-rx;i<=cx+rx;i++)for(let j=cy-ry;j<=cy+ry;j++){const d=((i-cx)/rx)**2+((j-cy)/ry)**2;if(d<1&&j>1&&j<H-3&&i>1&&i<W-2)world[j*W+i]=0}for(let i=cx-rx;i<=cx+rx;i++)if(i>1&&i<W-2&&world[(cy+ry)*W+i]==0)world[(cy+ry)*W+i]=stone}
function vein(i,j,id,n){for(let k=0;k<n;k++){if(i<2||i>=W-2||j<2||j>=H-3)break;if(ROCK[world[j*W+i]])world[j*W+i]=id;i+=(rnd()*3|0)-1;j+=(rnd()*3|0)-1}}
function pool(i,j,id,mw,dp){for(let r=0;r<dp;r++){const y=j-r;if(y<2||world[y*W+i]!=0)break;let L=i,R=i;while(R-L<mw&&L>2&&world[y*W+L-1]==0)L--;while(R-L<mw&&R<W-3&&world[y*W+R+1]==0)R++;for(let k=L;k<=R;k++)world[y*W+k]=id}}
const ORES=[[coal,5,12],[copper,6,12],[tin,10,9],[iron,18,10],[lead,26,8],[silver,38,7],[gold,50,6],[diamond,64,3],[platinum,72,4],[cobalt,85,4],[mithril,100,3],[titanium,110,3],[luminite,118,2],[ruby,40,2],[sapphire,45,2],[emerald,50,2],[amethyst,30,3],[topaz,35,3]];
function pickOre(d){let tw=0;for(const o of ORES)if(d>o[1])tw+=o[2];if(!tw)return null;let r=rnd()*tw;for(const o of ORES)if(d>o[1]){r-=o[2];if(r<=0)return o}return null}
function house(cx,cy){const hw=5+(rnd()*3|0),hh2=5,mat=ID['cb'+[0,1,2,7][rnd()*4|0]],f=cy-1;
 for(let j=cy-hh2;j<=cy;j++)for(let i=cx-hw;i<=cx+hw;i++){if(i<3||i>=W-3||j<3||j>=H-4)continue;const edge=i==cx-hw||i==cx+hw||j==cy-hh2||j==cy;world[j*W+i]=edge?(j==cy?plank:mat):0}
 const put=(i,j,id)=>{if(i>2&&i<W-3&&world[j*W+i]==0)world[j*W+i]=id};
 put(cx-hw+2,f-2,torch);put(cx+hw-2,f-2,torch);put(cx-1,f,table);put(cx+2,f,chest);put(cx-3,f,chair);put(cx+hw-1,f,shelf);put(cx,f-3,[paint1,paint2,paint3][rnd()*3|0]);put(cx-hw+1,f,bench);put(cx+3,f-3,ID['ban'+(rnd()*6|0)]);
 world[(cy-1)*W+cx-hw]=0;world[(cy-2)*W+cx-hw]=0;world[(cy-1)*W+cx+hw]=0;world[(cy-2)*W+cx+hw]=0}
function gen(){
 world.fill(0);bm.fill(0);
 const ph=Array.from({length:8},()=>rnd()*100);
 const seq=[1,2,3,4,5,1+(rnd()*5|0),1+(rnd()*5|0)];for(let i=seq.length-1;i>0;i--){const k=rnd()*(i+1)|0;[seq[i],seq[k]]=[seq[k],seq[i]]}
 let p=70,q=0;while(p<W-70){const f=q%2==0,n=f?0:seq[(q>>1)%seq.length],wd=f?30+rnd()*30:70+rnd()*50;for(let i=Math.floor(p);i<Math.min(W-70,p+wd);i++)bm[i]=n;p+=wd;q++}
 for(let i=0;i<70;i++){bm[i]=6;bm[W-1-i]=6}
 for(let i=W/2-30;i<W/2+30;i++)bm[i]=0;
 let hh=[];for(let i=0;i<W;i++){const b=bm[i],a=[1,1,.4,1.2,1.4,.6,0][b];hh[i]=b==6?SURF+16:SURF+(Math.sin(i*.045+ph[0])*5+Math.sin(i*.11+ph[1])*3+Math.sin(i*.017+ph[2])*7)*a}
 for(let r=0;r<4;r++)hh=hh.map((_,i)=>{let s=0,c=0;for(let k=-5;k<=5;k++){const m=i+k;if(m>=0&&m<W){s+=hh[m];c++}}return s/c});
 for(let i=0;i<W;i++)surf0[i]=Math.round(hh[i]);
 for(let i=0;i<W;i++){const b=bm[i],s=surf0[i],top=TOP[b],soil=SOIL[b];
  for(let j=0;j<H;j++){let t=0;
   if(j>=H-2)t=bedrock;
   else if(j<s){if(j>=SEA)t=water}
   else if(j==s)t=(s>=SEA-1&&b!=6)?sand:top;
   else{const d=j-s;
    if(j>=HELL){t=rnd()<.1?hell:ash;if(Math.sin(i*.17+ph[3])*Math.cos(j*.23)+Math.sin(i*.06+j*.09)>.8)t=0}
    else if(d<5+(i*7%3))t=(s>=SEA-1?sand:soil);
    else{t=(b==2&&d<18)?sandstone:(b==4&&d<22)?((j>>1)%2?rsand:rsandstone):(b==1&&d<14&&rnd()<.3)?ice:stone;
     if(t==stone){const q1=Math.sin(i*.032+ph[0])*Math.cos(j*.041+ph[1])+Math.sin(i*.012+j*.019+ph[2]);t=q1>1.15?granite:q1<-1.2?marble:(d>50&&Math.sin(i*.021+ph[3])*Math.cos(j*.03+ph[4])>.7)?slate:(d>80&&q1>.5)?basalt:stone}
     if(d>8&&Math.sin(i*.21+ph[5])*Math.cos(j*.19)+Math.sin(i*.07+j*.11)*.8+Math.sin(j*.05)*.4>1.25)t=0;
     else if(d<12&&rnd()<.01)t=clay;else if(d>6&&rnd()<.004)t=gravel}}
   world[j*W+i]=t}}
 /* пещеры-черви и залы */
 for(let n=0;n<W/7;n++){let cx=rnd()*W,cy=SURF+14+rnd()*(HELL-SURF-30),a=rnd()*6.28,r=1.6+rnd()*1.6;const len=60+rnd()*140;
  for(let k=0;k<len;k++){carveC(cx,cy,r);a+=(rnd()-.5)*.55;cx+=Math.cos(a)*1.4;cy+=Math.sin(a)*1.0;r=Math.max(1.2,Math.min(3.4,r+(rnd()-.5)*.4));if(cy<SURF+10)cy=SURF+10;if(cy>HELL-3)cy=HELL-3}}
 for(let n=0;n<W/45;n++){const cx=Math.floor(40+rnd()*(W-80)),cy=Math.floor(SURF+25+rnd()*(HELL-SURF-45));carve(cx,cy,Math.floor(8+rnd()*8),Math.floor(4+rnd()*4))}
 /* руды */
 for(let i=2;i<W-2;i++){const s=surf0[i];for(let j=s+6;j<HELL;j++){const b=world[j*W+i];if(!ROCK[b])continue;
  if(rnd()<.011){const o=pickOre(j-s);if(o)vein(i,j,o[0],(o[0]==coal||o[0]==copper)?6:(o[0]>=ruby&&o[0]<=topaz)?3:4)}
  else if(j-s>25&&rnd()<.0016&&Math.sin(i*.05+ph[6])+Math.sin(j*.07)>1.6)vein(i,j,crystal,5)}}
 /* лужи воды и лавы */
 for(let j=SURF+10;j<H-3;j++)for(let i=3;i<W-4;i++){const idx=j*W+i;if(world[idx]!=0||world[idx+W]==0||LIQ[world[idx+W]])continue;
  const r=rnd();if(j>=HELL){if(r<.012)pool(i,j,lava,12,5)}else if(j>HELL-60&&r<.0004)pool(i,j,lava,12,4);else if(r<.0007)pool(i,j,water,14,5)}
 for(let i=3;i<W-4;i++)for(let j=H-14;j<H-2;j++)if(world[j*W+i]==0)world[j*W+i]=lava;
 /* деревья и кактусы */
 for(let i=5;i<W-5;i+=3+(rnd()*5|0)){const b=bm[i],s=surf0[i];if(b==6||s>=SEA-1||world[s*W+i]!=TOP[b]||rnd()<.3)continue;
  if(b==2||b==4){if(b==4&&rnd()<.5)continue;const th=2+(rnd()*3|0);for(let k=1;k<=th;k++)world[(s-k)*W+i]=cactus;continue}
  if(b==5){const th=4+(rnd()*4|0);for(let k=1;k<=th;k++)world[(s-k)*W+i]=stem;for(let a=-3;a<=3;a++)for(let d=-1;d<=1;d++){if(Math.abs(a)==3&&d!=0)continue;const ti=i+a,tj=s-th-1+d;if(world[tj*W+ti]==0)world[tj*W+ti]=cap}continue}
  const jg=b==3,bi=b==0&&rnd()<.4,th=jg?8+(rnd()*5|0):4+(rnd()*3|0),lf=b==1?pine:bi?bleaf:leaves,lg=b==1?plog:bi?blog:jg?jlog:log,r=jg?3:2;
  for(let k=1;k<=th;k++)world[(s-k)*W+i]=lg;
  for(let a=-r;a<=r;a++)for(let d=-r;d<=0;d++){if(Math.abs(a)==r&&d==-r)continue;const ti=i+a,tj=s-th+d;if(world[tj*W+ti]==0)world[tj*W+ti]=lf}}
 /* небесные острова */
 const isl=[];for(let n=0;n<W/110;n++){const cx=40+rnd()*(W-80),cy=18+rnd()*12,rx=7+rnd()*6;isl.push([cx,cy]);
  for(let i=Math.floor(cx-rx);i<=cx+rx;i++)for(let j=Math.floor(cy-3);j<=cy+3;j++){const d=((i-cx)/rx)**2+((j-cy)/3.2)**2;if(d<1&&j>=0)world[j*W+i]=(j<cy-1.5)?grass:(rnd()<.06?gold:cloud)}
  const top=Math.floor(cy-2);world[(top)*W+Math.floor(cx)]=chest;world[top*W+Math.floor(cx)+2]=torch}
 /* подземные дома */
 for(let n=0;n<W/55;n++)house(Math.floor(30+rnd()*(W-60)),Math.floor(SURF+25+rnd()*(HELL-SURF-45)));
 /* убежища боссов */
 lairs=[];const far=f=>{for(let k=0;k<500;k++){const i=12+Math.floor(rnd()*(W-24));if(f(i)&&Math.abs(i-W/2)>140)return i}return -1};
 const L=(t,x2,y)=>lairs.push({t,x:x2+.5,y,alive:true});
 let a=far(i=>bm[i]==0);if(a<0)a=W*.2|0;L('kslime',a,surf0[a]-3);
 a=far(i=>bm[i]==5);if(a>=0)L('mking',a,surf0[a]-3);
 a=far(i=>bm[i]==3);if(a>=0){carve(a,surf0[a]+30,14,6);L('queen',a,surf0[a]+27)}
 a=far(i=>bm[i]==1);if(a>=0){carve(a,surf0[a]+34,15,7);L('frost',a,surf0[a]+30)}
 a=far(i=>bm[i]==2);if(a>=0){carve(a,surf0[a]+20,12,6);L('pharaoh',a,surf0[a]+17)}
 a=Math.floor(W*(.25+rnd()*.5));carve(a,SURF+55,16,7);L('golem',a,SURF+51);
 a=Math.floor(W*(.2+rnd()*.6));carve(a,H-18,20,8);L('wyrm',a,H-24);
 const i0=isl[(rnd()*isl.length)|0];L('eye',i0[0]-.5,i0[1]-8);
 /* сундуки и паутина */
 let nc=0;for(let t2=0;t2<9000&&nc<W/9;t2++){const i=5+Math.floor(rnd()*(W-10)),j=SURF+10+Math.floor(rnd()*(HELL-SURF-20));if(world[j*W+i]==0&&ROCK[world[(j+1)*W+i]]){world[j*W+i]=chest;nc++}}
 for(let t2=0;t2<5000;t2++){const i=5+Math.floor(rnd()*(W-10)),j=SURF+14+Math.floor(rnd()*(HELL-SURF-24));if(world[j*W+i]==0&&ROCK[world[j*W+i-1]]&&ROCK[world[j*W+i+1]]&&rnd()<.5)world[j*W+i]=web}
 for(let i=0;i<W;i++)calcSky(i)}
/* ---------- миникарта ---------- */
const MM=document.createElement('canvas');MM.width=W;MM.height=H;const mg=MM.getContext('2d');
function mmPx(i,j){const b=world[j*W+i];let c;if(!b)c=j>surf0[i]+1?[36,28,24]:[126,200,242];else c=B[b].o||B[b].c;mg.fillStyle='rgb('+c+')';mg.fillRect(i,j,1,1)}
function mmAll(){const id=mg.createImageData(W,H),d=id.data;for(let j=0;j<H;j++)for(let i=0;i<W;i++){const b=world[j*W+i];let c;if(!b)c=j>surf0[i]+1?[36,28,24]:[126,200,242];else c=B[b].o||B[b].c;const k=(j*W+i)*4;d[k]=c[0];d[k+1]=c[1];d[k+2]=c[2];d[k+3]=255}mg.putImageData(id,0,0)}
if(!SRVMODE){gen();mmAll()}
/* ---------- состояние игры ---------- */
const P={x:W/2,y:0,vx:0,vy:0,w:.7,h:1.7,g:false,f:1,wk:0};
const keys={},ms={x:0,y:0,l:false,r:false,ti:0,tj:0,ok:false};
const inv={},hb=new Array(10).fill(null);
let sel=0,hp=100,food=100,iv=0,dead=0,invOpen=false,atk=0,boss=null,spawnT=3,mode='survival',diff=1,mining=false,cd=0,t=.08,day=1,light=1,time=0,toast='',toastT=0,fade=0,weather=0,wT=30,liqTick=0,frame=0,bowCd=0,rsc=0,tab=0,onlyCan=false,mapBig=false,helpT=30;
const mt={i:-1,j:-1,p:0},cam={x:0,y:0},ps=[],mobs=[],fl=[],pj=[];
function say(s){if(SRVMODE){NETSERVER.say(s);return}toast=s;toastT=2.5}
/* ---------- предметы ---------- */
const X={
 apple:{n:'Яблоко',e:'🍎',hb:1,f:[15,2]},meat:{n:'Жареное мясо',e:'🍖',hb:1,f:[40,10]},stew:{n:'Рагу',e:'🍲',hb:1,f:[70,25]},shroom:{n:'Гриб',e:'🍄',hb:1,f:[10,4]},
 pot:{n:'Зелье лечения',e:'🧪',hb:1},slime:{n:'Слизь',e:'🟢'},bone:{n:'Кость',e:'🦴'},arrow:{n:'Стрела',e:'➳'},bow:{n:'Лук',e:'🏹'},ws:{n:'Деревянный меч',e:'🗡️'},
 stR:{n:'Рубиновый посох',e:'🔥'},stS:{n:'Сапфировый посох',e:'🧊'},stE:{n:'Изумрудный посох',e:'☘️'},
 bk:{n:'Пустое ведро',e:'🪣',hb:1},bw:{n:'Ведро воды',e:'💧',hb:1},bl:{n:'Ведро лавы',e:'🌋',hb:1},
 c1:{n:'Корона слизи',e:'👑',hb:1},c2:{n:'Грибной жезл',e:'🪄',hb:1},c3:{n:'Королевская личинка',e:'🐛',hb:1},c4:{n:'Сердце льда',e:'💎',hb:1},
 c5:{n:'Скарабей',e:'🪲',hb:1},c6:{n:'Рунный камень',e:'🗿',hb:1},c7:{n:'Око бездны',e:'👁️',hb:1},c8:{n:'Адский идол',e:'😈',hb:1}};
const TI=[['c','Медный','Медная',copper,9,1.4,4],['n','Оловянный','Оловянная',tin,10,1.6,6],['i','Железный','Железная',iron,13,1.9,9],['l','Свинцовый','Свинцовая',lead,15,2.1,11],['s','Серебряный','Серебряная',silver,18,2.4,14],['g','Золотой','Золотая',gold,22,2.8,18],['d','Алмазный','Алмазная',diamond,27,3.2,22],['p','Платиновый','Платиновая',platinum,32,3.6,27],['k','Кобальтовый','Кобальтовая',cobalt,38,4,32],['h','Адский','Адская',hell,44,4.4,38],['m','Мифриловый','Мифриловая',mithril,52,4.9,45],['t','Титановый','Титановая',titanium,60,5.4,53],['u','Люминитовый','Люминитовая',luminite,72,6,64]];
for(let n=1;n<TI.length;n++)B[TI[n][3]].req=TI[n-1][5];
for(const[k,m,f,,dm,ps2,df]of TI){X['s'+k]={n:m+' меч',e:'⚔️',dm};X['p'+k]={n:f+' кирка',e:'⛏️',ps:ps2};X['a'+k]={n:f+' броня',e:'🛡️',df}}
const nameOf=k=>{const n=+k;return n>0?B[n].n:X[k].n};
const UNIQ=new Set(['ws','bow','stR','stS','stE']);
const own=r=>{const o=r.o[0];return typeof o=='string'&&(UNIQ.has(o)||/^[spa][cnilsgdpkhmtu]$/.test(o))&&inv[o]>0};
function add(k,n){inv[k]=(inv[k]||0)+n;if(typeof k=='number'?(B[k].t!='o'&&!LIQ[k]):(X[k]&&X[k].hb)){if(!hb.includes(k)){const i=hb.indexOf(null);if(i>=0)hb[i]=k}}}
const sw=()=>{let v=inv.ws?6:3;for(const q of TI)if(inv['s'+q[0]])v=Math.max(v,q[4]);return v};
const pickSpd=()=>{let v=1;for(const q of TI)if(inv['p'+q[0]])v=Math.max(v,q[5]);return v};
const defn=()=>{let v=0;for(const q of TI)if(inv['a'+q[0]])v=Math.max(v,q[6]);return v};
const AC={c:[184,115,51],n:[170,180,190],i:[200,204,212],l:[110,110,150],s:[220,230,245],g:[240,200,60],d:[90,220,235],p:[160,210,255],k:[50,100,220],h:[230,90,30],m:[100,230,140],t:[140,150,175],u:[200,255,240]};
const armC=()=>{let r=null;for(const q of TI)if(inv['a'+q[0]])r=AC[q[0]];return r};
/* ---------- рецепты ---------- */
const R=[];const rc=(n,o,c,i,cat,st)=>R.push({n,o:[o,c],i,cat,st});
const SRC=COL.map(c=>ID[c[2]]);
rc('Доски ×4',plank,4,{[log]:1},'Блоки');rc('Берёзовые доски ×4',bplank,4,{[blog]:1},'Блоки');rc('Сосновые доски ×4',pplank,4,{[plog]:1},'Блоки');rc('Джунглевые доски ×4',jplank,4,{[jlog]:1},'Блоки');
rc('Факел ×4',torch,4,{[log]:1,[coal]:1},'Блоки');
rc('Верстак',bench,1,{[plank]:10},'Мебель');rc('Печь',furnace,1,{[stone]:20,[plank]:4},'Мебель','bench');rc('Наковальня',anvil,1,{[copper]:8,[plank]:2},'Мебель','bench');
[['Стол',table,{[plank]:8}],['Стул',chair,{[plank]:4}],['Кровать',bed,{[plank]:15,[web]:5}],['Сундук',chest,{[plank]:8,[iron]:2}],['Книжная полка',shelf,{[plank]:10,[web]:5}],['Лампа',lamp,{[glass]:2,[torch]:1}],['Люстра',chand,{[torch]:4,[iron]:4}],['Часы',clock,{[iron]:3,[glass]:1,[silver]:1}],['Картина: горы',paint1,{[plank]:4,[snow]:1}],['Картина: закат',paint2,{[plank]:4,[mud]:1}],['Картина: ночь',paint3,{[plank]:4,[sand]:1}],['Горшок',pot,{[clay]:4}],['Статуя',statue,{[stone]:10}],['Табличка',sign,{[plank]:5}]].forEach(([n,o,i])=>rc(n,o,1,i,'Мебель','bench'));
rc('Лестница ×10',ladder,10,{[plank]:3},'Мебель','bench');
COL.slice(0,6).forEach((c,i)=>rc('Флаг: '+c[0],ID['ban'+i],1,{[web]:4,[SRC[i]]:1},'Мебель','bench'));
rc('Стекло ×2',glass,2,{[sand]:2},'Блоки','furnace');rc('Кирпич ×4',brick,4,{[clay]:4},'Блоки','furnace');
COL.forEach((c,i)=>{rc('Кирпич: '+c[0]+' ×4',ID['cb'+i],4,i?{[ID.cb0]:4,[SRC[i]]:1}:{[stone]:4},'Блоки','furnace');rc('Шерсть: '+c[0]+' ×4',ID['wl'+i],4,{[web]:4,[SRC[i]]:1},'Блоки','bench')});
COL.slice(0,8).forEach((c,i)=>rc('Стекло: '+c[0]+' ×2',ID['gl'+i],2,{[glass]:2,[SRC[i]]:1},'Блоки','furnace'));
['copper','iron','silver','gold','diamond','platinum','cobalt','mithril','titanium','luminite','hell'].forEach(k=>rc(B[ID['mb_'+k]].n,ID['mb_'+k],1,{[ID[k]]:10},'Блоки','furnace'));
['ruby','sapphire','emerald','amethyst','topaz'].forEach(k=>rc(B[ID['gb_'+k]].n,ID['gb_'+k],1,{[ID[k]]:5},'Блоки','furnace'));
rc('Деревянный меч','ws',1,{[plank]:8},'Оружие','bench');rc('Лук','bow',1,{[plank]:10,[copper]:2},'Оружие','bench');rc('Стрелы ×15','arrow',15,{[log]:1,[stone]:2},'Оружие','bench');
rc('Рубиновый посох (огонь)','stR',1,{[ruby]:8,[plank]:6,[gold]:4},'Оружие','anvil');rc('Сапфировый посох (лёд)','stS',1,{[sapphire]:8,[plank]:6,[silver]:4},'Оружие','anvil');rc('Изумрудный посох (яд)','stE',1,{[emerald]:8,[plank]:6,[platinum]:4},'Оружие','anvil');
TI.forEach(([k,m,f,ore,dm,ps2,df],n)=>{const q=8+Math.floor(n/3)*2;rc(m+' меч (урон '+dm+')','s'+k,1,{[ore]:q-2,[plank]:n?2:3},'Оружие','anvil');rc(f+' кирка (×'+ps2+')','p'+k,1,{[ore]:q,[plank]:2},'Инструменты','anvil');rc(f+' броня (защита '+df+')','a'+k,1,{[ore]:q+6},'Броня','anvil')});
rc('Рагу','stew',1,{apple:3,meat:1},'Еда');rc('Зелье лечения ×2','pot',2,{shroom:4,[glass]:1},'Еда','bench');rc('Пустое ведро','bk',1,{[iron]:3},'Инструменты','anvil');
rc('Корона слизи (босс)','c1',1,{slime:20,[silver]:5},'Боссы','bench');rc('Грибной жезл (босс)','c2',1,{shroom:15,slime:10,[crystal]:6},'Боссы','bench');rc('Королевская личинка (босс)','c3',1,{[mud]:20,[gold]:6,slime:10},'Боссы','bench');rc('Сердце льда (босс)','c4',1,{[ice]:25,[diamond]:4},'Боссы','bench');
rc('Скарабей (босс)','c5',1,{[sandstone]:30,[gold]:8,bone:10},'Боссы','bench');rc('Рунный камень (босс)','c6',1,{[granite]:20,[marble]:20,[silver]:8},'Боссы','bench');rc('Око бездны (босс)','c7',1,{bone:20,[gold]:8},'Боссы','bench');rc('Адский идол (босс)','c8',1,{[hell]:25,[diamond]:10},'Боссы','bench');
const CATS=['Все','Блоки','Мебель','Оружие','Броня','Инструменты','Еда','Боссы'];
function stations(){const s={};const cx=Math.floor(P.x),cy=Math.floor(P.y+.8);for(let j=cy-5;j<=cy+5;j++)for(let i=cx-6;i<=cx+6;i++){const b=G(i,j);if(b==bench)s.bench=1;else if(b==furnace)s.furnace=1;else if(b==anvil)s.anvil=1}return s}
const can=(r,st)=>mode=='creative'||(Object.entries(r.i).every(([k,v])=>(inv[k]||0)>=v)&&(!r.st||st[r.st])&&!own(r));
function craft(r){const st=stations();if(own(r)){say('Уже есть');return}if(!(Object.entries(r.i).every(([k,v])=>(inv[k]||0)>=v))&&mode!='creative'){say('Не хватает ресурсов');return}if(r.st&&!st[r.st]&&mode!='creative'){say('Нужно рядом: '+({bench:'верстак',furnace:'печь',anvil:'наковальня'})[r.st]);return}
 if(mode!='creative')for(const k in r.i)inv[k]-=r.i[k];add(r.o[0],r.o[1]);say('Создано: '+r.n)}
/* ---------- здоровье, еда ---------- */
function hurt(d,mx){if(SRVMODE){NETSERVER.hurt(d,mx);return}if(iv>0||dead>0||mode=='creative'||DEV.god)return;d*=[.6,1,1.5][diff]*40/(40+defn());hp-=d;iv=.7;fl.push({x:P.x,y:P.y-.3,t:'-'+Math.round(d),c:'#ff6b6b',l:1});if(hp<=0){hp=0;dead=3.5;say('Вы погибли…')}}
function eat(k){const o=k?[k]:['stew','meat','apple','shroom'];for(const id of o)if(inv[id]>0&&X[id]&&X[id].f){if(food>=100&&hp>=100){say('Вы не голодны');return}if(mode!='creative')inv[id]--;food=Math.min(100,food+X[id].f[0]);hp=Math.min(100,hp+X[id].f[1]);say('Съедено: '+X[id].n);return}say('Нет еды')}
function drink(){if(!(inv.pot>0)){say('Нет зелья лечения');return}if(hp>=100){say('Здоровье полное');return}if(mode!='creative')inv.pot--;hp=Math.min(100,hp+60);say('Зелье: +60 здоровья')}
/* ---------- жидкости ---------- */
function mixLiq(a,b){const la=LIQ[world[a]]==2?a:b,wa=la==a?b:a;world[la]=obsidian;world[wa]=0}
function liqStep(){liqTick++;const cx=Math.floor(P.x),cy=Math.floor(P.y);
 for(let j=Math.min(H-3,cy+32);j>=Math.max(2,cy-28);j--){const rev=(liqTick+j)&1;
  for(let k=0;k<96;k++){const i=cx-48+(rev?95-k:k);if(i<2||i>=W-2)continue;const idx=j*W+i,b=world[idx],lq=LIQ[b];if(!lq)continue;if(lq==2&&(liqTick&1))continue;
   const bl=world[idx+W];
   if(bl==0){world[idx+W]=b;world[idx]=0;continue}
   if(LIQ[bl]&&LIQ[bl]!=lq){mixLiq(idx,idx+W);continue}
   const s=Math.random()<.5?-1:1;
   for(const d of[s,-s]){const n=world[idx+d];if(n==0){world[idx+d]=b;world[idx]=0;break}if(LIQ[n]&&LIQ[n]!=lq){mixLiq(idx,idx+d);break}}}}}
/* ---------- физика игрока ---------- */
const hitB=(px,py,w2,h2)=>{for(let i=Math.floor(px-w2/2);i<=Math.floor(px+w2/2);i++)for(let j=Math.floor(py);j<=Math.floor(py+h2-.001);j++)if(SOL(i,j))return true;return false};
const hit=(px,py)=>DEV.noclip?false:hitB(px,py,P.w,P.h);
function devInf(){for(let id=1;id<NB;id++)if(id!=bedrock&&!LIQ[id]&&(inv[id]||0)<500)inv[id]=999;for(const k in X)if((inv[k]||0)<500)inv[k]=999}
function phys(dt){
 const L=keys.KeyA||keys.ArrowLeft,R2=keys.KeyD||keys.ArrowRight,up=keys.Space||keys.KeyW||keys.ArrowUp,dn=keys.KeyS||keys.ArrowDown;
 const cx=Math.floor(P.x),bb=G(cx,Math.floor(P.y+P.h*.55)),bf=G(cx,Math.floor(P.y+P.h-.05));
 const inL=LIQ[bb]==2||LIQ[bf]==2,inW=LIQ[bb]==1,lad=CLB[bb]||CLB[G(cx,Math.floor(P.y+.3))];
 P.inL=inL;P.inW=inW;
 const spd=(inL?2.4:inW?4.2:7)*DEV.speed,tv=((R2?1:0)-(L?1:0))*spd;
 P.vx+=(tv-P.vx)*Math.min(1,dt*(P.g?14:7));
 if(tv&&!ms.l)P.f=tv>0?1:-1;
 if(mode=='creative'||DEV.fly){P.vy=up?-10:dn?10:0}
 else if(inW||inL){P.vy+=(up?-24:7)*(inL?.5:1)*dt;P.vy=Math.max(inL?-3:-6,Math.min(inL?2.5:5,P.vy))}
 else if(lad){P.vy=up?-5.5:dn?5.5:0}
 else{if(up&&P.g){P.vy=-15.5;P.g=false}P.vy=Math.min(32,P.vy+42*dt)}
 const nx=P.x+P.vx*dt;
 if(!hit(nx,P.y))P.x=nx;else if(P.g&&!hit(nx,P.y-1.02)){P.x=nx;P.y-=1.02}else P.vx=0;
 const ny=P.y+P.vy*dt;
 if(!hit(P.x,ny)){P.y=ny;P.g=false}else{if(P.vy>0){if(P.vy>19&&dead<=0)hurt((P.vy-19)*4);P.g=true;P.y=Math.floor(ny+P.h)-P.h-.001}else P.y=Math.floor(ny)+1.001;P.vy=0}
 if(P.g&&Math.abs(P.vx)>.5)P.wk+=dt*Math.abs(P.vx)*1.3;else if(P.g)P.wk=0;
 if(P.x<1)P.x=1;if(P.x>W-1)P.x=W-1}
/* ---------- мобы ---------- */
const MD={
 slime:{k:'slime',w:.9,h:.7,hp:20,d:8,c:[88,214,106]},isl:{k:'slime',w:.9,h:.7,hp:28,d:10,c:[150,220,255]},jsl:{k:'slime',w:1,h:.8,hp:34,d:13,c:[190,200,60]},
 zombie:{k:'walk',w:.7,h:1.7,hp:35,d:12,c:[111,154,106],bc:[70,90,140],sp:2.3},mummy:{k:'walk',w:.7,h:1.7,hp:45,d:14,c:[214,190,120],bc:[190,165,100],sp:2.3},skel:{k:'walk',w:.7,h:1.7,hp:50,d:16,c:[226,226,226],bc:[200,200,200],sp:3},
 bat:{k:'bat',w:.8,h:.6,hp:12,d:6,c:[120,84,160]},imp:{k:'bat',w:.8,h:.8,hp:40,d:14,c:[255,110,40]},ghost:{k:'ghost',w:.8,h:1.2,hp:45,d:16,c:[200,220,255]},
 rabbit:{k:'rabbit',w:.7,h:.6,hp:6,d:0,c:[205,195,185],pass:1},
 kslime:{k:'slime',w:3,h:2.3,hp:420,d:24,c:[63,191,106],boss:'Король слизней',K:1},mking:{k:'slime',w:2.6,h:2.2,hp:520,d:26,c:[120,100,230],boss:'Грибной король',K:1},
 queen:{k:'wyrm',w:2.6,h:1.6,hp:700,d:26,c:[240,200,50],boss:'Королева улья',dash:12},
 frost:{k:'walk',w:2,h:3.2,hp:900,d:30,c:[150,210,255],bc:[110,170,230],sp:2.4,sc:1.9,boss:'Ледяной колосс'},
 pharaoh:{k:'walk',w:1.4,h:2.6,hp:700,d:28,c:[230,200,90],bc:[200,170,60],sp:2.8,sc:1.5,boss:'Фараон пустыни'},
 golem:{k:'walk',w:2.2,h:3.4,hp:1400,d:38,c:[150,150,160],bc:[120,120,130],sp:1.9,sc:2,boss:'Каменный голем'},
 eye:{k:'eye',w:2,h:2,hp:650,d:22,c:[224,80,80],boss:'Око бездны',dash:11},wyrm:{k:'wyrm',w:3,h:1.8,hp:1500,d:35,c:[255,120,40],boss:'Адский змей',dash:14}};
function mk(t2,px,py){const d=MD[t2];if(d.boss)for(let k=0;k<14&&hitB(px,py,d.w,d.h);k++)py-=2;const hv=d.pass?1:[.8,1,1.4][diff];
 const m={t:t2,x:px,y:py,vx:0,vy:0,w:d.w,h:d.h,id:++MOBID,hp:d.hp*hv,mhp:d.hp*hv,g:false,cd:1+Math.random(),fl:0,f:1,sl:0};mobs.push(m);if(d.boss)boss=m;return m}
const rmMob=m=>{const i=mobs.indexOf(m);if(i>=0)mobs.splice(i,1)};
function mobUpd(m,dt){const d=MD[m.t],dx=P.x-m.x,dy=P.y+.8-(m.y+m.h/2),dir=dx>0?1:-1,K=d.k;
 if(Math.abs(dx)>46&&m!==boss){rmMob(m);return}
 if(m.t=='zombie'&&light>.65&&!weather&&m.y<surf0[Math.floor(m.x)]+3){m.hp-=dt*10;m.fl=.1;if(m.hp<=0){rmMob(m);return}}
 m.f=dir;m.cd-=dt;m.fl-=dt;m.sl=Math.max(0,m.sl-dt);const slow=m.sl>0?.4:1;
 if(K=='bat'||K=='eye'||K=='wyrm'||K=='ghost'){
  const e=K=='eye'||K=='wyrm',L=Math.hypot(dx,dy)||1,sp=(e?(m.cd<0?d.dash:4):(K=='ghost'?2.2:3.4))*slow,k=Math.min(1,dt*(e?3:2)),wb=K=='bat'?2:0;
  if(e&&m.cd<-.9)m.cd=3;
  m.vx+=(dx/L*sp+Math.sin(time*5+m.x)*wb-m.vx)*k;m.vy+=(dy/L*sp+Math.cos(time*4+m.y)*wb-m.vy)*k;
  const nx=m.x+m.vx*dt,ny=m.y+m.vy*dt;
  if(e||K=='ghost'){m.x=nx;m.y=ny}else{if(!hitB(nx,m.y,m.w,m.h))m.x=nx;else m.vx*=-.5;if(!hitB(m.x,ny,m.w,m.h))m.y=ny;else m.vy*=-.5}
 }else{
  const sl=K=='slime'||K=='rabbit';
  if(K=='slime'){if(m.g){m.vx*=.8;if(m.cd<=0){m.vy=d.K?-17:-11;m.vx=dir*(d.K?6:4)*slow;m.cd=d.K?1.6:1.1+Math.random();m.g=false}}}
  else if(K=='rabbit'){if(m.g){m.vx*=.7;if(m.cd<=0){const fl2=Math.abs(dx)<9;m.vy=-8;m.vx=(fl2?-dir:(Math.random()<.5?-1:1))*3.2;m.cd=fl2?.5:1.2+Math.random()*2;m.g=false}}}
  else m.vx=dir*d.sp*slow;
  m.vy=Math.min(30,m.vy+42*dt);
  const nx=m.x+m.vx*dt;
  if(!hitB(nx,m.y,m.w,m.h))m.x=nx;else if(!sl&&m.g){if(!hitB(nx,m.y-1.02,m.w,m.h)){m.x=nx;m.y-=1.02}else{m.vy=-13;m.g=false}}else m.vx=0;
  const ny=m.y+m.vy*dt;
  if(!hitB(m.x,ny,m.w,m.h)){m.y=ny;m.g=false}else{if(m.vy>0){m.g=true;m.y=Math.floor(ny+m.h)-m.h-.001;if(d.K&&m.vy>10&&mobs.length<14)mk(m.t=='kslime'?'slime':'isl',m.x+(Math.random()-.5)*2,m.y-1)}else m.y=Math.floor(ny)+1.001;m.vy=0}
 }
 if(!d.pass&&dead<=0&&iv<=0&&Math.abs(m.x-P.x)<(m.w+P.w)/2&&Math.abs(m.y+m.h/2-P.y-P.h/2)<(m.h+P.h)/2){hurt(d.d,m.x);P.vx=(P.x>m.x?1:-1)*9;P.vy=-7;P.g=false}}
function burst(i,j,b){const c=B[b].o&&Math.random()<.4?B[b].o:B[b].c;for(let k=0;k<12;k++)ps.push({x:i+.5,y:j+.5,vx:(Math.random()-.5)*7,vy:-Math.random()*6,l:.5+Math.random()*.5,c})}
function spark(i,j,b){ps.push({x:i+.2+Math.random()*.6,y:j+.2+Math.random()*.6,vx:(Math.random()-.5)*3,vy:-Math.random()*3,l:.4,c:B[b].c})}
function mobAt(wx,wy){let b=null;for(const m of mobs)if(Math.abs(wx-m.x)<=m.w/2+.2&&wy>=m.y-.2&&wy<=m.y+m.h+.2)b=m;return b}
function dmgMob(m,d,melee){m.hp-=d;m.fl=.15;const dm=MD[m.t],k=dm.boss?.25:1;
 if(melee){m.vx=(m.x>P.x?1:-1)*7*k;if(dm.k=='slime'||dm.k=='walk'||dm.k=='rabbit'){m.vy=-5*k;m.g=false}}
 fl.push({x:m.x,y:m.y-.2,t:''+Math.round(d),c:'#ffe27a',l:1});if(m.hp<=0)kill(m)}
function hitMob(m){if(atk>0||dead>0)return;atk=.36;if(ONLINE){const dm=sw();NETH.hit(m,dm,true,0);m.fl=.15;fl.push({x:m.x,y:m.y-.2,t:''+Math.round(dm),c:'#ffe27a',l:1});return}dmgMob(m,sw(),true)}
function loot(id,n,q){if(SRVMODE){NETSERVER.loot(id,n,q);return}add(id,n);if(!q)say('+ '+nameOf(id)+' ×'+n)}
function kill(m){rmMob(m);const r=n=>1+Math.floor(Math.random()*n),c=Math.random(),d=MD[m.t];
 for(let k=0;k<16;k++)ps.push({x:m.x,y:m.y+m.h/2,vx:(Math.random()-.5)*8,vy:-Math.random()*7,l:.7,c:d.c});
 let L=[];
 if(d.boss){const BR={kslime:[['slime',15],[gold,10],[silver,8],['pot',3]],mking:[['shroom',12],[crystal,10],[platinum,6],['pot',3]],queen:[[cobalt,8],[ruby,4],[topaz,4],['pot',3]],frost:[[ice,20],[diamond,6],[platinum,8],['pot',4]],pharaoh:[[gold,14],[ruby,5],[sandstone,20],['pot',4]],golem:[[granite,20],[titanium,6],[emerald,5],['pot',4]],eye:[['bone',10],[mithril,8],[sapphire,5],['pot',4]],wyrm:[[hell,25],[luminite,8],[diamond,10],['pot',5]]};
  L=BR[m.t];if(m.lair)m.lair.alive=false;if(m===boss)boss=null;say('★ '+d.boss+' повержен!')}
 else{const sl=()=>c<.85?['slime',r(2)]:null,D={slime:sl,isl:sl,jsl:sl,zombie:()=>c<.5?['meat',1]:null,bat:()=>c<.3?['meat',1]:null,skel:()=>c<.75?['bone',r(2)]:null,mummy:()=>c<.4?['bone',1]:null,imp:()=>c<.3?[hell,1]:null,ghost:()=>c<.4?[web,r(3)]:null,rabbit:()=>['meat',1]};
  const q=D[m.t]&&D[m.t]();if(q)L.push(q)}
 for(const[id,n]of L)loot(id,n,!!d.boss)}
function spawn(dt){spawnT-=dt;if(spawnT>0||dead>0||mode=='creative')return;spawnT=[8,5,3.5][diff]*(.8+Math.random()*.6);const K=SRVMODE?Math.max(1,Math.min(4,NETSERVER.count())):1;
 const px=Math.floor(P.x),depth=P.y-surf0[px],night=light<.4;let hostile=0,passive=0;
 for(const m of mobs){if(MD[m.t].pass)passive++;else if(!MD[m.t].boss)hostile++}
 const mx=Math.floor(P.x+(Math.random()<.5?-1:1)*(16+Math.random()*12));if(mx<3||mx>=W-3)return;const b=bio(mx);
 const sv=b=='snow'?'isl':b=='jungle'?'jsl':'slime';
 if(depth<8){const sy=surf0[mx];if(!SOL(mx,sy)||G(mx,sy-1)!=0||lit[(sy-1)*W+mx]>.15||b=='ocean')return;
  let tp=null;
  if(!night){if(passive<4*K&&Math.random()<.7&&(b=='forest'||b=='mushroom'||b=='jungle'))tp='rabbit';else if(hostile<2*K&&Math.random()<.25)tp=sv}
  else if(hostile<6*K){tp=b=='desert'||b=='mesa'?'mummy':b=='snow'?(Math.random()<.5?'zombie':'isl'):b=='mushroom'?'slime':b=='jungle'?(Math.random()<.5?'zombie':'jsl'):(Math.random()<.65?'zombie':'slime')}
  if(tp)mk(tp,mx+.5,sy-MD[tp].h-.02);return}
 if(hostile>=6*K)return;
 const j=Math.floor(P.y+(Math.random()-.5)*24);if(j<=surf0[mx]+5||j>=H-3||G(mx,j)||G(mx,j-1)||!SOL(mx,j+1)||lit[j*W+mx]>.15)return;
 const hellz=j>HELL,r=Math.random();
 const tp=hellz?(r<.55?'imp':'skel'):r<.3?'bat':r<.5?sv:(depth>40&&r<.7)?'ghost':(depth>25&&r<.85)?'skel':'bat';
 const fly=tp=='bat'||tp=='imp'||tp=='ghost';mk(tp,mx+.5,fly?j-.3:j+1-MD[tp].h-.02)}
const BS={c1:['kslime','Король слизней проснётся только днём на поверхности',()=>P.y-surf0[Math.floor(P.x)]<8&&light>.5],c2:['mking','Грибной король — только в грибном лесу',()=>bio(P.x)=='mushroom'],c3:['queen','Королева улья — только в джунглях',()=>bio(P.x)=='jungle'],c4:['frost','Ледяной колосс — только в снежной тундре',()=>bio(P.x)=='snow'],c5:['pharaoh','Фараон — только в пустыне',()=>bio(P.x)=='desert'],c6:['golem','Каменный голем — только глубоко под землёй',()=>P.y-surf0[Math.floor(P.x)]>30],c7:['eye','Око бездны — только ночью',()=>light<.3],c8:['wyrm','Адский змей — только в Адских пустошах',()=>P.y>HELL]};
function summon(k){if(boss){say('Босс уже здесь');return}if(!k)k=Object.keys(BS).find(q=>inv[q]>0&&BS[q][2]())||Object.keys(BS).find(q=>inv[q]>0);
 if(!k||!(inv[k]>0)&&mode!='creative'){say('Нужен предмет призыва (Tab → Боссы)');return}
 const[tp,msg,ok]=BS[k];if(!ok()){say(msg);return}if(mode!='creative')inv[k]--;if(ONLINE){NETH.summon(tp,P.x+P.f*8,P.y-5);return}mk(tp,P.x+P.f*8,P.y-5);say('⚠ '+MD[tp].boss+' пробудился!')}
/* ---------- стрельба ---------- */
function shoot(){if(bowCd>0||dead>0)return;const st=inv.stE?'stE':inv.stS?'stS':inv.stR?'stR':null,a=Math.atan2(cam.y+ms.y/T-(P.y+.6),cam.x+ms.x/T-P.x);
 if(st){bowCd=.5;const o={stR:['fire',34,'#ff7a30'],stS:['ice',28,'#8ad0ff'],stE:['poison',40,'#5aff7a']}[st];pj.push({x:P.x,y:P.y+.6,vx:Math.cos(a)*20,vy:Math.sin(a)*20,l:1.6,dmg:o[1]+Math.round(sw()*.3),ty:o[0],c:o[2],g:0});return}
 if(!inv.bow){say('Нужен лук или посох (Tab → Оружие)');return}if(!(inv.arrow>0)&&mode!='creative'){say('Нет стрел');return}
 bowCd=.45;if(mode!='creative')inv.arrow--;pj.push({x:P.x,y:P.y+.6,vx:Math.cos(a)*24,vy:Math.sin(a)*24,l:2,dmg:Math.round(10+sw()*.8),ty:'arrow',c:'#efe2c0',g:9})}
function pjUpd(dt){bowCd-=dt;for(let i=pj.length-1;i>=0;i--){const p=pj[i];p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt;let rm=p.l<=0||SOL(Math.floor(p.x),Math.floor(p.y));
  if(!rm)for(const m of mobs)if(!MD[m.t].pass&&Math.abs(p.x-m.x)<m.w/2+.25&&p.y>m.y-.25&&p.y<m.y+m.h+.25){if(ONLINE){NETH.hit(m,p.dmg,false,p.ty=='ice'?1:0);m.fl=.15;fl.push({x:m.x,y:m.y-.2,t:''+Math.round(p.dmg),c:'#ffe27a',l:1})}else{if(p.ty=='ice')m.sl=3;dmgMob(m,p.dmg,false)}rm=true;break}
  if(p.ty!='arrow'&&Math.random()<.6)ps.push({x:p.x,y:p.y,vx:0,vy:0,l:.3,c:p.c=='#ff7a30'?[255,150,50]:p.c=='#8ad0ff'?[140,210,255]:[90,255,120]});
  if(rm)pj.splice(i,1)}}
/* ---------- взаимодействие ---------- */
const dropOf=b=>(b==grass||b==mgrass)?dirt:b==jgrass?mud:(b==leaves||b==pine||b==bleaf)?0:b==chesto?chest:b;
function place(k,mx,my){const cur=G(mx,my);if(cur&&!LIQ[cur])return;if(my<2||my>=H-2||mx<2||mx>=W-2)return;
 const nb=G(mx+1,my)||G(mx-1,my)||G(mx,my+1)||G(mx,my-1);if(!nb&&my<=surf0[mx]+1)return;
 if(!NS[k]&&!(mx+1<=P.x-P.w/2||mx>=P.x+P.w/2||my+1<=P.y||my>=P.y+P.h))return;
 world[my*W+mx]=k;calcSky(mx);mmPx(mx,my);if(LGT[k])lightAdd(mx,my,LGT[k]);if(ONLINE)NETH.edit(mx,my,k);if(mode!='creative')inv[k]--;cd=.12}
function useItem(k,mx,my){const it=X[k];if(!it)return;
 if(it.f){eat(k);cd=.3;return}
 if(k=='pot'){drink();cd=.4;return}
 if(BS[k]){summon(k);cd=.6;return}
 if(k=='bk'){const c=G(mx,my);if(LIQ[c]){world[my*W+mx]=0;if(ONLINE)NETH.edit(mx,my,0);if(mode!='creative')inv.bk--;add(c==water?'bw':'bl',1);cd=.2}return}
 if(k=='bw'||k=='bl'){const c=G(mx,my);if(c==0||(NS[c]&&!LIQ[c])){world[my*W+mx]=k=='bw'?water:lava;if(ONLINE)NETH.edit(mx,my,world[my*W+mx]);if(mode!='creative'){inv[k]--;add('bk',1)}cd=.2}}}
function act(dt){
 const mx=Math.floor(cam.x+ms.x/T),my=Math.floor(cam.y+ms.y/T);ms.ti=mx;ms.tj=my;
 ms.ok=Math.hypot(mx+.5-P.x,my+.5-(P.y+P.h/2))<=((mode=='creative'||DEV.instant)?9:5.5);mining=false;
 const tm=ms.l?mobAt(cam.x+ms.x/T,cam.y+ms.y/T):null;if(tm&&Math.hypot(tm.x-P.x,tm.y-P.y)<=4.5)hitMob(tm);
 if(ms.l&&ms.ok&&!tm){const b=G(mx,my);
  if(b&&b!=bedrock&&!LIQ[b]){if(mt.i!=mx||mt.j!=my){mt.i=mx;mt.j=my;mt.p=0}
   const bl=B[b],need=bl.req&&pickSpd()<bl.req;mining=true;
   mt.p+=(mode=='creative'||DEV.instant)?1:(need?0:dt*pickSpd()/Math.max(.05,bl.h));
   if(need&&Math.random()<.03)say('Нужна кирка получше');
   if(Math.random()<.5)spark(mx,my,b);
   if(mt.p>=1){world[my*W+mx]=0;calcSky(mx);mmPx(mx,my);if(LGT[b])relight(mx,my);if(ONLINE)NETH.edit(mx,my,0);const d=dropOf(b);
    if(d)add(d,1);else if(b==leaves&&Math.random()<.14){add('apple',1);say('🍎 Яблоко')}
    if(b==cap&&Math.random()<.3)add('shroom',1);burst(mx,my,b);mt.p=0}}
  else mt.p=0}else mt.p=0;
 cd-=dt;
 if(ms.r&&ms.ok&&cd<=0){const k=hb[sel];if(k!=null&&(inv[k]>0||mode=='creative')){if(typeof k=='number')place(k,mx,my);else useItem(k,mx,my)}}}
function openChest(i,j){world[j*W+i]=chesto;mmPx(i,j);const d=Math.max(0,j-surf0[i]),r=Math.random,L=[],tier=j<40?7:Math.min(TI.length-1,Math.floor(d/10));
 L.push([torch,3+Math.floor(r()*8)]);if(r()<.6)L.push(['arrow',10+Math.floor(r()*25)]);if(r()<.5)L.push(['pot',1+Math.floor(r()*3)]);if(r()<.5)L.push(['apple',2+Math.floor(r()*4)]);
 const o=pickOre(Math.max(d,10));if(o)L.push([o[0],4+Math.floor(r()*8)]);
 if(r()<.25)L.push([['bk','bow'][Math.floor(r()*2)],1]);
 if(r()<.25){const q=TI[Math.min(TI.length-1,tier)];L.push([['s','p','a'][Math.floor(r()*3)]+q[0],1])}
 if(r()<.3)L.push([[glass,table,lamp,clock,statue,chand][Math.floor(r()*6)],1+Math.floor(r()*2)]);
 for(const[k,n]of L)add(k,n);say('Сундук: '+L.slice(0,4).map(([k,n])=>nameOf(k)+' ×'+n).join(', '))}
function sleepAt(i,j){spX=i+.5;spY=j;if(!ONLINE&&(t>.5||light<.5)){fade=2;t=.0;day++;say('Доброе утро! Точка возрождения сохранена')}else say('Точка возрождения сохранена (спать можно ночью)')}
function interact(){const cx=Math.floor(P.x),cy=Math.floor(P.y+.9);let best=null,bd=99;
 for(let j=cy-2;j<=cy+2;j++)for(let i=cx-3;i<=cx+3;i++){const b=G(i,j);if(b==chest||b==bed){const d=Math.abs(i+.5-P.x)+Math.abs(j-cy);if(d<bd){bd=d;best=[i,j,b]}}}
 if(!best){say('Рядом нет сундука или кровати');return}if(best[2]==chest){if(ONLINE)NETH.chest(best[0],best[1]);else openChest(best[0],best[1])}else sleepAt(best[0],best[1])}
/* ---------- обновление ---------- */
function upd(dt){
 if(!ONLINE){wT-=dt;if(wT<=0){weather=Math.random()<.3?1:0;wT=40+Math.random()*80}}
 if(mode!='creative')for(let i=0;i<10;i++)if(hb[i]!=null&&!(inv[hb[i]]>0))hb[i]=null;
 iv-=dt;atk-=dt;if(fade>0)fade-=dt;if(DEV.inf)devInf();
 for(let i=fl.length-1;i>=0;i--){const q=fl[i];q.y-=dt*1.6;q.l-=dt;if(q.l<=0)fl.splice(i,1)}
 for(let i=ps.length-1;i>=0;i--){const p=ps[i];p.vy+=20*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt;if(p.l<=0)ps.splice(i,1)}
 if(dead>0){dead-=dt;if(dead<=0){if(mode=='hardcore'){endHC();return}hp=100;food=Math.max(food,50);P.x=spX;P.y=spY?spY+1-P.h-.01:surf0[Math.floor(spX)]-3;P.vx=P.vy=0;mobs.length=0;boss=null;for(const l of lairs)l.active=false;iv=2}return}
 if(mode!='creative'&&!DEV.god)food=Math.max(0,food-dt*.14*[.6,1,1.4][diff]);
 if(food<=0){hp-=dt*2;if(hp<=0){hp=0;dead=3.5;say('Вы погибли от голода…')}}else if(food>60&&hp<100)hp=Math.min(100,hp+dt*1.5);
 if(P.inL)hurt(18);
 if(!ONLINE&&mode!='creative')for(const l of lairs){if(l.alive&&!l.active&&!boss&&Math.abs(P.x-l.x)<34&&Math.abs(P.y-l.y)<40){l.active=true;const m=mk(l.t,l.x,l.y);m.lair=l;say('⚠ '+MD[l.t].boss+' проснулся!')}}
 if(!ONLINE&&boss&&Math.abs(P.x-boss.x)>100){rmMob(boss);if(boss.lair)boss.lair.active=false;boss=null}
 if(!ONLINE){for(let i=mobs.length-1;i>=0;i--)if(mobs[i])mobUpd(mobs[i],dt);spawn(dt)}
 pjUpd(dt)}
/* ---------- отрисовка ---------- */
let camX=0,camY=0;
const lc=document.createElement('canvas'),lg=lc.getContext('2d');
const stars=Array.from({length:80},()=>({x:Math.random(),y:Math.random()*.6,s:Math.random()*2+1,p:Math.random()*6}));
const clouds=Array.from({length:7},(_,i)=>({x:i*260+Math.random()*120,y:40+Math.random()*130,s:.7+Math.random()*.8}));
const mixa=(a,b,k)=>a.map((q,i)=>Math.round(q+(b[i]-q)*k)),rgb=a=>'rgb('+a+')';
function br(i,j){i=i<0?0:i>=W?W-1:i;j=j<0?0:j>=H?H-1:j;const s=sky[i],lt=lit[j*W+i]||0;if(j<s)return Math.max(.4+.6*light,lt);
 const dk=Math.max(j>HELL?.45:.06,1-(j-s)/13);return Math.max(dk*(j>HELL?1:.55+.45*light),lt*.95)}
function mount(col,base,amp,par,f){x.fillStyle=col;x.beginPath();x.moveTo(0,h);for(let i=0;i<=w+8;i+=8){const wx=i+camX*par;x.lineTo(i,base-(Math.sin(wx*f)*amp+Math.sin(wx*f*2.3+2)*amp*.45))}x.lineTo(w,h);x.fill()}
function player(bp){const u=T/16,fx=P.x*T-camX,fy=(P.y+P.h)*T-camY;
 const C=(r,g,b)=>'rgb('+Math.round(r*bp)+','+Math.round(g*bp)+','+Math.round(b*bp)+')';
 x.save();x.translate(Math.round(fx),Math.round(fy));x.scale(P.f,1);
 const s=Math.sin(P.wk*6),l1=Math.max(0,s)*2.5*u,l2=Math.max(0,-s)*2.5*u;
 x.fillStyle=C(52,66,120);x.fillRect(-3.5*u,-8*u,3*u,8*u-l1);x.fillRect(.5*u,-8*u,3*u,8*u-l2);
 const ac=armC();x.fillStyle=ac?C(ac[0],ac[1],ac[2]):C(214,86,70);x.fillRect(-4*u,-18*u,8*u,10*u);
 x.fillStyle=C(240,200,160);x.fillRect(-4*u,-26*u,8*u,8*u);
 x.fillStyle=C(96,60,34);x.fillRect(-4.5*u,-27*u,9*u,3.5*u);x.fillRect(-4.5*u,-27*u,2.5*u,7*u);
 if(ac){x.fillStyle=C(ac[0]*.85,ac[1]*.85,ac[2]*.85);x.fillRect(-4.5*u,-27.5*u,9*u,4.5*u);x.fillRect(-4.5*u,-27.5*u,2*u,8*u)}
 x.fillStyle='#1b1b25';x.fillRect(1.5*u,-22.5*u,1.6*u,1.8*u);
 x.translate(0,-16*u);const ang=mining?-.9+Math.sin(time*18)*.9:.55+Math.sin(time*2)*.05;x.rotate(ang);
 x.fillStyle=C(240,200,160);x.fillRect(0,-1.2*u,5*u,2.4*u);
 x.fillStyle=C(110,72,40);x.fillRect(3*u,-.8*u,10*u,1.6*u);
 x.fillStyle=C(200,208,220);x.fillRect(11.5*u,-5*u,2*u,10*u);
 x.restore()}
function drawMobs(){const u=T/16;
 for(const m of mobs){const d=MD[m.t],K=d.k,sx=Math.round(m.x*T-camX),sy=Math.round(m.y*T-camY),w2=m.w*T,h2=m.h*T,bp=Math.max(.4,br(Math.floor(m.x),Math.floor(m.y))),c=d.c,f=m.fl>0;
  const cl=(q,a)=>f?'#fff':'rgb('+(a||c).map(v=>Math.round(v*q*bp))+')';
  x.save();
  if(K=='slime'){x.translate(sx,sy);x.fillStyle=cl(1);x.beginPath();x.roundRect(-w2/2,h2*.12,w2,h2*.88,[h2*.5,h2*.5,5,5]);x.fill();
   x.fillStyle='rgba(255,255,255,.35)';x.fillRect(-w2*.3,h2*.25,w2*.18,h2*.1);x.fillStyle='#fff';x.fillRect(-w2*.28,h2*.45,w2*.16,h2*.2);x.fillRect(w2*.12,h2*.45,w2*.16,h2*.2);
   x.fillStyle='#111';x.fillRect(-w2*.24+m.f*w2*.03,h2*.5,w2*.08,h2*.12);x.fillRect(w2*.16+m.f*w2*.03,h2*.5,w2*.08,h2*.12);
   if(m.t=='kslime'){x.fillStyle='#ffd34a';x.fillRect(-w2*.25,h2*.02,w2*.5,h2*.1);for(let i=0;i<3;i++)x.fillRect(-w2*.25+i*w2*.22,-h2*.06,w2*.08,h2*.1)}
   if(m.t=='mking'){x.fillStyle='#d9453a';x.beginPath();x.arc(0,h2*.1,w2*.35,Math.PI,0);x.fill();x.fillStyle='#fff';x.fillRect(-w2*.15,-h2*.05,w2*.06,w2*.06);x.fillRect(w2*.08,-h2*.12,w2*.06,w2*.06)}}
  else if(K=='walk'){x.translate(sx,sy+h2);const zs=d.sc||1;x.scale(m.f*zs,zs);const s=Math.max(0,Math.sin(time*8+m.x))*2.5*u,bc=d.bc||c;
   x.fillStyle=cl(.55,bc);x.fillRect(-3.5*u,-8*u,3*u,8*u-s);x.fillRect(.5*u,-8*u,3*u,8*u-(2.5*u-s));
   x.fillStyle=cl(.85,bc);x.fillRect(-4*u,-18*u,8*u,10*u);x.fillStyle=cl(1);x.fillRect(-4*u,-26*u,8*u,8*u);x.fillRect(1*u,-17*u,8*u,2.5*u);
   x.fillStyle='#111';x.fillRect(1.5*u,-22.5*u,1.8*u,1.8*u);x.fillRect(-2*u,-22.5*u,1.8*u,1.8*u)}
  else if(K=='bat'){x.translate(sx,sy+h2/2);const fw=Math.sin(time*18+m.x)*h2*.8;x.fillStyle=cl(.8);
   x.beginPath();x.moveTo(0,0);x.lineTo(-w2*.95,-fw);x.lineTo(-w2*.45,h2*.5);x.fill();x.beginPath();x.moveTo(0,0);x.lineTo(w2*.95,-fw);x.lineTo(w2*.45,h2*.5);x.fill();
   x.fillStyle=cl(1);x.beginPath();x.arc(0,0,w2*.28,0,7);x.fill();x.fillStyle='#ff4d4d';x.fillRect(-w2*.15,-h2*.1,w2*.1,w2*.1);x.fillRect(w2*.05,-h2*.1,w2*.1,w2*.1)}
  else if(K=='ghost'){x.translate(sx,sy+h2/2);x.globalAlpha=.65;x.fillStyle=cl(1);x.beginPath();x.arc(0,-h2*.15,w2*.5,Math.PI,0);x.lineTo(w2*.5,h2*.5);for(let i=0;i<4;i++)x.lineTo(w2*.5-(i+.5)*w2/4,h2*.5-(i%2?0:h2*.15));x.lineTo(-w2*.5,h2*.5);x.fill();x.fillStyle='#223';x.fillRect(-w2*.25,-h2*.2,w2*.14,w2*.18);x.fillRect(w2*.1,-h2*.2,w2*.14,w2*.18)}
  else if(K=='rabbit'){x.translate(sx,sy+h2);x.scale(m.f,1);x.fillStyle=cl(1);x.fillRect(-w2*.45,-h2*.75,w2*.9,h2*.7);x.fillRect(w2*.1,-h2*1.05,w2*.35,h2*.45);x.fillRect(w2*.18,-h2*1.5,w2*.1,h2*.5);x.fillRect(w2*.34,-h2*1.5,w2*.1,h2*.5);x.fillStyle='#fff';x.fillRect(-w2*.5,-h2*.55,w2*.14,h2*.25);x.fillStyle='#111';x.fillRect(w2*.34,-h2*.9,w2*.06,w2*.06)}
  else if(K=='wyrm'){x.translate(sx,sy+h2/2);const q=m.t=='queen';for(let i=7;i>=0;i--){const ox=-m.f*i*w2*.22,oy=Math.sin(time*6+i*.7)*h2*.25;x.fillStyle=f?'#fff':(q&&i%2?'rgb(40,30,20)':'rgb('+c.map(v=>Math.round(v*(1-i*.04)*bp))+')');x.beginPath();x.arc(ox,oy,h2*(.5-i*.03),0,7);x.fill()}
   x.fillStyle='#ffe27a';x.fillRect(m.f*w2*.05,-h2*.15,w2*.08,w2*.08);if(q){x.fillStyle='rgba(220,240,255,.6)';x.beginPath();x.ellipse(-m.f*w2*.2,-h2*.5,w2*.25,h2*.15,.4,0,7);x.fill()}}
  else{x.translate(sx,sy+h2/2);const a=Math.atan2(P.y-m.y-h2/2,P.x-m.x);x.fillStyle=f?'#fff':'#efe4e4';x.beginPath();x.arc(0,0,w2/2,0,7);x.fill();
   x.strokeStyle='rgba(200,40,40,.6)';x.lineWidth=2;x.beginPath();for(let i=0;i<7;i++){const q=i*.9;x.moveTo(Math.cos(q)*w2*.48,Math.sin(q)*w2*.48);x.lineTo(Math.cos(q+.2)*w2*.25,Math.sin(q+.2)*w2*.25)}x.stroke();
   x.fillStyle='#c42b2b';x.beginPath();x.arc(Math.cos(a)*w2*.14,Math.sin(a)*w2*.14,w2*.22,0,7);x.fill();x.fillStyle='#111';x.beginPath();x.arc(Math.cos(a)*w2*.18,Math.sin(a)*w2*.18,w2*.1,0,7);x.fill()}
  x.restore();
  if(!d.boss&&m.hp<m.mhp){x.fillStyle='rgba(0,0,0,.6)';x.fillRect(sx-w2/2,sy-8,w2,4);x.fillStyle='#e0453d';x.fillRect(sx-w2/2,sy-8,w2*m.hp/m.mhp,4)}}
 for(const q of fl){x.globalAlpha=Math.max(0,Math.min(1,q.l));x.fillStyle=q.c;x.font='bold 15px Georgia';x.textAlign='center';x.fillText(q.t,q.x*T-camX,q.y*T-camY)}x.globalAlpha=1;
 for(const p of pj){if(p.ty=='arrow'){x.strokeStyle=p.c;x.lineWidth=3;x.beginPath();x.moveTo(p.x*T-camX,p.y*T-camY);x.lineTo((p.x-p.vx*.035)*T-camX,(p.y-p.vy*.035)*T-camY);x.stroke()}else{x.fillStyle=p.c;x.beginPath();x.arc(p.x*T-camX,p.y*T-camY,5,0,7);x.fill();x.fillStyle='rgba(255,255,255,.7)';x.beginPath();x.arc(p.x*T-camX,p.y*T-camY,2,0,7);x.fill()}}}
function drawWeather(){if(!weather||P.y>surf0[Math.floor(P.x)]+6)return;const sn=bio(P.x)=='snow';x.strokeStyle=sn?'rgba(255,255,255,.85)':'rgba(170,200,255,.55)';x.lineWidth=sn?3:1.5;x.beginPath();
 for(let i=0;i<110;i++){const px=(i*137.5)%w,py=(i*53.3+time*(sn?90:520)*(1+i%3*.15))%h,s2=sn?Math.sin(time+i)*8:0;x.moveTo(px+s2,py);x.lineTo(px+s2-(sn?0:4),py+(sn?3:14))}x.stroke()}
function draw(){
 const camx=Math.round(cam.x*T),camy=Math.round(cam.y*T);camX=camx;camY=camy;
 light=Math.max(0,Math.min(1,.5+Math.sin(t*6.2832)*.75));if(weather)light*=.78;
 const dusk=Math.max(0,1-Math.abs(light-.4)/.3)*.7,k=1-light,g=x.createLinearGradient(0,0,0,h);
 g.addColorStop(0,rgb(mixa([78,160,226],[6,10,30],k)));g.addColorStop(1,rgb(mixa(mixa([190,230,247],[24,34,80],k),[255,150,90],dusk)));x.fillStyle=g;x.fillRect(0,0,w,h);
 const sa=Math.max(0,k*1.3-.2);for(const s of stars){x.fillStyle='rgba(255,255,255,'+(sa*(.5+.5*Math.sin(time*2+s.p))).toFixed(2)+')';x.fillRect(s.x*w,s.y*h,s.s,s.s)}
 const ang=t*6.2832,sx=w*.5-Math.cos(ang)*w*.46,sy=h*.55-Math.sin(ang)*h*.5,mx2=w*.5+Math.cos(ang)*w*.46,my2=h*.55+Math.sin(ang)*h*.5;
 x.fillStyle='#ffe9a0';x.beginPath();x.arc(sx,sy,26,0,7);x.fill();x.fillStyle='rgba(255,233,160,.25)';x.beginPath();x.arc(sx,sy,40,0,7);x.fill();
 x.fillStyle='#e6ecf7';x.beginPath();x.arc(mx2,my2,20,0,7);x.fill();x.fillStyle='#c4cde0';x.beginPath();x.arc(mx2-6,my2-4,4,0,7);x.arc(mx2+6,my2+6,3,0,7);x.fill();
 x.fillStyle='rgba(255,255,255,'+(.15+.7*light).toFixed(2)+')';
 for(const c of clouds){const cx=((c.x+time*8*c.s-camx*.2)%(w+400)+w+400)%(w+400)-200,cy=c.y-camy*.1;x.fillRect(cx,cy,90*c.s,16*c.s);x.fillRect(cx+14*c.s,cy-12*c.s,50*c.s,14*c.s);x.fillRect(cx+60*c.s,cy-6*c.s,40*c.s,10*c.s)}
 const horizon=SURF*T-camy;mount(rgb(mixa([120,160,200],[16,24,52],k)),horizon-10,70,.15,.004);mount(rgb(mixa([84,134,128],[12,24,40],k)),horizon,40,.35,.007);
 const x0=Math.floor(camx/T),y0=Math.floor(camy/T),nx=Math.ceil(w/T)+1,ny=Math.ceil(h/T)+1;
 if(lc.width!=nx||lc.height!=ny){lc.width=nx;lc.height=ny}
 const lid=lg.createImageData(nx,ny),dd=lid.data;
 for(let j=y0;j<y0+ny;j++)for(let i=x0;i<x0+nx;i++){
  if(i<0||i>=W||j<0||j>=H)continue;
  const k4=((j-y0)*nx+(i-x0))*4,sx2=i*T-camx,sy2=j*T-camy,b=world[j*W+i],su=surf0[i],ug=j>su+1;let shade=false;
  const wall=()=>{x.fillStyle=j>HELL?'#3b1a18':j>su+7?'#2e3038':'#4a3829';x.fillRect(sx2,sy2,T,T)};
  if(!b){if(ug){wall();shade=true}}
  else{
   if(ug&&TR[b])wall();
   if(LIQ[b]){const topL=!LIQ[world[(j-1)*W+i]],off=topL?Math.round(4+Math.sin(time*2.5+i*.7)*1.5):0;x.drawImage(A[b][(i+j)%3],0,0,16,16,sx2,sy2+off,T,T-off)}
   else x.drawImage(A[b][(i*7+j*13)%3],sx2,sy2,T,T);
   shade=LIQ[b]==2?false:!(TR[b]&&!ug)}
  dd[k4]=2;dd[k4+1]=3;dd[k4+2]=12;dd[k4+3]=shade?Math.round((1-Math.min(1,br(i,j)))*255):0}
 lg.putImageData(lid,0,0);x.imageSmoothingEnabled=true;x.drawImage(lc,0,0,nx,ny,x0*T-camx,y0*T-camy,nx*T,ny*T);x.imageSmoothingEnabled=false;
 drawMobs();drawPlayers();
 x.globalAlpha=dead>0?.25:(iv>0&&Math.floor(time*20)%2?.45:1);player(Math.max(.3,br(Math.floor(P.x),Math.floor(P.y+.8))));x.globalAlpha=1;
 for(let j=Math.floor(P.y)-1;j<=Math.floor(P.y)+2;j++)for(let i=Math.floor(P.x)-2;i<=Math.floor(P.x)+2;i++){const b=G(i,j);if(b==leaves||b==pine||b==bleaf||b==cap){x.globalAlpha=.55;x.drawImage(A[b][(i*7+j*13)%3],i*T-camx,j*T-camy,T,T);x.globalAlpha=1}}
 for(const p of ps){x.fillStyle=rgb(p.c);x.fillRect(p.x*T-camx,p.y*T-camy,4,4)}
 if(mt.p>0&&mt.i==ms.ti&&mt.j==ms.tj){const sx3=mt.i*T-camx,sy3=mt.j*T-camy;x.fillStyle='rgba(0,0,0,'+(mt.p*.4).toFixed(2)+')';x.fillRect(sx3,sy3,T,T);
  x.strokeStyle='rgba(0,0,0,.65)';x.lineWidth=2;x.beginPath();
  if(mt.p>.2){x.moveTo(sx3+T*.2,sy3+T*.15);x.lineTo(sx3+T*.5,sy3+T*.5);x.lineTo(sx3+T*.45,sy3+T*.8)}
  if(mt.p>.5){x.moveTo(sx3+T*.5,sy3+T*.5);x.lineTo(sx3+T*.85,sy3+T*.35)}
  if(mt.p>.75){x.moveTo(sx3+T*.5,sy3+T*.5);x.lineTo(sx3+T*.15,sy3+T*.7);x.moveTo(sx3+T*.7,sy3+T*.1);x.lineTo(sx3+T*.65,sy3+T*.45)}
  x.stroke()}
 x.strokeStyle=ms.ok?'rgba(255,255,255,.9)':'rgba(255,90,90,.6)';x.lineWidth=2;x.strokeRect(ms.ti*T-camx+1,ms.tj*T-camy+1,T-2,T-2);
 const v=x.createRadialGradient(w/2,h/2,Math.min(w,h)*.35,w/2,h/2,Math.max(w,h)*.75);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.4)');x.fillStyle=v;x.fillRect(0,0,w,h);
 if(P.inW){x.fillStyle='rgba(40,100,210,.18)';x.fillRect(0,0,w,h)}if(P.inL){x.fillStyle='rgba(255,90,20,.25)';x.fillRect(0,0,w,h)}
 drawWeather();if(fade>0){x.fillStyle='rgba(0,0,0,'+Math.min(1,fade).toFixed(2)+')';x.fillRect(0,0,w,h)}
 hud()}
/* ---------- интерфейс ---------- */
function icon(k,cx,cy,s){if(typeof k=='number'){x.drawImage(A[k][0],cx,cy,s,s)}else{x.font=Math.floor(s*.78)+'px serif';x.textAlign='center';x.fillStyle='#fff';x.fillText(X[k].e,cx+s/2,cy+s*.8)}}
function bar(bx,by,bw,bh,f,col,txt){x.fillStyle='rgba(0,0,0,.6)';x.fillRect(bx,by,bw,bh);x.fillStyle=col;x.fillRect(bx+2,by+2,(bw-4)*Math.max(0,f),bh-4);x.strokeStyle='rgba(255,255,255,.5)';x.lineWidth=1;x.strokeRect(bx+.5,by+.5,bw-1,bh-1);x.fillStyle='#fff';x.font='bold 11px Georgia';x.textAlign='center';x.fillText(txt,bx+bw/2,by+bh-3)}
function invList(){const a=Object.keys(inv).filter(k=>inv[k]>0).map(k=>isNaN(+k)?k:+k);a.sort((p,q)=>((typeof p=='number')?0:1)-((typeof q=='number')?0:1)||(typeof p=='number'?p-q:nameOf(p).localeCompare(nameOf(q))));return a}
function pgeo(){const pw=Math.min(820,w-16),ph=Math.min(540,h-20),px=(w-pw)/2,py=(h-ph)/2,lw=Math.floor(pw*.36);return{pw,ph,px,py,lw,rx:px+lw+10,rw:pw-lw-20}}
const visR=()=>{const st=stations(),c=CATS[tab];return R.filter(r=>(tab==0||r.cat==c)&&(!onlyCan||can(r,st)))};
let isc=0;
function panel(){const g=pgeo(),st=stations();x.fillStyle='rgba(6,8,18,.88)';x.fillRect(0,0,w,h);x.fillStyle='#1a2038';x.fillRect(g.px,g.py,g.pw,g.ph);x.strokeStyle='#ffd76a';x.lineWidth=2;x.strokeRect(g.px,g.py,g.pw,g.ph);
 x.fillStyle='#ffd76a';x.font='bold 17px Georgia';x.textAlign='left';x.fillText('Инвентарь',g.px+12,g.py+26);
 const items=invList(),cell=44,cols=Math.max(1,Math.floor((g.lw-12)/cell));let hov='';
 x.save();x.beginPath();x.rect(g.px,g.py+36,g.lw,g.ph-70);x.clip();
 items.forEach((k,n)=>{const cx=g.px+10+(n%cols)*cell,cy=g.py+42+Math.floor(n/cols)*cell-isc;if(cy<g.py||cy>g.py+g.ph)return;
  x.fillStyle=hb.includes(k)?'rgba(255,215,106,.22)':'rgba(255,255,255,.08)';x.fillRect(cx,cy,cell-4,cell-4);icon(k,cx+6,cy+4,28);
  x.font='bold 11px Georgia';x.textAlign='right';x.fillStyle='#fff';x.fillText(mode=='creative'?'∞':inv[k],cx+cell-7,cy+cell-8);
  if(ms.x>=cx&&ms.x<cx+cell-4&&ms.y>=cy&&ms.y<cy+cell-4&&ms.y>g.py+36&&ms.y<g.py+g.ph-34)hov=nameOf(k)});
 x.restore();
 x.textAlign='left';x.fillStyle='#cfd6ee';x.font='12px Georgia';x.fillText(hov||'Урон '+sw()+' · копание ×'+pickSpd()+' · защита '+defn(),g.px+12,g.py+g.ph-12);
 const tw=g.rw/CATS.length;CATS.forEach((c,n)=>{const bx=g.rx+n*tw;x.fillStyle=n==tab?'#ffd76a':'rgba(255,255,255,.1)';x.fillRect(bx+1,g.py+8,tw-2,26);x.fillStyle=n==tab?'#1b1206':'#fff';x.font='bold 11px Georgia';x.textAlign='center';x.fillText(c,bx+tw/2,g.py+25)});
 const list=visR(),ly=g.py+42,lh=g.ph-80;
 x.save();x.beginPath();x.rect(g.rx,ly,g.rw,lh);x.clip();
 list.forEach((r,n)=>{const ry=ly+n*46-rsc;if(ry<ly-46||ry>ly+lh)return;const ok=can(r,st);
  x.fillStyle=ok?'rgba(90,200,110,.28)':'rgba(255,255,255,.06)';x.fillRect(g.rx,ry,g.rw,42);icon(r.o[0],g.rx+6,ry+5,30);
  x.textAlign='left';x.fillStyle=ok?'#fff':'#8a92ad';x.font='bold 13px Georgia';x.fillText(r.n+(r.st?'  ['+({bench:'верстак',furnace:'печь',anvil:'наковальня'})[r.st]+']':''),g.rx+42,ry+17);
  x.font='11px Georgia';x.fillText(own(r)?'Уже есть':Object.entries(r.i).map(([k,v])=>nameOf(k)+' '+Math.min(inv[k]||0,999)+'/'+v).join(', '),g.rx+42,ry+34)});
 x.restore();
 x.fillStyle=onlyCan?'#ffd76a':'rgba(255,255,255,.1)';x.fillRect(g.rx,g.py+g.ph-30,180,22);x.fillStyle=onlyCan?'#1b1206':'#fff';x.font='bold 11px Georgia';x.textAlign='center';x.fillText('Только доступные: '+(onlyCan?'да':'нет'),g.rx+90,g.py+g.ph-15);
 x.textAlign='right';x.fillStyle='#cfd6ee';x.font='11px Georgia';x.fillText('Рядом: '+(Object.keys(st).map(k=>({bench:'верстак',furnace:'печь',anvil:'наковальня'})[k]).join(', ')||'нет станций'),g.rx+g.rw,g.py+g.ph-15)}
function invClick(){const g=pgeo(),items=invList(),cell=44,cols=Math.max(1,Math.floor((g.lw-12)/cell));
 if(ms.x<g.rx&&ms.y>g.py+36&&ms.y<g.py+g.ph-34){items.forEach((k,n)=>{const cx=g.px+10+(n%cols)*cell,cy=g.py+42+Math.floor(n/cols)*cell-isc;if(ms.x>=cx&&ms.x<cx+cell-4&&ms.y>=cy&&ms.y<cy+cell-4&&(typeof k=='number'||X[k].hb)){for(let q=0;q<10;q++)if(hb[q]===k)hb[q]=null;hb[sel]=k}});return}
 const tw=g.rw/CATS.length;if(ms.y>=g.py+8&&ms.y<g.py+34&&ms.x>=g.rx){const n=Math.floor((ms.x-g.rx)/tw);if(n>=0&&n<CATS.length){tab=n;rsc=0}return}
 if(ms.y>=g.py+g.ph-30&&ms.x>=g.rx&&ms.x<g.rx+180){onlyCan=!onlyCan;rsc=0;return}
 if(ms.x>=g.rx&&ms.y>=g.py+42&&ms.y<g.py+g.ph-38){visR().forEach((r,n)=>{const ry=g.py+42+n*46-rsc;if(ms.y>=ry&&ms.y<ry+42)craft(r)})}}
function hud(){
 const bw=220,bx=(w-bw)/2;
 if(invOpen)panel();drawNetHud();
 bar(bx,12,bw,16,hp/100,'#d8403a','❤ '+Math.ceil(hp)+(defn()?'  🛡'+defn():''));bar(bx,32,bw,14,food/100,'#e3993a','🍖 '+Math.ceil(food));
 const S=Math.min(46,Math.floor((w-24)/10)-6),gp=6,tw2=10*(S+gp)-gp,hx=(w-tw2)/2,hy=h-S-16;
 for(let n=0;n<10;n++){const X0=hx+n*(S+gp),k=hb[n];x.fillStyle=n==sel?'rgba(255,220,110,.35)':'rgba(14,18,32,.72)';x.fillRect(X0,hy,S,S);x.strokeStyle=n==sel?'#ffd76a':'rgba(255,255,255,.25)';x.lineWidth=n==sel?3:1;x.strokeRect(X0+.5,hy+.5,S-1,S-1);
  if(k!=null){x.globalAlpha=inv[k]>0||mode=='creative'?1:.3;icon(k,X0+(S-S*.7)/2,hy+4,S*.7);x.globalAlpha=1;
   x.fillStyle='#fff';x.font='bold 12px Georgia';x.textAlign='right';x.shadowColor='#000';x.shadowBlur=3;x.fillText(mode=='creative'?'∞':inv[k]||0,X0+S-4,hy+S-4);x.shadowBlur=0}
  x.fillStyle='rgba(255,255,255,.6)';x.font='10px Georgia';x.textAlign='left';x.fillText((n+1)%10,X0+3,hy+11)}
 x.textAlign='center';x.fillStyle='#fff';x.font='14px Georgia';x.shadowColor='#000';x.shadowBlur=4;x.fillText(hb[sel]!=null?nameOf(hb[sel]):'',w/2,hy-8);
 x.textAlign='left';x.font='13px Georgia';x.fillText('🍎'+(inv.apple||0)+'  🍖'+(inv.meat||0)+'  🍲'+(inv.stew||0)+'  🧪'+(inv.pot||0),12,h-14);
 const hr=(6+t*24)%24,hh2=Math.floor(hr),mm=Math.floor((hr-hh2)*60);
 x.textAlign='right';x.font='bold 15px Georgia';x.fillText('День '+day+' · '+String(hh2).padStart(2,'0')+':'+String(mm).padStart(2,'0'),w-14,28);
 if(toastT>0){x.globalAlpha=Math.min(1,toastT);x.textAlign='center';x.font='bold 17px Georgia';x.fillText(toast,w/2,hy-34);x.globalAlpha=1}
 x.shadowBlur=0;
 if(boss){const W2=Math.min(420,w-40);bar((w-W2)/2,62,W2,18,boss.hp/boss.mhp,'#8a2be2',MD[boss.t].boss)}
 {const mw=mapBig?Math.min(w-40,W):200,mh=mw*H/W,m0=mapBig?(w-mw)/2:w-mw-12,n0=mapBig?(h-mh)/2:70;
  x.globalAlpha=.92;x.drawImage(MM,m0,n0,mw,mh);x.globalAlpha=1;x.strokeStyle='#fff';x.lineWidth=1;x.strokeRect(m0+.5,n0+.5,mw,mh);
  for(const m of mobs){const bs=MD[m.t].boss;x.fillStyle=bs?'#c050ff':MD[m.t].pass?'#fff':'#ff5a5a';x.fillRect(m0+m.x/W*mw-1,n0+m.y/H*mh-1,bs?5:3,bs?5:3)}
  x.fillStyle='#c050ff';for(const l of lairs)if(l.alive)x.fillRect(m0+l.x/W*mw-2,n0+l.y/H*mh-2,5,5);
  x.fillStyle='#fff';x.fillRect(m0+P.x/W*mw-2,n0+P.y/H*mh-2,4,4);
  const ix=Math.floor(P.x),dep=Math.max(0,Math.round(P.y-surf0[ix])),bn=P.y>HELL?'Адские пустоши':P.y<38?'Небо':dep>8?'Подземелье':BL[bm[Math.max(0,Math.min(W-1,ix))]];
  x.textAlign='right';x.font='13px Georgia';x.fillStyle='#fff';x.shadowColor='#000';x.shadowBlur=3;x.fillText(MN[mode]+' · '+bn+(dep>8?' · '+dep+' м':'')+(mapBig?'':'  ·  M — карта'),w-14,mapBig?n0-8:n0+mh+16);x.shadowBlur=0}
 if(dead>0){x.fillStyle='rgba(120,0,0,.45)';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.font='bold 34px Georgia';x.textAlign='center';x.fillText('Вы погибли',w/2,h/2);x.font='16px Georgia';x.fillText(mode=='hardcore'?'Хардкор: мир будет удалён':'Возрождение…',w/2,h/2+30)}}
/* ---------- ввод ---------- */
const hbGeo=()=>{const S=Math.min(46,Math.floor((w-24)/10)-6),gp=6,tw2=10*(S+gp)-gp;return{S,gp,hx:(w-tw2)/2,hy:h-S-16}};
function hotbarClick(){const g=hbGeo();if(ms.y<g.hy||ms.y>g.hy+g.S)return false;for(let n=0;n<10;n++){const X0=g.hx+n*(g.S+g.gp);if(ms.x>=X0&&ms.x<X0+g.S){sel=n;return true}}return false}
addEventListener('keydown',e=>{if(menuOn||typingChat)return;keys[e.code]=true;
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'].includes(e.code))e.preventDefault();
 const d=/^Digit([0-9])$/.exec(e.code);if(d)sel=(+d[1]+9)%10;
 if(e.repeat)return;
 if(e.code=='Tab'||e.code=='KeyE'||e.code=='KeyI'){invOpen=!invOpen;rsc=0;isc=0}
 if(e.code=='KeyF')eat();if(e.code=='KeyH')drink();if(e.code=='KeyM')mapBig=!mapBig;if(e.code=='KeyB')summon();if(e.code=='KeyQ')interact();
 if(e.code=='KeyC'&&invOpen)onlyCan=!onlyCan;
 if(e.code=='Escape'){if(invOpen)invOpen=false;else if(ONLINE)NETH.pause();else if(inGame){saveWorld();mainScreen()}}});
addEventListener('keyup',e=>{keys[e.code]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;ms.l=ms.r=false});
cv.addEventListener('mousemove',e=>{ms.x=e.offsetX;ms.y=e.offsetY});
cv.addEventListener('mousedown',e=>{ms.x=e.offsetX;ms.y=e.offsetY;
 if(hotbarClick())return;
 if(invOpen){if(e.button==0)invClick();return}
 if(e.button==0)ms.l=true;if(e.button==2)ms.r=true;if(ms.l)P.f=ms.x>w/2?1:-1});
addEventListener('mouseup',e=>{if(e.button==0)ms.l=false;if(e.button==2)ms.r=false});
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('wheel',e=>{e.preventDefault();
 if(invOpen){const g=pgeo();if(ms.x<g.rx){const cols=Math.max(1,Math.floor((g.lw-12)/44)),mx2=Math.max(0,Math.ceil(invList().length/cols)*44-(g.ph-80));isc=Math.max(0,Math.min(mx2,isc+e.deltaY*.5))}
  else{rsc=Math.max(0,Math.min(Math.max(0,visR().length*46-(g.ph-80)),rsc+e.deltaY*.5))}return}
 sel=(sel+(e.deltaY>0?1:9))%10},{passive:false});
/* ---------- сохранения ---------- */
const $m=document.getElementById('menu'),$mb=document.getElementById('mb');
let menuOn=true,inGame=false,cur=null,saveT=30,nsel={mode:'survival',diff:1};
const MN={survival:'Выживание',creative:'Творческий',hardcore:'Хардкор'},DN=['Лёгкая','Нормальная','Сложная'];
const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const LS={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const idxGet=()=>{try{return JSON.parse(LS.get('dig2-idx')||'[]')}catch(e){return[]}};
function enc(){const s=[];let v=world[0],c=0;for(let k=0;k<world.length;k++){const b=world[k];if(b==v&&c<50000)c++;else{s.push(String.fromCharCode(v+256,c+256));v=b;c=1}}s.push(String.fromCharCode(v+256,c+256));return s.join('')}
function dec(str){let k=0;for(let q=0;q<str.length;q+=2){const v=str.charCodeAt(q)-256,c=str.charCodeAt(q+1)-256;world.fill(v,k,k+c);k+=c}}
function saveWorld(){if(!cur||(mode=='hardcore'&&dead>0))return;
 const o={name:cur.name,seed:cur.seed,mode,diff,t,day,hp,food,inv,hb:hb.slice(),x:P.x,y:P.y,sp:spX,spy:spY,lairs,s:Array.from(surf0),b:Array.from(bm).join(''),w:enc()};
 if(LS.set('dig2-w-'+cur.id,JSON.stringify(o))){const ix=idxGet().filter(q=>q.id!=cur.id);ix.unshift({id:cur.id,name:cur.name,mode,diff,day});LS.set('dig2-idx',JSON.stringify(ix.slice(0,8)))}else say('Не удалось сохранить мир (нет места)')}
function hashSeed(s){let hh=1779033703;for(let i=0;i<s.length;i++){hh=Math.imul(hh^s.charCodeAt(i),3432918353);hh=hh<<13|hh>>>19}return(hh>>>0)%2147483646+1}
function resetState(){for(const k in inv)delete inv[k];hb.fill(null);sel=0;
 if(mode=='creative'){for(let id=1;id<NB;id++)if(id!=bedrock&&!LIQ[id])inv[id]=999;for(const k in X)inv[k]=999;[dirt,stone,plank,torch,glass,water,lava,bed,chest,'pot'].forEach((k,i)=>{hb[i]=k});inv[water]=999;inv[lava]=999}
 else{add(dirt,12);add(torch,8);add('pc',1);add('sc',1)}
 hp=100;food=100;iv=0;dead=0;atk=0;boss=null;mobs.length=0;pj.length=0;fl.length=0;ps.length=0;t=.08;day=1;weather=0;fade=0;
 let bi=W/2;for(let i=W/2-30;i<W/2+30;i++)if(surf0[i]<surf0[bi])bi=i;
 spX=bi+.5;spY=0;P.x=spX;P.y=surf0[bi]-3;P.vx=P.vy=0;P.g=false;cam.x=P.x-w/T/2;cam.y=P.y-h/T/2;relightAll()}
function enterGame(){inGame=true;menuOn=false;invOpen=false;$m.style.display='none'}
function newWorld(txt,md,df){const sv=txt.trim()||String(Math.floor(Math.random()*1e9));
 $mb.innerHTML='<h2>Создание мира…</h2><p class=sub>Генерация карты, это займёт несколько секунд</p>';
 setTimeout(()=>{sd=hashSeed(sv);gen();mmAll();cur={id:Date.now().toString(36),name:'Мир «'+sv+'»',seed:sv};mode=md;diff=df;resetState();saveWorld();enterGame()},50)}
function loadWorld(id){try{const raw=LS.get('dig2-w-'+id);if(!raw)return false;const o=JSON.parse(raw);dec(o.w);
 for(let i=0;i<W;i++){surf0[i]=o.s[i];bm[i]=+o.b[i];calcSky(i)}
 lairs=o.lairs;for(const l of lairs)l.active=false;mode=o.mode;diff=o.diff;cur={id,name:o.name,seed:o.seed};mmAll();relightAll();
 for(const k in inv)delete inv[k];Object.assign(inv,o.inv);for(let i=0;i<10;i++)hb[i]=o.hb[i]===undefined?null:o.hb[i];sel=0;
 hp=o.hp;food=o.food;t=o.t;day=o.day;spX=o.sp;spY=o.spy||0;P.x=o.x;P.y=o.y;P.vx=P.vy=0;
 iv=0;dead=0;boss=null;mobs.length=0;pj.length=0;fl.length=0;ps.length=0;cam.x=P.x-w/T/2;cam.y=P.y-h/T/2;enterGame();return true}catch(e){return false}}
function endHC(){if(ONLINE){NETH.hcdead();return}LS.del('dig2-w-'+cur.id);LS.set('dig2-idx',JSON.stringify(idxGet().filter(q=>q.id!=cur.id)));inGame=false;cur=null;dead=0;mainScreen('Хардкор: вы погибли, мир удалён навсегда.')}
/* ---------- меню ---------- */
function mainScreen(msg){menuOn=true;const ix=idxGet();let h2='<div class=logo>'+LOGO+'</div><p class=sub>Песочница в мире пикселей</p>';
 if(msg)h2+='<p class=msg>'+msg+'</p>';
 if(inGame)h2+='<button class=pri id=bRes>Вернуться в игру</button>';
 else if(ix.length)h2+='<button class=pri data-play='+ix[0].id+'>Продолжить: '+esc(ix[0].name)+'</button>';
 h2+='<button class='+(inGame||ix.length?'':'pri')+' id=bNew>Новый мир</button>';
 if(!inGame)h2+='<button class=online id=bOnline>🌐 Играть онлайн</button>';
 if(ix.length){h2+='<div class=lst>';for(const q of ix)h2+='<div class=wr><div><b>'+esc(q.name)+'</b><span>'+MN[q.mode]+' · '+DN[q.diff]+' · день '+q.day+'</span></div><button data-play='+q.id+'>Играть</button><button class=dng data-del='+q.id+'>✕</button></div>';h2+='</div>'}
 if(inGame)h2+='<button id=bExit>Сохранить и выйти в меню</button>';
 $mb.innerHTML=h2;$m.style.display='flex'}
const HINT={survival:'Добывайте, стройте, сражайтесь. После смерти — возрождение.',creative:'Бесконечные блоки, полёт на Пробел, враги не нападают.',hardcore:'Одна жизнь. Погибли — мир удалён навсегда.'};
function pillSync(){for(const g of $mb.querySelectorAll('.pills'))for(const b of g.children)b.className=String(nsel[g.dataset.k])==b.dataset.v?'on':'';const hh=document.getElementById('mh');if(hh)hh.textContent=HINT[nsel.mode]}
function newScreen(){$mb.innerHTML='<h2>Новый мир</h2><label>Сид (пусто — случайный)</label><div class=row2><input id=seedIn maxlength=24 placeholder=например:\u00a012345><button id=dice>🎲</button></div><label>Режим</label><div class=pills data-k=mode><button data-v=survival>Выживание</button><button data-v=creative>Творческий</button><button data-v=hardcore>Хардкор</button></div><p class=hint id=mh></p><label>Сложность</label><div class=pills data-k=diff><button data-v=0>Лёгкая</button><button data-v=1>Нормальная</button><button data-v=2>Сложная</button></div><button class=pri id=bCreate>Создать мир</button><button id=bBack>Назад</button>';pillSync()}
$mb.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.play){if(!loadWorld(b.dataset.play))mainScreen('Не удалось загрузить мир');return}
 if(b.dataset.del){if(b.dataset.armed){LS.del('dig2-w-'+b.dataset.del);LS.set('dig2-idx',JSON.stringify(idxGet().filter(q=>q.id!=b.dataset.del)));mainScreen()}else{b.dataset.armed=1;b.textContent='Точно?'}return}
 if(b.parentNode.classList.contains('pills')){const k=b.parentNode.dataset.k;nsel[k]=k=='diff'?+b.dataset.v:b.dataset.v;pillSync();return}
 const id=b.id;if(id=='bNew')newScreen();else if(id=='bBack')mainScreen();else if(id=='bRes'){menuOn=false;$m.style.display='none'}
 else if(id=='bExit'){saveWorld();inGame=false;cur=null;mainScreen()}
 else if(id=='dice')document.getElementById('seedIn').value=Math.floor(Math.random()*1e9);
 else if(id=='bCreate')newWorld(document.getElementById('seedIn').value,nsel.mode,nsel.diff);else if(id=='bOnline')NETH.menu()});
addEventListener('beforeunload',()=>{if(inGame&&!menuOn)saveWorld()});
/* ---------- главный цикл ---------- */
let last=performance.now(),acc=0;
function loop(n){const dt=Math.max(0,Math.min(.05,(n-last)/1000));last=n;if(menuOn){requestAnimationFrame(loop);return}
 time+=dt;saveT-=dt;if(saveT<=0){saveT=30;if(inGame&&dead<=0)saveWorld()}
 helpT-=dt;if(helpT<=0)document.getElementById('help').style.opacity=0;
 t+=dt/150;if(t>=1){t-=1;day++}
 acc+=dt;while(acc>=1/60){phys(1/60);acc-=1/60}
 if(!ONLINE&&(frame++%3)==0)liqStep();
 if(ms.l&&!invOpen)P.f=ms.x+cam.x*T>P.x*T?1:-1;
 const tx=P.x-w/T/2,ty=P.y-h/T/2;cam.x+=(tx-cam.x)*Math.min(1,dt*8);cam.y+=(ty-cam.y)*Math.min(1,dt*8);
 cam.x=Math.max(0,Math.min(W-w/T,cam.x));cam.y=Math.max(0,Math.min(H-h/T,cam.y));
 if(!invOpen&&dead<=0){act(dt);if(keys.KeyR)shoot()}
 toastT-=dt;upd(dt);if(ONLINE)netTick(dt);
 draw();requestAnimationFrame(loop)}
if(!SRVMODE){resetState();mainScreen();requestAnimationFrame(loop)}

/* ===== серверный режим: API для комнат ===== */
if(SRVMODE){
const NS_=NETSERVER,shadow=new Uint16Array(W*H);let changes=[],liqT=0;
const aim=p=>{P.x=p.x;P.y=p.y;P.vx=p.vx||0;P.vy=p.vy||0;iv=p.iv||0;dead=0;NS_.cur=p};
const upLight=()=>{light=Math.max(0,Math.min(1,.5+Math.sin(t*6.2832)*.75));if(weather)light*=.78};
function dfRegion(i0,i1,j0,j1){for(let j=Math.max(1,j0);j<=Math.min(H-2,j1);j++)for(let i=Math.max(1,i0);i<=Math.min(W-2,i1);i++){const k=j*W+i;if(world[k]!==shadow[k]){shadow[k]=world[k];changes.push([i,j,world[k]])}}}
NS_.hurt=(d,mx)=>{const p=NS_.cur;if(!p||p.iv>0)return;p.iv=.7;iv=.7;NS_.send(p,{t:'hurt',d:+(+d).toFixed(1),mx:+(mx||0).toFixed(2)})};
NS_.loot=(id,n,q)=>{const p=NS_.cur;if(!p)return;if(q){for(const o of NS_.players.values())if(o.joined&&!o.dead&&Math.abs(o.x-p.x)<90)NS_.send(o,{t:'loot',k:id,n,q:1})}else NS_.send(p,{t:'loot',k:id,n,q:0})};
NS_.say=s=>NS_.broadcast({t:'chat',sys:1,m:s});
const dumpAll=()=>({w:enc(),s:Array.from(surf0),b:Array.from(bm).join(''),lairs:lairs.map(l=>({t:l.t,x:l.x,y:l.y,alive:l.alive})),mode,diff,t,day,weather});
NS_.api={
 newWorld(seed,md,df){sd=hashSeed(String(seed));gen();mode=md;diff=df;t=.08;day=1;weather=0;wT=40;mobs.length=0;boss=null;relightAll();shadow.set(world);changes=[]},
 load(o){dec(o.w);for(let i=0;i<W;i++){surf0[i]=o.s[i];bm[i]=+o.b[i];calcSky(i)}lairs=o.lairs;for(const l of lairs)l.active=false;mode=o.mode;diff=o.diff;t=o.t;day=o.day;weather=0;wT=40;mobs.length=0;boss=null;relightAll();shadow.set(world);changes=[]},
 dump:dumpAll,
 clock:()=>({t:+t.toFixed(4),day,weather}),
 flush(){const c=changes;changes=[];return c},
 itemKey(k){if(typeof k==='number'&&Number.isInteger(k)&&k>=1&&k<NB&&k!=bedrock)return k;if(typeof k==='string'){if(X[k])return k;if(ID[k]&&ID[k]!=bedrock)return ID[k];const n=+k;if(Number.isInteger(n)&&n>=1&&n<NB&&n!=bedrock)return n}return null},
 mobTypes:()=>Object.keys(MD),
 lairList:()=>lairs.map(l=>({t:l.t,n:MD[l.t].boss,x:l.x,y:l.y,alive:l.alive})),
 mobCount:()=>mobs.length,
 cell:(i,j)=>G(i,j),
 reset(){mobs.length=0;boss=null;for(const l of lairs)l.active=false},
 setTime(v){t=((+v%1)+1)%1},
 setWeather(v){weather=v?1:0;wT=40+Math.random()*80},
 edit(p,i,j,b){if(!(Number.isInteger(i)&&Number.isInteger(j)&&Number.isInteger(b)))return false;if(!(i>1&&i<W-1&&j>1&&j<H-2)||!(b>=0&&b<NB))return false;
  if(p.role!=='dev'&&Math.hypot(i+.5-p.x,j+.5-(p.y+.85))>13)return false;
  const cur=world[j*W+i];if(cur===bedrock)return false;
  if(b===0){if(!cur)return false}else if(cur&&!NS[cur])return false;
  world[j*W+i]=b;shadow[j*W+i]=b;calcSky(i);if(LGT[cur]||LGT[b])relight(i,j);changes.push([i,j,b]);return true},
 chest(p,i,j){if(!(Number.isInteger(i)&&Number.isInteger(j))||Math.hypot(i+.5-p.x,j+.5-(p.y+.85))>8)return false;if(G(i,j)!==chest)return false;world[j*W+i]=chesto;shadow[j*W+i]=chesto;changes.push([i,j,chesto]);return true},
 hit(p,id,d,melee,sl){const m=mobs.find(q=>q.id===id);if(!m)return;if(Math.abs(m.x-p.x)>12||Math.abs(m.y-p.y)>12)return;d=Math.min(Math.max(1,+d||1),p.role==='dev'?100000:400);aim(p);if(sl)m.sl=3;dmgMob(m,d,!!melee)},
 summon(p,tp,x,y){if(boss||!MD[tp]||!MD[tp].boss)return false;aim(p);mk(tp,Math.max(2,Math.min(W-2,+x||p.x)),Math.max(2,Math.min(H-4,+y||p.y-5)));say('⚠ '+MD[tp].boss+' пробудился!');return true},
 spawnMob(p,tp,x,y){if(!MD[tp])return false;aim(p);mk(tp,x,y);return true},
 killMobs(){const n=mobs.length;mobs.length=0;boss=null;for(const l of lairs)l.active=false;return n},
 snap(p){const out=[];for(const m of mobs){if(Math.abs(m.x-p.x)<70&&Math.abs(m.y-p.y)<50)out.push([m.id,m.t,+m.x.toFixed(2),+m.y.toFixed(2),m.f,Math.round(m.hp),Math.round(m.mhp),m.fl>0?1:0,m.sl>0?1:0])}return out},
 tick(dt,plist){
  t+=dt/150;if(t>=1){t-=1;day++}upLight();
  wT-=dt;if(wT<=0){weather=Math.random()<.3?1:0;wT=40+Math.random()*80}
  fl.length=0;ps.length=0;
  const al=plist.filter(p=>!p.dead);
  for(const p of plist)p.iv=Math.max(0,(p.iv||0)-dt);
  if(!al.length)return;
  if(mode!='creative'){
   for(const l of lairs){if(l.alive&&!l.active&&!boss){for(const p of al)if(Math.abs(p.x-l.x)<34&&Math.abs(p.y-l.y)<40){aim(p);l.active=true;const m=mk(l.t,l.x,l.y);m.lair=l;say('⚠ '+MD[l.t].boss+' проснулся!');break}}}
   if(boss){let near=false;for(const p of al)if(Math.abs(p.x-boss.x)<=100)near=true;if(!near){rmMob(boss);if(boss.lair)boss.lair.active=false;boss=null}}
  }
  for(let i=mobs.length-1;i>=0;i--){const m=mobs[i];if(!m)continue;let best=null,bd=1e9;for(const p of al){const d=Math.abs(p.x-m.x)+Math.abs(p.y-m.y)*.5;if(d<bd){bd=d;best=p}}
   if(!best){if(m!==boss)rmMob(m);continue}aim(best);mobUpd(m,dt);best.iv=Math.max(best.iv||0,iv)}
  for(const p of al){aim(p);spawn(dt)}
  if(mobs.length>140)mobs.splice(0,mobs.length-140);
  if(++liqT%3==0)for(const p of al){aim(p);liqStep();dfRegion(Math.floor(p.x)-50,Math.floor(p.x)+50,Math.floor(p.y)-30,Math.floor(p.y)+34)}
 }
};
}
