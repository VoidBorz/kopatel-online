'use strict';
// Минимальная реализация WebSocket (RFC 6455) без внешних зависимостей.
const crypto=require('crypto');
const GUID='258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
class Conn{
 constructor(socket){this.socket=socket;this.buf=Buffer.alloc(0);this.h={};this.readyState=1;this.frag=[];this.fragOp=0;
  socket.setNoDelay(true);socket.on('data',d=>this._data(d));socket.on('close',()=>this._closed());socket.on('error',()=>this._closed())}
 on(ev,fn){this.h[ev]=fn;return this}
 _emit(ev,a){if(this.h[ev])this.h[ev](a)}
 _data(d){this.buf=Buffer.concat([this.buf,d]);if(this.buf.length>3e6){this.terminate();return}let guard=0;while(guard++<200&&this._frame()){}}
 _frame(){const b=this.buf;if(b.length<2)return false;const fin=!!(b[0]&128),op=b[0]&15,masked=!!(b[1]&128);let len=b[1]&127,off=2;
  if(len===126){if(b.length<4)return false;len=b.readUInt16BE(2);off=4}else if(len===127){if(b.length<10)return false;len=Number(b.readBigUInt64BE(2));off=10}
  if(len>1e6){this.terminate();return false}
  const need=off+(masked?4:0)+len;if(b.length<need)return false;
  let payload=b.subarray(off+(masked?4:0),need);
  if(masked){const mk=b.subarray(off,off+4);payload=Buffer.from(payload);for(let i=0;i<payload.length;i++)payload[i]^=mk[i&3]}
  this.buf=b.subarray(need);
  if(op===8){this.close();return false}
  if(op===9){this._write(10,payload);return true}
  if(op===10){this._emit('pong');return true}
  if(op===1||op===2){this.fragOp=op;this.frag=[payload]}else if(op===0)this.frag.push(payload);
  if(fin&&(op===0||op===1||op===2)){const full=Buffer.concat(this.frag);this.frag=[];this._emit('message',this.fragOp===1?full.toString('utf8'):full)}
  return true}
 _write(op,payload){if(this.readyState!==1&&op!==8)return;const n=payload.length;let head;
  if(n<126){head=Buffer.alloc(2);head[1]=n}else if(n<65536){head=Buffer.alloc(4);head[1]=126;head.writeUInt16BE(n,2)}else{head=Buffer.alloc(10);head[1]=127;head.writeBigUInt64BE(BigInt(n),2)}
  head[0]=128|op;try{this.socket.write(Buffer.concat([head,payload]))}catch(e){}}
 send(str){if(this.readyState!==1)return;if(this.socket.writableLength>8e6)return;this._write(1,Buffer.from(str,'utf8'))}
 ping(){this._write(9,Buffer.alloc(0))}
 close(){if(this.readyState!==1)return;try{this._write(8,Buffer.alloc(0));this.socket.end()}catch(e){}this._closed()}
 terminate(){try{this.socket.destroy()}catch(e){}this._closed()}
 _closed(){if(this.readyState===3)return;this.readyState=3;this._emit('close')}
}
function attach(server,path,onConn){
 server.on('upgrade',(req,socket)=>{
  if(req.url.split('?')[0]!==path||String(req.headers.upgrade||'').toLowerCase()!=='websocket'||!req.headers['sec-websocket-key']){socket.destroy();return}
  const acc=crypto.createHash('sha1').update(req.headers['sec-websocket-key']+GUID).digest('base64');
  socket.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+acc+'\r\n\r\n');
  onConn(new Conn(socket),req)})}
module.exports={attach};
