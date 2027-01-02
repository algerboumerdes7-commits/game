'use strict';
const $=id=>document.getElementById(id);
// true in designer.html (layout editor in the browser), false inside the Android app
const DESIGNER=!!window.DESIGNER;
const h=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};
const store={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v===null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

const BOARDS={
 esp32cam:{
  label:'ESP32-CAM',
  // the free pins when no SD card is used; none of them can read analog values with WiFi on
  // D4 is the on-board flash
  out:['D13','D14','D15','D2','D12','D4'],
  pwm:['P13','P14','P15','P2','P12','P4'],
  in:['NONE'],
  pwmMax:255,adcMax:4095,port:82
 },
 esp32:{
  label:'ESP32',
  out:[5,13,14,16,17,18,19,21,22,23,25,26,27,32,33].map(n=>'D'+n),
  pwm:[5,13,14,16,17,18,19,21,22,23,25,26,27,32,33].map(n=>'P'+n),
  in:['TEMP','HUM',...[32,33,34,35,36,39].map(n=>'A'+n)],
  pwmMax:255,adcMax:4095
 },
 esp8266:{
  label:'ESP8266',
  // D4 is also the built-in LED and the DHT11; D0 has no PWM
  out:['D1','D2','D5','D6','D7','D0','D3','D4','D8'],
  pwm:['P1','P2','P5','P6','P7','P3','P4','P8'],
  in:['TEMP','HUM','A0','RPM','SPEED'],
  pwmMax:1023,adcMax:1023
 }
};
/* the phone's hotspot is the network (Android 6: 192.168.43.1). The first board keeps the layout. */
// addresses saved by earlier versions, when the main board created the network
const moved=a=>a.replace(/192\.168\.4\.(\d+)/,(m,n)=>'192.168.43.'+(n==='1'?10:n==='50'?50:+n+1));
// the camera board serves its video on port 81, so its control socket is on 82
const wsAddress=(host,board)=>/:\d+$/.test(host)?'ws://'+host+'/':'ws://'+host+':'+(BOARDS[board]&&BOARDS[board].port||81)+'/';
const DEFAULT_DEVICES=[{id:'dev1',name:'لوحة 1',ip:'192.168.43.10',board:'esp32'}];
function cleanDevices(list){
 if(!Array.isArray(list)||!list.length)return DEFAULT_DEVICES.map(d=>({...d}));
 const out=[];
 for(const d of list.slice(0,8)){
  if(!d)continue;
  const b=d.board&&BOARDS[d.board]?d.board:'esp32';
  const ip=moved(String(d.ip||'192.168.43.10').replace(/[^0-9a-zA-Z.:-]/g,'').slice(0,40))||'192.168.43.10';
  const name=String(d.name||'لوحة').slice(0,24)||'لوحة';
  let id=String(d.id||('dev_'+(out.length+1))).replace(/[^a-zA-Z0-9_-]/g,'').slice(0,16)||('dev_'+(out.length+1));
  if(out.some(x=>x.id===id))id=id+'_'+(out.length+1);
  out.push({id,name,ip,board:b});
 }
 return out.length?out:DEFAULT_DEVICES.map(d=>({...d}));
}
let devices=cleanDevices(store.get('devices',DEFAULT_DEVICES));
let activeDevId=devices[0].id;
const getDev=id=>devices.find(d=>d.id===id)||devices[0];
const activeDev=()=>getDev(activeDevId);
const boardSpecFor=b=>BOARDS[b]||BOARDS.esp32;
const boardOutFor=b=>boardSpecFor(b).out;
const boardPwmFor=b=>boardSpecFor(b).pwm;
const boardInFor=b=>boardSpecFor(b).in;
/* channels that a widget type can use on a board */
function chList(b,type){
 const s=boardSpecFor(b);
 if(type==='switch'||type==='push'||type==='schedule')return s.out;
 if(type==='slider'||type==='fan')return s.pwm;
 if(type==='servo')return s.out.filter(c=>!(b==='esp32cam'&&c==='D4')&&!(b==='esp8266'&&c==='D0')).map(c=>'S'+c.slice(1));
 if(type==='knob')return b==='esp32cam'?s.pwm:['HSET',...s.pwm];
 if(type==='joystick')return['JOY'];
 if(type==='dpad')return['DIR'];
 if(type==='rgb')return['RGB'];
 if(type==='timer')return s.out;
 if(type==='entry')return['T1','T2','T3','T4'];
 if(type==='msg')return['MSG1','MSG2','MSG3','MSG4'];
 if(['gauge','bar','tank','value','led','alarm','data','chart'].includes(type))return s.in;
 return null;
}
const boardChFor=(b,type,ch)=>{const l=chList(b,type);return !l||l.includes(ch)?ch:l[0]};
const ICONS=['','💡','🌀','🔥','❄️','💧','🚪','🔒','🔔','⚡','🏠','🛏️','🌱','📺','🚗','🌡️','☀️','🌙'];
const STYLES={switch:[['مفتاح منزلق',''],['زر دائري','round'],['مربع اختيار','box']],push:[['مستطيل',''],['دائري','round']],entry:[['رقم',''],['نص','text']],gauge:[['قوس',''],['مؤشر بإبرة','needle'],['رقم فقط','number']]};
const DEFAULT_LEVELS='إيقاف,0\nمنخفض,33\nمتوسط,66\nعالٍ,100',DEFAULT_ROWS='الرطوبة,HUM,%\nالحرارة,TEMP,°C';
const DEFAULT_SERIES='الحرارة,TEMP\nالرطوبة,HUM';
/* every channel a widget reads */
const chansOf=i=>i.type==='multi'?parts(i.opts,DEFAULT_SERIES).slice(0,3).map(p=>p[1]):i.type==='list'?parts(i.opts,DEFAULT_ROWS).map(p=>p[1]):[i.ch];
const parts=(text,fallback)=>String(text||fallback).split('\n').map(l=>l.split(',').map(x=>x.trim())).filter(p=>p[0]).slice(0,6);
const saveDevices=()=>store.set('devices',devices);
// type: [palette name, width, height, default channel, channel list, colour]
const TYPES={
 panel:['إطار قسم',390,320,'',null,'#fbbf24'],
 switch:['مفتاح',360,75,'D23',boardOutFor('esp32'),'#22d3ee'],
 push:['زر ضغط',180,100,'D22',boardOutFor('esp32'),'#22d3ee'],
 slider:['منزلق PWM',300,100,'P21',boardPwmFor('esp32'),'#22d3ee'],
 fan:['مستويات (مروحة...)',180,260,'P5',boardPwmFor('esp32'),'#a855f7'],
 gauge:['عداد دائري',210,260,'TEMP',boardInFor('esp32'),'#fbbf24'],
 knob:['مقبض ضبط',210,260,'HSET',()=>chList('esp32','knob'),'#a855f7'],
 bar:['مقياس عمودي',170,260,'HUM',boardInFor('esp32'),'#fb923c'],
 value:['بطاقة قيمة',285,110,'TEMP',boardInFor('esp32'),'#3b82f6'],
 led:['لمبة مؤشر',150,110,'A34',boardInFor('esp32'),'#4ade80'],
 alarm:['إنذار',285,110,'TEMP',boardInFor('esp32'),'#ff4d5e'],
 data:['سجل البيانات',285,110,'TEMP',boardInFor('esp32'),'#fb923c'],
 chart:['رسم بياني',690,310,'TEMP',boardInFor('esp32'),'#3b82f6'],
 list:['قائمة قراءات',480,160,'',null,'#4ade80'],
 schedule:['جدولة',240,140,'D26',boardOutFor('esp32'),'#a855f7'],
 label:['عنوان',300,50,'',null,'#e8eefc'],
 camera:['كاميرا (بث مباشر)',400,320,'',null,'#ff4d5e'],
 joystick:['عصا تحكم',300,320,'JOY',()=>['JOY'],'#22d3ee'],
 dpad:['أزرار الاتجاه',300,320,'DIR',()=>['DIR'],'#22d3ee'],
 rgb:['ألوان RGB',300,240,'RGB',()=>['RGB'],'#a855f7'],
 servo:['محرك سيرفو',210,260,'S13',()=>chList('esp32','servo'),'#4ade80'],
 tank:['خزان مستوى',170,260,'A34',()=>chList('esp32','tank'),'#3b82f6'],
 entry:['إدخال رقم أو نص',300,130,'T1',()=>chList('esp32','entry'),'#22d3ee'],
 msg:['رسائل اللوحة',360,260,'MSG1',()=>chList('esp32','msg'),'#4ade80'],
 timer:['مؤقت عد تنازلي',240,230,'D23',boardOutFor('esp32'),'#fbbf24'],
 multi:['رسم بياني متعدد',690,330,'',null,'#3b82f6'],
 camset:['إعدادات الكاميرا',340,520,'',null,'#ff4d5e']
};
let nextId=1;
const mk=(type,x,y,extra={})=>{const devId=extra.devId||activeDevId,b=(getDev(devId)||activeDev()).board,t=TYPES[type],ch=boardChFor(b,type,t[3]);return{id:Date.now()+nextId++,devId,type,x,y,w:t[1],h:t[2],ch,color:t[5],name:t[0],min:0,max:type==='slider'?boardSpecFor(b).pwmMax:type==='servo'?180:100,unit:'',limit:25,secs:60,sound:false,on:'18:00',off:'23:00',active:false,...(type==='camera'?{url:'http://192.168.43.50:81/stream'}:{}),...extra}};
const mkPage=(name,items=[])=>({id:'p_'+(Date.now()+nextId++),name:String(name||'صفحة').slice(0,24),items});
function preset(){return[
 mkPage('الرئيسية',[
  mk('panel',810,10,{name:'التحكم في المنزل',h:330}),
  mk('switch',825,55,{name:'غرفة المعيشة',ch:'D23'}),mk('switch',825,145,{name:'غرفة النوم',ch:'D22'}),mk('switch',825,235,{name:'الغرفة 1',ch:'D19'}),
  mk('panel',410,10,{name:'التحكم في الحرارة',h:330}),
  mk('gauge',590,60,{name:'الحرارة',unit:'°C'}),mk('bar',420,60,{name:'الرطوبة',unit:'%'}),
  mk('panel',10,10,{name:'التحكم الخارجي',h:330,color:'#a855f7'}),
  mk('fan',210,60,{name:'المروحة'}),mk('knob',20,60,{name:'الرطوبة المطلوبة',unit:'%',w:180}),
  mk('value',905,355,{name:'الحرارة',unit:'°C'}),mk('alarm',610,355,{name:'إنذار الحرارة',unit:'°C'}),
  mk('data',315,355,{name:'بيانات الحرارة'}),mk('value',10,355,{name:'الرطوبة',ch:'HUM',unit:'%',color:'#a855f7'}),
  mk('chart',500,480,{name:'سجل الحرارة'}),mk('list',10,480,{name:'مراقبة الحديقة'}),
  mk('switch',250,650,{name:'الإنارة الخارجية',ch:'D26',w:240,h:140,color:'#ff4d5e'}),mk('schedule',10,650,{name:'جدولة الإنارة',w:230})
 ]),
 mkPage('الكاميرات',[
  mk('camera',330,30,{name:'كاميرا المدخل',w:540,h:400})
 ])
]}

/* a layout comes from the network or a pasted code, so check every field */
function cleanItems(list){
 if(!Array.isArray(list)||list.length>100)return null;
 const out=[];
 for(const x of list){
  if(!x||!Object.prototype.hasOwnProperty.call(TYPES,x.type))return null;
  const i=mk(x.type,0,0);
  for(const k of ['id','x','y','w','h','min','max','limit','secs','wheel','magnets'])if(typeof x[k]==='number'&&isFinite(x[k]))i[k]=x[k];
  if(typeof x.devId==='string'&&x.devId)i.devId=x.devId.slice(0,16);
  for(const k of ['ch','name','unit','on','off','url','icon','style','opts','cam'])if(typeof x[k]==='string')i[k]=x[k].slice(0,k==='url'?200:k==='opts'?300:60);
  if(/^#[0-9a-fA-F]{6}$/.test(x.color))i.color=x.color;
  if(i.url)i.url=moved(i.url);
  i.active=x.active===true;i.sound=x.sound===true;i.locked=x.locked===true;out.push(i);
 }
 return out;
}
function parseLayout(data){
 if(!data)return null;
 const boards=Array.isArray(data.devices)&&data.devices.length?cleanDevices(data.devices):null;
 const list=boards||devices;
 const items=source=>{
  const its=cleanItems(source);
  if(its)its.forEach(i=>{if(!list.some(d=>d.id===i.devId))i.devId=list[0].id});
  return its;
 };
 const one=its=>its?{devices:boards,pages:[mkPage('الرئيسية',its)]}:null;
 if(Array.isArray(data))return one(items(data));
 if(Array.isArray(data.pages)&&data.pages.length&&data.pages.length<=12){
  const out=[];
  for(const p of data.pages){
   if(!p||!Array.isArray(p.items))return null;
   const its=items(p.items);if(!its)return null;
   out.push({id:typeof p.id==='string'&&p.id?p.id.slice(0,24):'p_'+(Date.now()+nextId++),name:typeof p.name==='string'&&p.name.trim()?p.name.trim().slice(0,24):'صفحة',items:its});
  }
  return{devices:boards,pages:out};
 }
 return Array.isArray(data.items)?one(items(data.items)):null;
}
const packed=()=>({v:3,devices,pages});
const allItems=()=>pages.flatMap(p=>p.items);
const curPage=()=>pages.find(p=>p.id===activePageId)||pages[0];
const toCode=()=>'SH1:'+btoa(unescape(encodeURIComponent(JSON.stringify(packed()))));
function fromCode(code){
 try{const t=code.replace(/\s+/g,'');if(t.slice(0,4)!=='SH1:')return null;return parseLayout(JSON.parse(decodeURIComponent(escape(atob(t.slice(4))))))}catch(e){return null}
}
/* drop every connection, then connect to the current list of boards */
function reconnect(){
 for(const id of Object.keys(sockets)){sockets[id].onclose=null;sockets[id].close();delete sockets[id]}
 for(const id of Object.keys(retries))clearTimeout(retries[id]);
 for(const id of Object.keys(devStatus))delete devStatus[id];
 if(!DESIGNER)connect();
}
function apply(data){
 if(!data||!data.pages||!data.pages.length)return;
 const changed=!!data.devices&&JSON.stringify(data.devices)!==JSON.stringify(devices);
 if(changed){devices=data.devices;if(!devices.some(d=>d.id===activeDevId))activeDevId=devices[0].id;saveDevices()}
 pages=data.pages;if(!pages.some(p=>p.id===activePageId))activePageId=pages[0].id;
 saveLayout();render();
 if(!DESIGNER)devices.forEach(d=>syncOutputs(d.id,false));
 if(changed)reconnect();else subscribe();
}

// an earlier designer kept a separate portrait design; prefer the landscape one
let saved=store.get('layout',null);
if(saved&&saved.o==='p')saved=store.get('layout_l',saved);
const initial=parseLayout(saved);
if(initial&&initial.devices){devices=initial.devices;activeDevId=devices[0].id}
let pages=(initial&&initial.pages)||preset(),activePageId=pages[0].id,editing=DESIGNER,demo=DESIGNER||store.get('demo',true);
let view='l'; // designer preview frame only
const values={},outputs=store.get('outputs',{});
let hist=demo?{}:store.get('history',{}),lastSave=0,updaters=[];
const saveLayout=()=>store.set('layout',packed());

/* touch and mouse fallback for WebViews without pointer events */
function gesture(el,down,move,up){
 let active=false;
 const start=e=>{active=down(e)!==false;return active},go=e=>{if(active)move(e)},end=()=>{if(active){active=false;up()}};
 if(window.PointerEvent){
  el.onpointerdown=e=>{if(start(e)&&el.setPointerCapture)el.setPointerCapture(e.pointerId)};
  el.onpointermove=go;el.onpointerup=end;el.onpointercancel=end;return;
 }
 const point=(e,f)=>{const t=e.changedTouches[0];f({clientX:t.clientX,clientY:t.clientY,target:e.target});if(active)e.preventDefault()};
 el.ontouchstart=e=>point(e,start);el.ontouchmove=e=>point(e,go);el.ontouchend=el.ontouchcancel=e=>{if(active)e.preventDefault();end()};
}
/* one set of style rules per widget colour */
const painted={};
function paint(c){
 const k='c'+c.slice(1);if(painted[k])return k;painted[k]=1;
 const rgb=[1,3,5].map(n=>parseInt(c.substr(n,2),16)).join(','),a=x=>`rgba(${rgb},${x})`;
 document.head.appendChild(h('style',{textContent:
  `.w.${k}{border-color:${a(.45)};background:linear-gradient(160deg,${a(.1)},${a(.03)}),#080d1c;box-shadow:0 0 14px ${a(.18)}}
.w.panel.${k}{background:rgba(10,16,34,.4)}
.${k} .t,.${k} .big,.${k} .rg .on{color:${c}}
.${k} .rg .on{border-color:${c}}
.${k} .push:active,.${k} .led.on,.editing .w.${k}>.grip{background:${c}}
.${k} .led.on{box-shadow:0 0 24px ${c}}`}));
 return k;
}
/* ---------- multi-board connection ---------- */
const sockets={},retries={},devStatus={},devLastSeen={},devFails={};
const keyOf=(devId,ch)=>(devId||activeDevId)+'::'+ch;
function renderDevs(){
 const box=$('devs');if(!box)return;
 box.replaceChildren(...devices.map(d=>{
  const st=demo?'تجريبي':(devStatus[d.id]||'غير متصل');
  const ok=demo||st==='متصل';
  const bLabel=d.board.toUpperCase();
  const pill=h('button',{className:'dev-pill '+(ok?'ok':'bad')+(d.id===activeDevId?' on':''),textContent:`${d.name} · ${bLabel} (${st})`,title:`${d.ip} - ${bLabel}`});
  pill.onclick=()=>{activeDevId=d.id;renderDevs();if(DESIGNER)render()};
  return pill;
 }));
}
function status(text,ok){renderDevs()}
function sendTo(devId,msg){const s=sockets[devId];if(s&&s.readyState===1)s.send(msg)}
function send(msg){sendTo(activeDevId,msg)}
/* Wheel size and magnets of a board's speed sensor. The design sets them; a value typed on the
   phone replaces them until the design's own values change. */
const isSpeed=i=>i.ch==='RPM'||i.ch==='SPEED';
const speedItems=did=>allItems().filter(i=>(i.devId||activeDevId)===did&&isSpeed(i));
function speedCfg(did){
 const first=speedItems(did)[0]||{},wheel=+first.wheel||20,magnets=+first.magnets||1,base=wheel+'/'+magnets,own=store.get('spd_'+did,null);
 return own&&own.base===base?own:{wheel,magnets,base};
}
function sendSpeed(did){
 if(DESIGNER||!speedItems(did).length)return;
 const c=speedCfg(did);sendTo(did,'WHEEL='+c.wheel);sendTo(did,'MAG='+c.magnets);
}
const between=(v,min,max,other)=>{const n=parseFloat(v);return isFinite(n)?Math.max(min,Math.min(max,n)):other};
function speedDialog(did){
 const c=speedCfg(did),wheel=h('input',{type:'number',min:1,max:1000,step:'any',value:c.wheel}),mags=h('input',{type:'number',min:1,max:100,step:1,value:c.magnets}),ok=h('button',{textContent:'حفظ'});
 ok.onclick=()=>{store.set('spd_'+did,{wheel:between(wheel.value,1,1000,c.wheel),magnets:Math.round(between(mags.value,1,100,c.magnets)),base:c.base});sendSpeed(did);$('dlg').close()};
 open_(h('h3',{textContent:'حساس السرعة'}),field('قطر العجلة (سم)',wheel),field('عدد المغناطيسات',mags),ok);
}
function subscribe(){
 if(DESIGNER)return;
 devices.forEach(d=>sendSpeed(d.id));
 allItems().forEach(i=>{const did=i.devId||activeDevId;chansOf(i).forEach(c=>{if(/^(A\d+|RPM|SPEED)$/.test(c))sendTo(did,'R '+c)})});
}
function connectDev(d){
 clearTimeout(retries[d.id]);
 if(sockets[d.id]){sockets[d.id].onclose=null;sockets[d.id].close();delete sockets[d.id]}
 if(demo){devStatus[d.id]='تجريبي';renderDevs();return}
 devStatus[d.id]='جارٍ الاتصال…';renderDevs();
 let sock;
 try{sock=new WebSocket(wsAddress(d.ip,d.board))}catch(e){devStatus[d.id]='عنوان غير صحيح';renderDevs();return}
 sockets[d.id]=sock;
 sock.onopen=()=>{devFails[d.id]=0;devLastSeen[d.id]=Date.now();
  devStatus[d.id]='متصل';renderDevs();
  if(d.id===devices[0].id)sock.send('GET_LAYOUT');
  allItems().filter(i=>(i.devId||activeDevId)===d.id).forEach(i=>chansOf(i).forEach(c=>{if(/^(A\d+|RPM|SPEED)$/.test(c))sendTo(d.id,'R '+c)}));
  sendSpeed(d.id);
  syncOutputs(d.id,true);
 };
 sock.onmessage=e=>{
  const text=String(e.data);
  if(text.slice(0,7)==='LAYOUT='){if(d.id!==devices[0].id)return;let obj=null;try{obj=parseLayout(JSON.parse(text.slice(7)))}catch(err){}if(obj)apply(obj);return}
  const msg=text.match(/^(MSG\d)=([\s\S]*)$/);if(msg){receiveText(msg[1],msg[2],d.id);return}
  const m=text.match(/^(\w+)=(-?[\d.]+)$/);if(m)receive(m[1],+m[2],d.id);
 };
 sock.onclose=()=>{
  devStatus[d.id]='غير متصل';renderDevs();
  for(const k in values){if(k.startsWith(d.id+'::')&&!(k in outputs))delete values[k]}
  refresh();
  devFails[d.id]=(devFails[d.id]||0)+1;
  const delay=Math.min(30000,3000*Math.pow(2,Math.min(4,devFails[d.id]-1)));
  retries[d.id]=setTimeout(()=>connectDev(d),delay);
 };
}
function connect(){devices.forEach(connectDev);renderDevs()}
const online=did=>demo||!!(sockets[did]&&sockets[did].readyState===1);
/* Sends the remembered outputs of a board. A channel whose widget was removed is switched
   off and forgotten, so that no pin stays on without a button to control it. */
function syncOutputs(did,resend){
 const used={};
 allItems().forEach(i=>{if((i.devId||activeDevId)!==did)return;
  if(['switch','push','slider','fan','schedule','timer','servo','knob'].indexOf(i.type)>=0)used[i.ch]=1;if(i.type==='rgb')used.RGB=1});
 for(const k in outputs){
  const at=k.indexOf('::');if(at<1||k.slice(0,at)!==did)continue;
  const ch=k.slice(at+2);
  if(used[ch]){if(resend)sendTo(did,ch+'='+outputs[k]);continue}
  const off=/^([DP]\d+|RGB)$/.test(ch)?0:ch==='HSET'?-1:null;
  if(off===null){delete outputs[k];continue}
  if(online(did)){sendTo(did,ch+'='+off);delete outputs[k]}else outputs[k]=off; // sent on reconnect
 }
 store.set('outputs',outputs);
}
function output(ch,v,devId){
 if(DESIGNER){if(!editing){if(/^D\d+$/.test(ch))delete values[keyOf(devId,ch)];outputs[keyOf(devId,ch)]=v;refresh()}return}
 const did=devId||activeDevId;
 devLastSeen[did]=Date.now();
 const k=keyOf(did,ch);
 if(/^D\d+$/.test(ch))delete values[k]; // the user's choice replaces a timer's state
 // text and motion are one-time commands and are not resent after a reconnect
 if(!/^(JX|JY|DIR|T\d)$/.test(ch)){outputs[k]=v;store.set('outputs',outputs)}sendTo(did,ch+'='+v);refresh();
}
const forget=k=>{if(k in outputs){delete outputs[k];store.set('outputs',outputs)}};
const messages=store.get('messages',{});
function receiveText(ch,text,devId){
 const k=keyOf(devId,ch),list=messages[k]||(messages[k]=[]);
 list.unshift([Date.now(),text.slice(0,200)]);if(list.length>20)list.pop();
 if(!demo)store.set('messages',messages);refresh();
}
function startTimer(i,did,secs){
 const w='W'+i.ch.slice(1);
 if(DESIGNER&&editing)return;
 if(!DESIGNER&&!online(did))return false;
 forget(keyOf(did,'D'+i.ch.slice(1)));
 values[keyOf(did,'D'+i.ch.slice(1))]=secs>0?1:0;
 values[keyOf(did,w)]=secs; // shown at once; the board then reports what is left
 if(!demo)sendTo(did,w+'='+secs);
 refresh();
}
/* without a board (demo and designer) the countdown runs here */
function demoTimers(){
 for(const k in values){const m=k.match(/^(.*)::W(\d+)$/);if(m&&values[k]>0&&!--values[k])values[m[1]+'::D'+m[2]]=0}
}
const muted={};let audio=null;
function beep(){
 const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
 if(!audio)audio=new A();if(audio.state==='suspended'&&audio.resume)audio.resume();
 const o=audio.createOscillator(),g=audio.createGain();o.type='square';o.frequency.value=880;g.gain.value=.25;
 o.connect(g);g.connect(audio.destination);o.start(0);o.stop(audio.currentTime+.4);
}
/* alarms sound whichever page is open; touching the alarm silences it until the value drops */
function soundAlarms(){
 if(DESIGNER&&editing)return;
 let loud=false;
 allItems().forEach(i=>{if(i.type!=='alarm'||!i.sound)return;const v=valFor(i.devId||activeDevId,i.ch);
  if(v===null||v<=i.limit)delete muted[i.id];else if(!muted[i.id])loud=true});
 if(loud)beep();
}
function receive(ch,v,devId){
 const did=devId||activeDevId;
 const k=keyOf(did,ch);
 // the board reports an output only when it changed it itself (a timer ended)
 if(/^D\d+$/.test(ch)){forget(k);values[k]=v;refresh();return}
 if(/^W\d+$/.test(ch)){values[k]=v;refresh();return}
 values[k]=v;
 const a=hist[k]||(hist[k]=[]),now=Date.now();
 if(!a.length||now-a[a.length-1][0]>=(demo?1000:30000)){a.push([now,v]);if(a.length>1440)a.shift()}
 if(!demo&&now-lastSave>30000){lastSave=now;store.set('history',hist)}
 refresh();
}
const valFor=(devId,ch)=>{const k=keyOf(devId,ch);return k in values?values[k]:k in outputs?outputs[k]:null};
const val=ch=>valFor(activeDevId,ch);
const fmt=v=>v===null?'—':Number.isInteger(v)?String(v):v.toFixed(1);
function refresh(){updaters.forEach(f=>f())}

/* ---------- widgets ---------- */
const playing={}; // camera widgets that the user started, by id
const CAM_DEFAULTS={framesize:'vga',quality:'med',led:0,rotate:0,hmirror:0,vflip:0,brightness:0,contrast:0,saturation:0};
const camSettings=i=>Object.assign({},CAM_DEFAULTS,store.get('cam_'+i.id,{}));
/* the camera takes settings on port 80 of the same address as the stream */
const camBase=url=>{const m=String(url).match(/^http:\/\/[^\/:?#]+/i);return m?m[0]:null};
function camSend(i,name,value,done){
 const x=new XMLHttpRequest();x.timeout=4000;
 x.onload=()=>done(x.status===200);x.onerror=x.ontimeout=()=>done(false);
 x.open('GET',camBase(i.url)+'/control?var='+name+'&val='+value);x.send();
}
function camApply(i,done){
 const s=camSettings(i),names=Object.keys(s).filter(n=>n!=='rotate'&&(n!=='led'||s.led>0));
 const next=k=>{if(k===names.length){done(true);return}camSend(i,names[k],s[names[k]],ok=>ok?next(k+1):done(false))};
 next(0);
}
function camDialog(i,refreshView){
 const reopen=()=>{$('dlg').close();camDialog(i,refreshView)};
 open_(h('h3',{textContent:'إعدادات '+i.name}),...camControls(i,refreshView,reopen));
}
/* the camera a settings widget controls: the chosen one, else one on the same page */
const camTarget=i=>{const cams=allItems().filter(c=>c.type==='camera');return cams.filter(c=>c.id===+i.cam)[0]||curPage().items.filter(c=>c.type==='camera')[0]||cams[0]};
const camViews={};
/* the settings of one camera, used by its dialog and by the settings widget */
function camControls(i,refreshView,redraw){
 const s=camSettings(i),note=h('div',{className:'camwarn'});
 const change=(name,value)=>{
  s[name]=value;store.set('cam_'+i.id,s);
  if(name==='rotate')refreshView();else if(!DESIGNER)camSend(i,name,value,ok=>note.textContent=ok?'':'لم تستجب الكاميرا. تأكد من اتصالها ومن رفع كودها الجديد');
 };
 const pick=(label,name,options)=>{const el=h('select',{},...options.map(o=>h('option',{value:o[1],textContent:o[0]})));el.value=s[name];el.onchange=()=>change(name,isNaN(el.value)?el.value:+el.value);return field(label,el)};
 const slide=(label,name,min,max)=>{const el=h('input',{type:'range',min,max,value:s[name]});el.onchange=()=>change(name,+el.value);return field(label,el)};
 const check=(label,name)=>{const el=h('input',{type:'checkbox',checked:!!s[name]});el.onchange=()=>change(name,el.checked?1:0);return field(label,el)};
 const reset=h('button',{textContent:'الإعدادات الافتراضية'});
 reset.onclick=()=>{store.set('cam_'+i.id,Object.assign({},CAM_DEFAULTS));refreshView();if(!DESIGNER){camSend(i,'led',0,()=>{});camApply(i,()=>{})}redraw()};
 return[pick('الدقة','framesize',[['QVGA 320×240','qvga'],['VGA 640×480','vga'],['SVGA 800×600','svga'],['XGA 1024×768','xga']]),
  pick('جودة الصورة','quality',[['منخفضة (أسرع)','low'],['متوسطة','med'],['عالية','high']]),
  slide('الإضاءة (الفلاش)','led',0,255),
  pick('تدوير الصورة','rotate',[['0°',0],['90°',90],['180°',180],['270°',270]]),
  check('عكس أفقي','hmirror'),check('عكس رأسي','vflip'),
  slide('السطوع','brightness',-2,2),slide('التباين','contrast',-2,2),slide('تشبع الألوان','saturation',-2,2),
  note,reset];
}
/* MJPEG stream from an ESP32-CAM. The designer only shows a placeholder. */
/* Full screen: the video alone, outside the scaled layout, which an old phone draws with difficulty. */
let closeFull=null;
function openFull(i,img,restore){
 if(closeFull)return;
 const box=h('div',{id:'camfull'}),st=$('stage'),y=window.pageYOffset;
 const place=()=>{const r=camSettings(i).rotate,side=r===90||r===270,W=innerWidth,H=innerHeight,w=side?H:W,ht=side?W:H,t=`rotate(${r}deg)`;
  Object.assign(img.style,{width:w+'px',height:ht+'px',left:(W-w)/2+'px',top:(H-ht)/2+'px',webkitTransform:t,transform:t})};
 box.append(img);document.body.append(box);st.style.display='none';place();addEventListener('resize',place);
 closeFull=()=>{closeFull=null;removeEventListener('resize',place);restore();box.remove();st.style.display='';fit();refresh();scrollTo(0,y)};
 box.onclick=()=>closeFull();
}
/* Recording: the app becomes the camera's only viewer and sends the pictures back for display. */
let recording=null;
window.recFrame=data=>{if(recording)recording.frame(data)};
window.recEnded=()=>{if(recording)recording.ended()};
function camera(i,b){
 const img=h('img',{alt:''}),note=h('div',{className:'camnote'}),btn=h('button'),view=h('div',{className:'cam'},img,note);
 const set=h('button',{textContent:'⚙'}),shot=h('button',{textContent:'📷'}),rec=h('button',{className:'camrec',textContent:'●',title:'تسجيل فيديو'}),bar=h('div',{className:'cambar'},btn,rec,set,shot);
 const vw=Math.max(60,i.w-26),vh=Math.max(60,i.h-105);
 view.style.height=vh+'px';
 const rotate=()=>{
  const r=camSettings(i).rotate,side=r===90||r===270,w=side?vh:vw,ht=side?vw:vh,t=`rotate(${r}deg)`;
  Object.assign(img.style,{width:w+'px',height:ht+'px',left:(vw-w)/2+'px',top:(vh-ht)/2+'px',webkitTransform:t,transform:t});
 };
 camViews[i.id]=rotate;
 const restore=()=>{view.insertBefore(img,note);rotate()};
 view.onclick=()=>{if(!DESIGNER&&playing[i.id]&&img.style.display!=='none')openFull(i,img,restore)};
 let timer,run=0;
 const stop=()=>{run++;clearTimeout(timer);img.onload=img.onerror=null;img.removeAttribute('src');img.src='';img.style.display='none'};
 const start=()=>{
  stop();if(!camBase(i.url)){note.textContent='العنوان يجب أن يبدأ بـ http://';return}
  const mine=run;note.textContent='جارٍ الاتصال بالكاميرا…';
  camApply(i,ok=>{
   if(mine!==run)return;
   img.onload=()=>{note.textContent=ok?'':'تعذر ضبط الإعدادات (حدّث كود الكاميرا)'};
   img.onerror=()=>{if(closeFull)closeFull();img.style.display='none';note.textContent='تعذر الاتصال. إعادة المحاولة…';timer=setTimeout(start,3000)};
   rotate();img.style.display='';img.src=i.url+(i.url.indexOf('?')<0?'?':'&')+'t='+Date.now();
  });
 };
 const show=()=>{const dObj=getDev(i.devId||activeDevId);const ext=(dObj&&i.url&&!i.url.includes(dObj.ip))?' (بث خارجي)':'';btn.textContent=playing[i.id]?'■ إيقاف':'▶ تشغيل البث';if(!playing[i.id])note.textContent=(DESIGNER?'يظهر البث داخل التطبيق':'البث متوقف')+ext};
 let clock;
 const recIdle=()=>{clearInterval(clock);rec.textContent='●';rec.classList.remove('on')};
 const stopRec=()=>{if(recording&&recording.id===i.id){recording=null;window.Android.stopRecording();recIdle()}};
 const record=()=>{
  if(recording)return;
  stop();if(!window.Android.startRecording(i.url)){if(playing[i.id])start();return}
  playing[i.id]=true;show();img.style.display='';rotate();note.textContent='جارٍ الاتصال بالكاميرا…';
  const began=Date.now(),time=()=>{const s=Math.floor((Date.now()-began)/1000);rec.textContent='■ '+Math.floor(s/60)+':'+('0'+s%60).slice(-2)};
  recording={id:i.id,
   frame:data=>{note.textContent='';img.src='data:image/jpeg;base64,'+data},
   ended:()=>{recording=null;recIdle();if(playing[i.id])start()}};
  rec.classList.add('on');time();clock=setInterval(time,1000);
 };
 rec.onclick=()=>{
  if(DESIGNER||!camBase(i.url)||!window.Android||!window.Android.startRecording)return;
  if(!recording){camApply(i,record);return}
  /* the stream comes back when the app reports that the file is closed */
  if(recording.id===i.id)window.Android.stopRecording();
 };
 btn.onclick=()=>{if(DESIGNER)return;playing[i.id]=!playing[i.id];if(playing[i.id])start();else{stopRec();stop()}show()};
 set.onclick=()=>{if(!DESIGNER&&camBase(i.url))camDialog(i,rotate)};
 shot.onclick=()=>{if(!DESIGNER&&camBase(i.url)&&window.Android)window.Android.savePhoto(camBase(i.url)+'/capture',camSettings(i).rotate)};
 img.style.display='none';rotate();show();if(playing[i.id])start();
 cameraStops.push(()=>{stopRec();stop()});b.append(view,bar);
}
let cameraStops=[];
function arc(i,setter){
 const box=h('div',{className:'body'}),NS='http://www.w3.org/2000/svg';
 const s=document.createElementNS(NS,'svg');s.setAttribute('viewBox','0 0 200 200');
 const path='M 43 157 A 80 80 0 1 1 157 157';
 s.innerHTML=`<path d="${path}" fill="none" stroke="#ffffff18" stroke-width="15" stroke-linecap="round"/><path class="v" d="${path}" fill="none" stroke="${i.color}" stroke-width="15" stroke-linecap="round"/><text x="100" y="110" text-anchor="middle" fill="${i.color}" font-size="40" font-weight="bold"></text><text x="100" y="138" text-anchor="middle" fill="#cbd5f5" font-size="18"></text><text x="40" y="188" text-anchor="middle" fill="#8b98bd" font-size="14">${+i.min}</text><text x="160" y="188" text-anchor="middle" fill="#8b98bd" font-size="14">${+i.max}</text>`;
 box.append(s);const bar=s.querySelector('.v'),txt=s.querySelectorAll('text');txt[1].textContent=i.unit;
 let needle=null;
 if(i.style==='needle'&&!setter){
  needle=document.createElementNS(NS,'line');for(const [a,v] of [['x1',100],['y1',100],['x2',100],['y2',38],['stroke','#fff'],['stroke-width',4],['stroke-linecap','round']])needle.setAttribute(a,v);
  s.appendChild(needle);txt[0].setAttribute('y','152');txt[0].setAttribute('font-size','28');txt[1].setAttribute('y','172');
 }
 const draw=v=>{const f=v===null?0:Math.max(0,Math.min(1,(v-i.min)/(i.max-i.min||1)));bar.style.strokeDasharray=`${f*377} 800`;bar.style.opacity=f?1:0;txt[0].textContent=fmt(v);if(needle)needle.setAttribute('transform',`rotate(${f*270-135} 100 100)`)};
 if(setter){
  let v=null;const at=e=>{const r=s.getBoundingClientRect();let a=Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)*180/Math.PI;a=(a-135+360)%360;if(a>270)a=a>315?0:270;v=Math.round(+i.min+a/270*(i.max-i.min));draw(v)};
  s.style.touchAction='none';
  gesture(s,e=>{if(editing)return false;at(e)},at,()=>{if(v!==null){
   // a PWM knob shows the user's range and sends the board's range
   const did=i.devId||activeDevId,pwm=/^P\d/.test(i.ch);
   output(i.ch,pwm?Math.round((v-i.min)/(i.max-i.min||1)*boardSpecFor(getDev(did).board).pwmMax):v,did);v=null}});
 }
 updaters.push(()=>{const did=i.devId||activeDevId,x=valFor(did,i.ch);
  draw(x!==null&&setter&&/^P\d/.test(i.ch)?Math.round(+i.min+x/boardSpecFor(getDev(did).board).pwmMax*(i.max-i.min)):x)});return box;
}
function drawMulti(cv,i,series,colors,range){
 const W=cv.width=cv.clientWidth,H=cv.height=cv.clientHeight,g=cv.getContext('2d');if(!W||!H)return;
 const now=Date.now(),did=i.devId||activeDevId;
 const lines=series.map(p=>(hist[keyOf(did,p[1])]||hist[p[1]]||[]).filter(q=>q[0]>=now-range));
 const all=[].concat(...lines).map(q=>q[1]),lo=Math.min(+i.min,...all),hi=Math.max(+i.max,...all);
 const X=t=>30+(t-(now-range))/range*(W-40),Y=v=>H-18-(v-lo)/(hi-lo||1)*(H-26);
 g.font='11px sans-serif';g.strokeStyle='#ffffff15';g.fillStyle='#8b98bd';
 for(let k=0;k<=4;k++){const v=lo+(hi-lo)*k/4;g.beginPath();g.moveTo(30,Y(v));g.lineTo(W-10,Y(v));g.stroke();g.fillText(Math.round(v),4,Y(v)+4)}
 for(let k=0;k<=4;k++){const t=now-range+range*k/4;g.fillText(new Date(t).toLocaleTimeString('en-GB').slice(0,5),Math.min(X(t),W-32),H-4)}
 lines.forEach((data,n)=>{if(!data.length)return;g.beginPath();data.forEach((q,k)=>g[k?'lineTo':'moveTo'](X(q[0]),Y(q[1])));g.strokeStyle=colors[n];g.lineWidth=2.5;g.stroke();const last=data[data.length-1];g.beginPath();g.arc(X(last[0]),Y(last[1]),4,0,7);g.fillStyle=colors[n];g.fill()});
}
function drawChart(cv,i,range){
 const W=cv.width=cv.clientWidth,H=cv.height=cv.clientHeight,g=cv.getContext('2d');if(!W||!H)return;
 const now=Date.now(),hk=keyOf(i.devId||activeDevId,i.ch),data=(hist[hk]||hist[i.ch]||[]).filter(p=>p[0]>=now-range);
 const lo=Math.min(+i.min,...data.map(p=>p[1])),hi=Math.max(+i.max,...data.map(p=>p[1]));
 const X=t=>30+(t-(now-range))/range*(W-40),Y=v=>H-18-(v-lo)/(hi-lo||1)*(H-26);
 g.font='11px sans-serif';g.strokeStyle='#ffffff15';g.fillStyle='#8b98bd';
 for(let k=0;k<=4;k++){const v=lo+(hi-lo)*k/4;g.beginPath();g.moveTo(30,Y(v));g.lineTo(W-10,Y(v));g.stroke();g.fillText(Math.round(v),4,Y(v)+4)}
 for(let k=0;k<=4;k++){const t=now-range+range*k/4;g.fillText(new Date(t).toLocaleTimeString('en-GB').slice(0,5),Math.min(X(t),W-32),H-4)}
 if(!data.length)return;
 g.beginPath();data.forEach((p,k)=>g[k?'lineTo':'moveTo'](X(p[0]),Y(p[1])));g.strokeStyle=i.color;g.lineWidth=2.5;g.shadowColor=i.color;g.shadowBlur=8;g.stroke();
 g.lineTo(X(data[data.length-1][0]),H-18);g.lineTo(X(data[0][0]),H-18);g.globalAlpha=.15;g.fillStyle=i.color;g.fill();
}
function showData(i){
 const hk=keyOf(i.devId||activeDevId,i.ch),rows=(hist[hk]||hist[i.ch]||[]).slice(-100).reverse();
 open_(h('h3',{textContent:i.name}),h('table',{},h('tr',{},h('th',{textContent:'الوقت'}),h('th',{textContent:'القيمة'})),...rows.map(p=>h('tr',{},h('td',{textContent:new Date(p[0]).toLocaleString('en-GB')}),h('td',{textContent:fmt(p[1])})))));
}
/* repeats a command every 0.3s until told to stop; stops if the widget leaves the screen */
function beater(el,stop){
 let timer=0;
 return say=>{clearInterval(timer);if(say)timer=setInterval(()=>{if(document.contains(el))say();else{clearInterval(timer);stop()}},300)};
}
function body(i){
 const did=i.devId||activeDevId,vOf=c=>valFor(did,c),b=h('div',{className:'body'}),on=()=>vOf(i.ch)>0;
 switch(i.type){
  case 'camera':camera(i,b);break;
  case 'switch':{const t=h('button',{className:'tg'+(i.style?' '+i.style:'')},h('i'),h('span'));t.onclick=()=>output(i.ch,on()?0:1,did);
   updaters.push(()=>{t.classList.toggle('on',on());t.lastChild.textContent=on()?'ON':'OFF'});b.append(t);break}
  case 'push':{const t=h('button',{className:'push',textContent:'اضغط'}),ph=Math.max(36,i.h-55);t.style.height=ph+'px';if(i.style==='round'){t.style.width=ph+'px';t.style.borderRadius='50%'}gesture(t,()=>{output(i.ch,1,did)},()=>{},()=>{const ok=keyOf(did,i.ch);if(outputs[ok])output(i.ch,0,did)});b.append(t);break}
  case 'slider':{const r=h('input',{type:'range',min:i.min,max:i.max}),n=h('span');r.oninput=()=>n.textContent=r.value;r.onchange=()=>output(i.ch,+r.value,did);updaters.push(()=>{if(document.activeElement!==r)r.value=vOf(i.ch)===null?i.min:vOf(i.ch);n.textContent=r.value});b.append(r,n);break}
  case 'fan':{const dObj=getDev(did)||activeDev(),pwmMax=boardSpecFor(dObj.board).pwmMax;for(const [n,p] of parts(i.opts,DEFAULT_LEVELS)){const v=Math.round(Math.max(0,Math.min(100,+p||0))/100*pwmMax),t=h('button',{className:'lv'},h('span',{textContent:n}),h('span',{textContent:+p||0}));t.onclick=()=>output(i.ch,v,did);updaters.push(()=>t.classList.toggle('on',vOf(i.ch)===v));b.append(t)}break}
  case 'gauge':if(i.style==='number'){const n=h('div',{className:'big huge'});updaters.push(()=>n.textContent=fmt(vOf(i.ch))+' '+i.unit);b.append(n);break}return arc(i,false);
  case 'servo':return arc(i,true);
  case 'tank':{const th=Math.max(40,i.h-100),tank=h('div',{className:'vessel'}),water=h('i'),n=h('div',{className:'big'});tank.style.height=th+'px';water.style.background=i.color;tank.append(water);
   updaters.push(()=>{const v=vOf(i.ch),f=v===null?0:Math.max(0,Math.min(1,(v-i.min)/(i.max-i.min||1)));water.style.height=f*(th-6)+'px';n.textContent=v===null?'—':Math.round(f*100)+'%'});b.append(tank,n);break}
  case 'joystick':{const size=Math.max(80,Math.min(i.w-30,i.h-60)),pad=h('div',{className:'joy'}),stick=h('i');pad.style.width=pad.style.height=size+'px';pad.append(stick);
   let last=0,sent='',later=0;
   const hold=beater(pad,()=>{output('JX',0,did);output('JY',0,did)});
   const move=(x,y,force)=>{stick.style.left=50+x*32+'%';stick.style.top=50+y*32+'%';
    clearTimeout(later);const msg=Math.round(x*100)+','+Math.round(-y*100),now=Date.now();if(msg===sent)return;
    // at most ten messages a second, but the final position is always delivered
    if(!force&&now-last<100){later=setTimeout(()=>move(x,y,true),100-(now-last));return}sent=msg;last=now;
    const jx=Math.round(x*100),jy=Math.round(-y*100),say=()=>{output('JX',jx,did);output('JY',jy,did)};
    say();hold(jx||jy?say:null)};
   const at=e=>{const r=pad.getBoundingClientRect();let x=(e.clientX-r.left)/r.width*2-1,y=(e.clientY-r.top)/r.height*2-1;const d=Math.sqrt(x*x+y*y);if(d>1){x/=d;y/=d}move(x,y)};
   gesture(pad,e=>{if(editing)return false;at(e)},at,()=>move(0,0,true));b.append(pad);break}
  case 'dpad':{const size=Math.max(90,Math.min(i.w-30,i.h-60)),pad=h('div',{className:'arrows'});pad.style.width=pad.style.height=size+'px';
   const hold=beater(pad,()=>output('DIR',0,did));
   for(const [label,code,cls] of [['▲',1,'u'],['◀',3,'l'],['▶',4,'r'],['▼',2,'d']]){const t=h('button',{className:cls,textContent:label}),say=()=>output('DIR',code,did);gesture(t,()=>{if(editing)return false;say();hold(say)},()=>{},()=>{hold(null);output('DIR',0,did)});pad.append(t)}
   b.append(pad);break}
  case 'rgb':{const box=h('div',{className:'swatches'}),level=h('input',{type:'range',min:5,max:100,value:store.get('rgbl_'+i.id,100)});
   const push=()=>{const c=store.get('rgb_'+i.id,0),f=level.value/100;output('RGB',(Math.round((c>>16&255)*f)<<16)+(Math.round((c>>8&255)*f)<<8)+Math.round((c&255)*f),did)};
   for(const c of [0xff0000,0xff8000,0xffff00,0x00ff00,0x00ffff,0x0000ff,0x8000ff,0xff00ff,0xffffff,0]){const t=h('button',{textContent:c?'':'✕',ariaLabel:c?'لون':'إطفاء'});t.style.background='#'+('00000'+c.toString(16)).slice(-6);t.onclick=()=>{store.set('rgb_'+i.id,c);push()};box.append(t)}
   level.onchange=()=>{store.set('rgbl_'+i.id,+level.value);push()};b.append(box,level);break}
  case 'knob':return arc(i,true);
  case 'bar':{const n=h('div',{className:'big'}),t=h('div'),f=h('div');const th=Math.max(20,i.h-100);t.style.cssText=`position:relative;width:16px;height:${th}px;border-radius:9px;background:rgba(255,255,255,.12)`;f.style.cssText=`position:absolute;bottom:0;left:0;width:100%;border-radius:9px;background:${i.color};box-shadow:0 0 12px ${i.color}`;t.append(f);updaters.push(()=>{const v=vOf(i.ch);f.style.height=Math.max(0,Math.min(1,(v-i.min)/(i.max-i.min||1)))*th+'px';n.textContent=fmt(v)+i.unit});b.append(t,n);break}
  case 'value':{const n=h('div',{className:'big'});updaters.push(()=>n.textContent=fmt(vOf(i.ch))+' '+i.unit);b.append(n);break}
  case 'entry':{const text=i.style==='text',r=h('input',{type:text?'text':'number',maxLength:100,value:store.get('in_'+i.id,''),placeholder:text?'اكتب نصاً':'اكتب رقماً'}),ok=h('button',{textContent:'إرسال'});
   const go=()=>{const v=r.value.trim();if(!v||(DESIGNER&&editing))return;store.set('in_'+i.id,v);const sent=DESIGNER||online(did);if(sent)output(i.ch,v,did);r.blur();ok.textContent=sent?'✓':'غير متصل';setTimeout(()=>ok.textContent='إرسال',1500)};
   ok.onclick=go;r.onkeydown=e=>{if(e.keyCode===13)go()};b.append(h('div',{className:'entrybox'},r,ok));break}
  case 'msg':{const list=h('div',{className:'msglist'});list.style.height=Math.max(40,i.h-55)+'px';let shown=null;
   updaters.push(()=>{const m=messages[keyOf(did,i.ch)]||[],mark=m.length?m.length+' '+m[0][0]+m[0][1]:'';if(mark===shown)return;shown=mark;
    list.replaceChildren(...(m.length?m.map(x=>h('div',{},h('small',{textContent:new Date(x[0]).toLocaleTimeString('en-GB')}),h('span',{dir:'auto',textContent:x[1]}))):[h('div',{textContent:'لا توجد رسائل بعد'})]))});b.append(list);break}
  case 'timer':{const saved=store.get('tm_'+i.id,i.secs),n=h('div',{className:'big'}),min=h('input',{type:'number',min:0,max:1440,value:Math.floor(saved/60)}),sec=h('input',{type:'number',min:0,max:59,value:saved%60}),t=h('button');
   const left=()=>vOf('W'+i.ch.slice(1))||0,two=x=>('0'+x).slice(-2);
   const run=s=>{if(startTimer(i,did,s)===false){t.textContent='غير متصل';setTimeout(refresh,1500)}};
   t.onclick=()=>{if(left()>0){run(0);return}const s=Math.max(0,Math.min(86400,Math.round((+min.value||0)*60+(+sec.value||0))));if(!s)return;store.set('tm_'+i.id,s);run(s)};
   updaters.push(()=>{const s=left();n.textContent=two(Math.floor(s/60))+':'+two(s%60);t.textContent=s>0?'إيقاف':'ابدأ'});
   b.append(n,h('div',{className:'timebox'},min,h('span',{textContent:'د'}),sec,h('span',{textContent:'ث'})),t);break}
  case 'multi':{let range=36e5;const series=parts(i.opts,DEFAULT_SERIES).slice(0,3),colors=[i.color,'#4ade80','#fbbf24'],cv=h('canvas'),bar=h('div',{className:'rg'}),legend=h('div',{className:'legend'});
   const values_=series.map((p,n)=>{const v=h('b'),e=h('span',{},h('i'),h('span',{textContent:p[0]}),v);e.firstChild.style.background=colors[n];legend.append(e);return v});
   [['5m',3e5],['15m',9e5],['1h',36e5],['6h',216e5],['24h',864e5]].forEach(([name,r])=>{const t=h('button',{textContent:name,className:r===range?'on':''});t.onclick=()=>{range=r;[...bar.children].forEach(c=>c.classList.toggle('on',c===t));refresh()};bar.append(t)});
   cv.style.height=Math.max(60,i.h-120)+'px';updaters.push(()=>{values_.forEach((v,n)=>v.textContent=fmt(vOf(series[n][1])));drawMulti(cv,i,series,colors,range)});b.append(legend,cv,bar);break}
  case 'camset':{const cam=camTarget(i),box=h('div',{className:'camsettings'});box.style.height=Math.max(60,i.h-55)+'px';
   const draw=()=>box.replaceChildren(...(cam?[h('div',{className:'camname',textContent:cam.name}),...camControls(cam,()=>{if(camViews[cam.id])camViews[cam.id]()},draw)]:[h('div',{textContent:'أضف عنصر كاميرا أولاً'})]));
   draw();b.append(box);break}
  case 'led':{const l=h('div',{className:'led'});updaters.push(()=>l.classList.toggle('on',on()));b.append(l);break}
  case 'alarm':{const n=h('div',{className:'big',textContent:`> ${i.limit} ${i.unit}`});updaters.push(()=>{const r=vOf(i.ch)!==null&&vOf(i.ch)>i.limit;if(b.parentElement)b.parentElement.classList.toggle('ringing',r);if(r&&!b.dataset.r)if(navigator.vibrate)navigator.vibrate(400);b.dataset.r=r?'1':''});n.onclick=()=>{muted[i.id]=true};b.append(n);break}
  case 'data':{const t=h('button',{textContent:'عرض السجل ‹'});t.onclick=()=>showData(i);b.append(t);break}
  case 'chart':{let range=36e5;const cv=h('canvas'),bar=h('div',{className:'rg'});
   [['5m',3e5],['15m',9e5],['1h',36e5],['6h',216e5],['24h',864e5]].forEach(([n,r])=>{const t=h('button',{textContent:n,className:r===range?'on':''});t.onclick=()=>{range=r;[...bar.children].forEach(c=>c.classList.toggle('on',c===t));refresh()};bar.append(t)});
   cv.style.height=Math.max(60,i.h-90)+'px';updaters.push(()=>drawChart(cv,i,range));b.append(cv,bar);break}
  case 'list':for(const [n,c,u] of parts(i.opts,DEFAULT_ROWS)){const v=h('b');updaters.push(()=>v.textContent=fmt(vOf(c))+' '+(u||''));b.append(h('div',{className:'row'},h('span',{textContent:n}),v))}break;
  case 'schedule':{const t=h('button');const show=()=>t.textContent=i.active?`${i.on} ← ${i.off}`:'غير مفعّلة';t.onclick=()=>{if(DESIGNER&&editing)props(i)};show();b.append(t);break}
 }
 return b;
}

/* Widgets made of fixed-size parts grow and shrink as a whole: [width, height] at which they
   are shown at their natural size. The others already size their drawing from the widget. */
const NATURAL={led:[150,110],value:[190,110],slider:[240,100],label:[250,50],alarm:[190,110],data:[190,110],
 schedule:[200,140],entry:[300,130],timer:[240,230],rgb:[300,240],fan:[180,260],list:[300,160]};
const isRow=i=>i.w>=i.h*2.4;
function natural(i){
 if(i.type==='switch')return isRow(i)?[200,75]:[130,90];
 if(i.type==='gauge'&&i.style==='number')return[210,130];
 return NATURAL[i.type]||null;
}
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));

/* ---------- pages / tabs ---------- */
function editPage(p){
 const name=h('input',{value:p.name});
 const ok=h('button',{textContent:'حفظ'}),del=h('button',{textContent:'حذف الصفحة'});
 ok.onclick=()=>{const v=name.value.trim();if(v)p.name=v.slice(0,24);saveLayout();$('dlg').close();renderTabs()};
 del.disabled=pages.length<=1;
 del.onclick=()=>{
  if(pages.length<=1)return;
  pages=pages.filter(x=>x.id!==p.id);
  if(activePageId===p.id)activePageId=pages[0].id;
  saveLayout();$('dlg').close();render();
 };
 open_(h('h3',{textContent:'إعدادات الصفحة'}),field('اسم الصفحة',name),ok,del);
}
function addPage(){
 if(pages.length>=12)return;
 const p=mkPage('صفحة '+(pages.length+1));
 pages.push(p);activePageId=p.id;saveLayout();render();
}
function renderTabs(){
 const tb=$('tabs');tb.replaceChildren();tb.hidden=!DESIGNER&&pages.length<2;
 for(const p of pages){
  const b=h('button',{className:'tab'+(p.id===activePageId?' on':''),textContent:p.name});
  b.onclick=()=>{if(p.id===activePageId)return;activePageId=p.id;if(DESIGNER)$('screen').scrollTop=0;else window.scrollTo(0,0);render()};
  if(DESIGNER){
   const ed=h('span',{className:'tedit',title:'تعديل الصفحة',textContent:'✎'});
   ed.onclick=ev=>{ev.stopPropagation();editPage(p)};
   b.append(ed);
   b.oncontextmenu=ev=>{ev.preventDefault();editPage(p)};
  }
  tb.append(b);
 }
 if(DESIGNER&&pages.length<12){
  const add=h('button',{className:'tab add',title:'إضافة صفحة',textContent:'＋'});
  add.onclick=addPage;tb.append(add);
 }
}

/* ---------- layout and editor ---------- */
let zoom=null; // designer zoom; null means "fit the window"
// header height in screen units, and how much the 1200-wide design shrinks in the preview
const BAR=122,previewScale=()=>view==='p'?675/1200:1;
function fit(){
 const items=curPage().items;
 const st=$('stage'),p=view==='p',W=p?675:1200,H=p?1200:675,s=DESIGNER?previewScale():Math.min(innerWidth/1200,1.6);
 const hgt=Math.max(DESIGNER?(H-BAR)/s:800,...items.map(i=>i.y+i.h+20));
 st.style.height=hgt+'px';st.style.transform=`scale(${s})`;st.style.marginBottom=(hgt*(s-1))+'px';
 if(!DESIGNER)return;
 const pw=W+(p?44:130),ph=H+(p?130:44),work=$('work'),phone=$('phone');
 $('screen').style.width=W+'px';$('screen').style.height=H+'px';
 phone.className=p?'portrait':'landscape';phone.style.width=pw+'px';phone.style.height=ph+'px';
 const z=zoom||Math.max(.2,Math.min((work.clientWidth-32)/pw,(work.clientHeight-32)/ph));
 phone.style.transform=`scale(${z})`;$('zoombox').style.width=pw*z+'px';$('zoombox').style.height=ph*z+'px';
 $('zval').textContent=Math.round(z*100)+'%';$('land').className=p?'':'on';$('port').className=p?'on':'';
}
function setZoom(z){zoom=z===null?null:Math.max(.2,Math.min(2.5,z));fit();refresh()}
const zoomNow=()=>$('phone').getBoundingClientRect().width/$('phone').offsetWidth;
/* put a new widget in the middle of what is visible now, whatever was scrolled or zoomed */
function addItem(type){
 const page=curPage();
 const item=mk(type,0,0),stage=$('stage').getBoundingClientRect(),screen=$('screen').getBoundingClientRect(),work=$('work').getBoundingClientRect();
 const k=stage.width/1200,bar=$('tabs').getBoundingClientRect().bottom;
 const left=Math.max(screen.left,work.left,0),right=Math.min(screen.right,work.right,innerWidth);
 const top=Math.max(bar,work.top,0),bottom=Math.min(screen.bottom,work.bottom,innerHeight);
  item.x=Math.max(0,Math.min(1200-item.w,snapGrid(((left+right)/2-stage.left)/k-item.w/2)));
 item.y=Math.max(0,snapGrid(((top+bottom)/2-stage.top)/k-item.h/2));
 Object.assign(item,freeSpot(item,page.items));
 page.items.push(item);saveLayout();subscribe();render();
 const el=$('stage').lastChild;el.classList.add('fresh');setTimeout(()=>el.classList.remove('fresh'),3000);
}
function setView(v){view=v;zoom=null;$('screen').scrollTop=0;fit();refresh()}
/* physical pins a widget drives or reads, with the kind of use */
function pinsOf(i,board){
 const cam=board==='esp32cam',esp32=board!=='esp8266',use=(kind,list)=>list.map(p=>[esp32?'GPIO'+p:p,kind]);
 const label=c=>esp32?c.slice(1):'D'+c.slice(1),one=(c,kind)=>/^[DPS]\d+$/.test(c)?use(kind,[label(c)]):[];
 const reads=c=>/^A\d+$/.test(c)?use('input',[esp32?c.slice(1):c]):!esp32&&(c==='TEMP'||c==='HUM')?use('dht',['D4']):!esp32&&(c==='RPM'||c==='SPEED')?use('speed',['D7']):[];
 if(i.type==='joystick'||i.type==='dpad')return use('motor',cam?[13,15,14,2]:esp32?[16,17,18,19]:['D1','D2','D5','D6']);
 if(i.type==='rgb')return use('rgb',cam?[14,15,13]:esp32?[25,32,33]:['D7','D6','D8']);
 if(i.ch==='HSET'&&i.type==='knob')return use('humid',[esp32?27:'D0']);
 if(i.type==='servo')return one(i.ch,'servo');
 if(['switch','push','slider','fan','schedule','timer','knob'].indexOf(i.type)>=0)return one(i.ch,'out');
 if(['gauge','bar','tank','value','led','alarm','data','chart','list','multi'].indexOf(i.type)>=0)return[].concat(...chansOf(i).map(reads));
 return[];
}
function pinConflicts(){
 const seen={},found=[];
 allItems().forEach(i=>{const d=getDev(i.devId||activeDevId);pinsOf(i,d.board).forEach(p=>{
  const key=d.id+' '+p[0],list=seen[key]||(seen[key]={pin:p[0],dev:d.name,uses:[]});list.uses.push({kind:p[1],name:i.name})})});
 for(const key in seen){const s=seen[key];if(s.uses.some(u=>u.kind!==s.uses[0].kind))
  found.push(`${s.dev} · ${s.pin}: ${s.uses.map(u=>'«'+u.name+'»').filter((n,k,a)=>a.indexOf(n)===k).join(' و ')}${s.uses.some(u=>u.kind==='dht')?' (حساس DHT11)':''}`)}
 /* pins of the ESP8266 that can stop it from starting */
 for(const key in seen){const s=seen[key],risk={D3:'منخفضاً',D4:'منخفضاً',D8:'عالياً'}[s.pin];
  if(risk&&s.uses.some(u=>u.kind!=='dht'))found.push(`${s.dev} · ${s.pin}: يجب ألا يكون ${risk} عند الإقلاع`)}
 return found;
}
let dismissed='';
function showConflicts(){
 if(!DESIGNER)return;
 let bar=$('conflicts');
 if(!bar){bar=h('div',{id:'conflicts',title:'اضغط للإخفاء'});bar.onclick=()=>{dismissed=bar.textContent;bar.hidden=true};document.body.append(bar)}
 const list=pinConflicts();
 bar.textContent=list.length?'⚠ تعارض منافذ — '+list.slice(0,4).join(' | ')+(list.length>4?' …':''):'';
 bar.hidden=!list.length||bar.textContent===dismissed;
}
function render(){
 renderTabs();
 const page=curPage(),items=page.items;
 if(closeFull)closeFull();
 cameraStops.forEach(f=>f());cameraStops=[];updaters=[];const st=$('stage');st.className=editing?'editing':'';
 st.replaceChildren(...[...items].sort((a,b)=>(b.type==='panel')-(a.type==='panel')).map(i=>{
  const e=h('div',{className:`w ${i.type} ${paint(i.color)}${i.locked?' locked':''}`});const place=()=>Object.assign(e.style,{left:i.x+'px',top:i.y+'px',width:i.w+'px',height:i.h+'px'});place();
  const dObj=getDev(i.devId||activeDevId),title=h('div',{className:'t',textContent:(i.icon?i.icon+' ':'')+i.name});
  const tags=DESIGNER&&devices.length>1&&!['panel','label'].includes(i.type)?[h('span',{className:'devtag',textContent:dObj.name})]:[];
  const size=natural(i),plain=['panel','label'].includes(i.type);
  if(size){
   /* lay the content out at its natural scale, then enlarge it to fill the widget */
   const k=clamp(Math.min(i.w/size[0],i.h/size[1]),.6,6),row=i.type==='switch'&&isRow(i),inner=h('div',{className:'inner'+(row?' row-sw':'')});
   inner.style.width=(i.w-2)/k+'px';inner.style.height=(i.h-2)/k+'px';inner.style.transform=`scale(${k})`;
   let content=null;
   if(!plain){content=body(i);if(row)content.style.flex='0'}
   inner.append(title,...(content?[content]:[]));e.classList.add('scaled');e.append(inner,...tags);
  }else{
   // the round instruments leave the title free to grow with them
   if(['gauge','knob','servo'].includes(i.type))title.style.fontSize=15*clamp(Math.min(i.w/210,i.h/260),1,3)+'px';
   e.append(title,...tags,...(plain?[]:[body(i)]));
  }
  if(!DESIGNER&&isSpeed(i)){const set=h('button',{className:'spdset',textContent:'⚙'});set.onclick=()=>speedDialog(i.devId||activeDevId);e.append(set)}
  if(editing){const grip=h('div',{className:'grip'});e.append(grip);drag(e,grip,i,place)}
  return e}));
 paintGrid();fit();refresh();showConflicts();
}
/* designer grid: visible lines, snapping, and alignment guides */
const grid=DESIGNER?Object.assign({show:true,size:20},store.get('grid',{})):{show:false,size:20};
const snapGrid=v=>{const g=grid.show?grid.size:10;return Math.round(v/g)*g};
function paintGrid(){
 if(!DESIGNER)return;
 const st=$('stage'),g=grid.size,line='rgba(120,150,220,.22) 0,rgba(120,150,220,.22) 2px,transparent 2px,transparent '+g+'px';
 st.style.backgroundImage=grid.show&&editing?`repeating-linear-gradient(to right,${line}),repeating-linear-gradient(to bottom,${line})`:'none';
 $('gridBtn').className=grid.show?'on':'';$('gridSize').value=grid.size;
}
/* the closest line of another widget to one of our points, within 8 units */
function nearest(points,lines){
 let best=null;
 for(const p of points)for(const l of lines){const d=l-p;if(Math.abs(d)<=8&&(!best||Math.abs(d)<Math.abs(best.d)))best={d,l}}
 return best;
}
const clearGuides=()=>[...document.querySelectorAll('.guide')].forEach(g=>g.parentNode.removeChild(g));
function guide(vertical,at){
 const g=h('div',{className:'guide '+(vertical?'v':'u')});g.style[vertical?'left':'top']=(at-1)+'px';$('stage').appendChild(g);
}
/* widgets must not overlap. Section frames hold widgets, so they only collide with each other. */
function fits(i,r,list){
 return list.every(o=>o===i||(o.type==='panel')!==(i.type==='panel')||r.x>=o.x+o.w||r.x+r.w<=o.x||r.y>=o.y+o.h||r.y+r.h<=o.y);
}
const rectOf=i=>({x:i.x,y:i.y,w:i.w,h:i.h});
/* the free place closest to where the widget is wanted */
function freeSpot(i,list){
 if(fits(i,i,list))return rectOf(i);
 const bottom=Math.max(0,...list.map(o=>o.y+o.h));
 let best=null,far=Infinity;
 for(let y=0;y<=bottom+10;y+=10)for(let x=0;x<=1200-i.w;x+=10){
  const d=(x-i.x)*(x-i.x)+(y-i.y)*(y-i.y);
  if(d<far&&fits(i,{x,y,w:i.w,h:i.h},list)){far=d;best={x,y,w:i.w,h:i.h}}
 }
 return best||{x:i.x,y:bottom+10,w:i.w,h:i.h};
}
function drag(e,grip,i,place){
 let s=null;
 gesture(e,ev=>{if(ev.preventDefault)ev.preventDefault();s={px:ev.clientX,py:ev.clientY,x:i.x,y:i.y,w:i.w,h:i.h,size:ev.target===grip,moved:false,last:rectOf(i)}},
  ev=>{const k=$('stage').getBoundingClientRect().width/1200,dx=(ev.clientX-s.px)/k,dy=(ev.clientY-s.py)/k;
   if(Math.abs(dx)+Math.abs(dy)>6)s.moved=true;if(!s.moved||i.locked)return;
   const others=curPage().items.filter(o=>o!==i),xs=[],ys=[];
   others.forEach(o=>{xs.push(o.x,o.x+o.w/2,o.x+o.w);ys.push(o.y,o.y+o.h/2,o.y+o.h)});
   clearGuides();
   if(s.size){ // the grip is at the bottom left; the right edge stays put
    const right=s.x+s.w;let left=snapGrid(s.x+dx),bottom=snapGrid(s.y+s.h+dy);
    const ax=nearest([s.x+dx],xs),ay=nearest([s.y+s.h+dy],ys);
    if(ax)left=ax.l;if(ay)bottom=ay.l;
    i.x=Math.max(0,Math.min(right-100,left));i.w=right-i.x;i.h=Math.max(50,bottom-s.y);
    if(ax&&i.x===ax.l)guide(true,ax.l);if(ay&&i.y+i.h===ay.l)guide(false,ay.l);
   }else{
    const x=s.x+dx,y=s.y+dy,ax=nearest([x,x+i.w/2,x+i.w],xs),ay=nearest([y,y+i.h/2,y+i.h],ys);
    const nx=ax?x+ax.d:snapGrid(x),ny=ay?y+ay.d:snapGrid(y);
    i.x=Math.max(0,Math.min(1200-i.w,nx));i.y=Math.max(0,ny);
    if(ax&&i.x===nx)guide(true,ax.l);if(ay&&i.y===ny)guide(false,ay.l);
   }
   const list=curPage().items,want=rectOf(i),was=s.last;
   // a widget that already overlaps (older design) may move freely until it is clear
   if(!fits(i,want,list)&&fits(i,was,list)){
    const onlyX=s.size?{x:want.x,y:was.y,w:want.w,h:was.h}:{x:want.x,y:was.y,w:was.w,h:was.h};
    const onlyY=s.size?{x:was.x,y:want.y,w:was.w,h:want.h}:{x:was.x,y:want.y,w:was.w,h:was.h};
    Object.assign(i,fits(i,onlyX,list)?onlyX:fits(i,onlyY,list)?onlyY:was);clearGuides();
   }
   s.last=rectOf(i);
   place()},
  ()=>{clearGuides();if(s.moved){saveLayout();render()}else setTimeout(()=>props(i),50)});
}
function open_(...nodes){const d=$('dlg'),c=h('button',{textContent:'إغلاق'});c.onclick=()=>d.close();d.replaceChildren(...nodes,c);if(!d.open)d.showModal()}
function field(label,el){return h('label',{},h('span',{textContent:label}),el)}
/* the two sensor fields, shown while the widget's channel is RPM or SPEED */
function speedRows(i,chSel,devSel){
 const now=speedCfg(i.devId||activeDevId),wheel=h('input',{type:'number',min:1,max:1000,step:'any',value:+i.wheel||now.wheel}),mags=h('input',{type:'number',min:1,max:100,step:1,value:+i.magnets||now.magnets});
 const box=h('div',{},field('قطر العجلة (سم)',wheel),field('عدد المغناطيسات',mags));
 const show=()=>{box.hidden=!isSpeed({ch:chSel.value})};
 chSel.addEventListener('change',show);devSel.addEventListener('change',show);show();
 return{box,save(){
  if(!isSpeed(i))return;
  const w=between(wheel.value,1,1000,20),m=Math.round(between(mags.value,1,100,1));
  /* one sensor per board, so its widgets share the values */
  speedItems(i.devId).concat(i).forEach(x=>{x.wheel=w;x.magnets=m});
 }};
}
function props(i){
 const t=TYPES[i.type],f={};const input=(k,label,type='text')=>{f[k]=h('input',{type,value:i[k]});return field(label,f[k])};
 const devSel=h('select',{},...devices.map(d=>h('option',{value:d.id,textContent:`${d.name} (${d.board.toUpperCase()})`})));
 devSel.value=i.devId||activeDevId;
 const chSel=h('select',{});
 const fillCh=()=>{
  if(!t[4])return;
  const dObj=getDev(devSel.value)||activeDev();
  const opts=chList(dObj.board,i.type)||[];
  const list=[...opts];
  chSel.replaceChildren(...list.map(c=>h('option',{value:c,textContent:c})));
  chSel.value=boardChFor(dObj.board,i.type,i.ch);
 };
 fillCh();
 devSel.onchange=()=>{
  fillCh();
  if(i.type==='slider'&&f.max&&Object.values(BOARDS).some(b=>+f.max.value===b.pwmMax))f.max.value=boardSpecFor(getDev(devSel.value).board).pwmMax;
 };
 const rows=[input('name','الاسم'),field('اللوحة',devSel),input('color','اللون','color')];
 if(t[4]){f.ch=chSel;rows.push(field('القناة',f.ch))}
 const speed=t[4]?speedRows(i,chSel,devSel):null;if(speed)rows.push(speed.box);
 if(['gauge','knob','bar','slider','chart','servo','tank','multi'].includes(i.type))rows.push(input('min','أدنى قيمة','number'),input('max','أعلى قيمة','number'));
 if(['gauge','knob','bar','value','alarm'].includes(i.type))rows.push(input('unit','الوحدة'));
 const choose=(k,label,options)=>{f[k]=h('select',{},...options.map(o=>h('option',{textContent:o[0],value:o[1]})));f[k].value=i[k]||'';rows.push(field(label,f[k]))};
 choose('icon','الأيقونة',ICONS.map(c=>[c||'بدون',c]));
 if(STYLES[i.type])choose('style','الشكل',STYLES[i.type]);
 if(i.type==='fan'||i.type==='list'){f.opts=h('textarea',{rows:5,value:i.opts||(i.type==='fan'?DEFAULT_LEVELS:DEFAULT_ROWS)});rows.push(h('div',{textContent:i.type==='fan'?'المستويات، سطر لكل منها: الاسم,النسبة':'القراءات، سطر لكل منها: الاسم,القناة,الوحدة'}),f.opts)}
 if(i.type==='camera')rows.push(input('url','عنوان البث'));
 if(i.type==='camset')choose('cam','الكاميرا',[['تلقائياً','']].concat(allItems().filter(c=>c.type==='camera').map(c=>[c.name,String(c.id)])));
 if(i.type==='multi'){f.opts=h('textarea',{rows:3,value:i.opts||DEFAULT_SERIES});rows.push(h('div',{textContent:'حتى ثلاث قنوات، سطر لكل منها: الاسم,القناة'}),f.opts)}
 if(i.type==='timer')rows.push(input('secs','المدة الافتراضية (ثانية)','number'));
 if(i.type==='alarm'){rows.push(input('limit','حد الإنذار','number'));f.sound=h('input',{type:'checkbox',checked:!!i.sound});rows.push(field('صوت (المس الإنذار لإسكاته)',f.sound))}
 if(i.type==='schedule'){rows.push(input('on','وقت التشغيل','time'),input('off','وقت الإطفاء','time'));f.active=h('input',{type:'checkbox',checked:i.active});rows.push(field('مفعّلة (تعمل والتطبيق مفتوح)',f.active))}
 const geo={};
 const box=(k,label)=>{geo[k]=h('input',{type:'number',step:1,value:Math.round(i[k])});return field(label,geo[k])};
 rows.push(h('div',{className:'geo'},box('w','العرض'),box('h','الارتفاع'),box('x','الموضع من اليسار'),box('y','الموضع من الأعلى')));
 const warn=h('div',{className:'camwarn'});rows.push(warn);
 const lockChk=h('input',{type:'checkbox',checked:!!i.locked});
 rows.push(field('قفل الموضع والحجم',lockChk));
 const ok=h('button',{textContent:'حفظ'}),dup=h('button',{textContent:'تكرار'}),snapBtn=h('button',{textContent:'محاذاة للشبكة'}),del=h('button',{textContent:'حذف العنصر'});
 ok.onclick=()=>{warn.textContent='';if(!lockChk.checked){ // typed size and position, kept inside the 1200-wide design
   const num=(k,min,max)=>{const v=parseFloat(geo[k].value);return Math.max(min,Math.min(max,isFinite(v)?Math.round(v):i[k]))};
   const r={w:num('w',100,1200),h:num('h',50,3000)};r.x=num('x',0,1200-r.w);r.y=num('y',0,10000);
   const changed=['x','y','w','h'].some(k=>r[k]!==Math.round(i[k]));
   if(changed&&!fits(i,r,curPage().items)){warn.textContent='هذه الأبعاد تتداخل مع عنصر آخر. غيّر الموضع أو الحجم';return}
   if(changed)Object.assign(i,r);
  }
  for(const k in f)i[k]=f[k].type==='checkbox'?f[k].checked:f[k].type==='number'?+f[k].value:f[k].value;
  i.devId=devSel.value;i.locked=lockChk.checked;
  if(speed)speed.save();
  saveLayout();$('dlg').close();subscribe();render()};
 dup.onclick=()=>{const p=curPage(),copy=Object.assign({},i,{id:Date.now()+nextId++,x:Math.min(1200-i.w,i.x+20),y:i.y+20,locked:false});Object.assign(copy,freeSpot(copy,p.items));p.items.push(copy);saveLayout();$('dlg').close();render()};
 snapBtn.onclick=()=>{const s=v=>Math.round(v/20)*20,r={x:s(i.x),y:s(i.y),w:Math.max(100,s(i.w)),h:Math.max(50,s(i.h))};if(!fits(i,r,curPage().items)){warn.textContent='المحاذاة هنا تسبب تداخلاً';return}Object.assign(i,r);saveLayout();$('dlg').close();render()};
 del.onclick=()=>{const p=curPage();p.items=p.items.filter(x=>x!==i);saveLayout();$('dlg').close();render()};
 open_(h('h3',{textContent:t[0]}),...rows,h('div',{className:'w-actions'},ok,dup,snapBtn,del));
}
if(DESIGNER)$('add').onclick=()=>open_(h('h3',{textContent:'اختر عنصراً'}),h('div',{className:'pal'},...Object.keys(TYPES).map(k=>{const b=h('button',{textContent:TYPES[k][0]});b.onclick=()=>{$('dlg').close();addItem(k)};return b})));
function codeBox(){
 const box=h('textarea',{rows:5,dir:'ltr',placeholder:'SH1:...'}),note=h('div'),ok=h('button',{textContent:'تطبيق الرمز'});
 ok.onclick=()=>{const obj=fromCode(box.value);if(!obj){note.textContent='الرمز غير صحيح أو ناقص';return}$('dlg').close();apply(obj)};
 return[box,ok,note];
}
/* ---------- app settings ---------- */
function appMenu(){
 const d=h('input',{type:'checkbox',checked:demo}),ok=h('button',{textContent:'حفظ واتصال'});
 const ips=devices.map(x=>h('input',{value:x.ip,dir:'ltr'}));
 ok.onclick=()=>{devices.forEach((x,k)=>x.ip=ips[k].value.trim()||x.ip);devices=cleanDevices(devices);saveDevices();saveLayout();store.set('demo',d.checked);location.reload()};
 open_(h('h3',{textContent:'الإعدادات'}),...devices.map((x,k)=>field('عنوان '+x.name,ips[k])),field('وضع تجريبي (قيم وهمية)',d),ok,h('h3',{textContent:'تصميم برمز نصي'}),...codeBox());
}
/* ---------- designer actions ---------- */
function sendToBoard(){
 const main=devices[0],ip=h('input',{value:main.ip,dir:'ltr'}),note=h('div'),ok=h('button',{textContent:'إرسال'});
 ok.onclick=()=>{
  const host=ip.value.trim()||main.ip;
  main.ip=host;devices=cleanDevices(devices);saveDevices();saveLayout();renderDevs();
  const msg='LAYOUT='+JSON.stringify(packed());
  if(new Blob([msg]).size>14000){note.textContent='التصميم كبير جداً. احذف بعض العناصر أو الصفحات';return}
  note.textContent='جارٍ الإرسال…';ok.disabled=true;
  let sock,timer;
  const done=text=>{clearTimeout(timer);ok.disabled=false;note.textContent=text;if(sock){sock.onerror=sock.onmessage=null;sock.close()}};
  try{sock=new WebSocket(wsAddress(host,main.board))}catch(e){done('عنوان غير صحيح');return}
  timer=setTimeout(()=>done('لم ترد اللوحة. تأكد من أن الحاسوب واللوحة متصلان بنقطة اتصال الهاتف، ومن رفع الكود الجديد'),6000);
  sock.onopen=()=>sock.send(msg);
  sock.onerror=()=>done('تعذر الاتصال باللوحة');
  sock.onmessage=e=>{if(e.data==='SAVED')done('✔ حُفظ التصميم في اللوحة');else if(e.data==='SAVEFAIL')done('لم تستطع اللوحة حفظ التصميم')};
 };
 open_(h('h3',{textContent:'إرسال إلى اللوحة الرئيسية ('+main.name+')'}),field('عنوان IP',ip),ok,note);
}
function showCode(){
 const box=h('textarea',{rows:6,dir:'ltr',readOnly:true,value:toCode()}),note=h('div'),copy=h('button',{textContent:'نسخ الرمز'});
 copy.onclick=()=>{box.select();note.textContent=document.execCommand('copy')?'تم النسخ':'انسخ النص المحدد يدوياً'};
 open_(h('h3',{textContent:'رمز التصميم (الصقه في التطبيق)'}),box,copy,note);
}
function designerMenu(){
 const confirmed=(label,list)=>{const b=h('button',{textContent:label});b.onclick=()=>{if(!b.dataset.sure){b.dataset.sure=1;b.textContent='اضغط ثانية للتأكيد';return}$('dlg').close();apply(list())};return b};
 let usedKB=0;
 try{usedKB=Math.round(JSON.stringify(localStorage).length/1024)}catch(e){}
 const memNote=h('div',{className:'dev-meta',textContent:`مساحة التخزين المحلية: ${usedKB} KB`});
 open_(
  h('h3',{textContent:'خيارات'}),
  confirmed('استرجاع التصميم الأصلي',()=>({pages:preset()})),
  confirmed('لوحة فارغة',()=>({pages:[mkPage('الرئيسية')]})),
  memNote,
  h('h3',{textContent:'فتح تصميم من رمز'}),...codeBox()
 );
}
$('menu').onclick=DESIGNER?designerMenu:appMenu;

function openDevicesDlg(){
 const listBox=h('div');
 const redraw=()=>{
  listBox.replaceChildren(...devices.map((d,idx)=>{
   const nameIn=h('input',{value:d.name,style:'width:110px'});
   const ipIn=h('input',{value:d.ip,dir:'ltr',style:'width:130px'});
   const bSel=h('select',{},h('option',{value:'esp32',textContent:'ESP32'}),h('option',{value:'esp8266',textContent:'ESP8266'}),h('option',{value:'esp32cam',textContent:'ESP32-CAM'}));
   bSel.value=d.board;
   // the camera sketch uses a fixed address
   bSel.onchange=()=>{if(bSel.value==='esp32cam')ipIn.value='192.168.43.50'};
   const saveBtn=h('button',{textContent:'حفظ'});
   saveBtn.onclick=()=>{
    const prevBoard=d.board;
    const prevMax=boardSpecFor(prevBoard).pwmMax;
    d.name=nameIn.value.trim()||('لوحة '+(idx+1));
    d.ip=ipIn.value.trim()||'192.168.43.10';
    d.board=bSel.value;
    const nextMax=boardSpecFor(d.board).pwmMax;
    if(prevMax!==nextMax){
     allItems().forEach(it=>{
      if(it.type==='slider'&&(it.devId||activeDevId)===d.id&&it.max===prevMax)it.max=nextMax;
     });
     saveLayout();
    }
    if(prevBoard!==d.board){ // move the widgets to channels the new board has
     allItems().forEach(it=>{if((it.devId||activeDevId)===d.id&&TYPES[it.type][4])it.ch=boardChFor(d.board,it.type,it.ch)});
     saveLayout();
    }
    devices=cleanDevices(devices);
    saveDevices();redraw();renderDevs();render();
    if(!DESIGNER)connectDev(d);
   };
   const delBtn=h('button',{textContent:'✕',disabled:devices.length<=1});
   delBtn.onclick=()=>{
    if(devices.length<=1)return;
    const removed=devices.splice(idx,1)[0];
    clearTimeout(retries[removed.id]);
    if(sockets[removed.id]){sockets[removed.id].onclose=null;sockets[removed.id].close();delete sockets[removed.id]}
    for(const k of Object.keys(outputs))if(k.startsWith(removed.id+'::'))delete outputs[k];
    for(const k of Object.keys(hist))if(k.startsWith(removed.id+'::'))delete hist[k];
    for(const k of Object.keys(values))if(k.startsWith(removed.id+'::'))delete values[k];
    store.set('outputs',outputs);if(!demo)store.set('history',hist);
    if(activeDevId===removed.id)activeDevId=devices[0].id;
     allItems().forEach(it=>{if(it.devId===removed.id){const t=devices[0];it.devId=t.id;it.ch=boardChFor(t.board,it.type,it.ch)}});
     saveLayout();
    saveDevices();redraw();renderDevs();render();
   };
   const reBtn=h('button',{textContent:'↻',title:'إعادة اتصال'});
   reBtn.onclick=()=>{if(!DESIGNER)connectDev(d)};
   const ls=devLastSeen[d.id]?new Date(devLastSeen[d.id]).toLocaleTimeString('en-GB').slice(0,8):'—';
   const stLbl=h('span',{className:'dev-pill '+(demo||devStatus[d.id]==='متصل'?'ok':'bad'),textContent:demo?'تجريبي':(devStatus[d.id]||'غير متصل')});
   const metaLbl=h('span',{className:'dev-meta',textContent:'آخر تحديث: '+ls});
   return h('div',{className:'dev-row'},nameIn,ipIn,bSel,stLbl,metaLbl,saveBtn,reBtn,delBtn);
  }));
 };
 redraw();
 const addBtn=h('button',{textContent:'＋ إضافة لوحة'});
 addBtn.onclick=()=>{
  if(devices.length>=8)return;
  const n=devices.length+1;
  // every board has a fixed address: .10, .11, ...
  const nd={id:'dev_'+Date.now().toString(36),name:'لوحة '+n,ip:'192.168.43.'+(n+9),board:'esp8266'};
  devices.push(nd);activeDevId=nd.id;saveLayout();
  saveDevices();redraw();renderDevs();render();
 };
 const moveSel=h('select',{},...devices.map(d=>h('option',{value:d.id,textContent:`${d.name} (${d.board.toUpperCase()})`})));
 moveSel.value=activeDevId;
 const moveBtn=h('button',{textContent:'نقل عناصر الصفحة الحالية'});
 moveBtn.onclick=()=>{
  const target=getDev(moveSel.value)||activeDev();
  const p=curPage();
  p.items.forEach(it=>{
   it.devId=target.id;
   if(it.type==='slider')it.max=boardSpecFor(target.board).pwmMax;
   if(TYPES[it.type]&&TYPES[it.type][4])it.ch=boardChFor(target.board,it.type,it.ch);
  });
  saveLayout();$('dlg').close();render();
 };
 open_(h('h3',{textContent:'إدارة اللوحات'}),h('div',{textContent:'كل اللوحات تتصل بنقطة اتصال الهاتف. اللوحة الأولى هي التي تحفظ التصميم.'}),listBox,addBtn,h('h3',{textContent:'نقل عناصر الصفحة'}),h('div',{className:'dev-row'},moveSel,moveBtn));
}
if(DESIGNER)$('devsBtn').onclick=openDevicesDlg;

if(DESIGNER){
 $('send').onclick=sendToBoard;
 $('gridBtn').onclick=()=>{grid.show=!grid.show;store.set('grid',grid);paintGrid()};
 $('gridSize').onchange=()=>{grid.size=+$('gridSize').value;grid.show=true;store.set('grid',grid);paintGrid()};$('code').onclick=showCode;
 $('simMode').onclick=()=>{
  editing=!editing;
  $('simMode').textContent=editing?'تحرير':'تشغيل تجريبي';
  renderDevs();render();
 };
 $('land').onclick=()=>setView('l');$('port').onclick=()=>setView('p');
 $('zin').onclick=()=>setZoom(zoomNow()*1.2);$('zout').onclick=()=>setZoom(zoomNow()/1.2);$('zfit').onclick=()=>setZoom(null);
 $('work').addEventListener('wheel',e=>{if(!e.ctrlKey)return;e.preventDefault();setZoom(zoomNow()*(e.deltaY<0?1.1:1/1.1))},{passive:false});
}
/* ---------- clock, schedule, demo ---------- */
const lastSched={};
function tick(){
 const now=new Date().toLocaleTimeString('en-GB').slice(0,5);$('clock').textContent=now;
 allItems().filter(i=>!DESIGNER&&i.type==='schedule'&&i.active&&i.on!==i.off).forEach(i=>{
  const did=i.devId||activeDevId;
  const want=(i.on<i.off?now>=i.on&&now<i.off:now>=i.on||now<i.off)?1:0;
  const key=did+':'+i.ch+i.on+i.off;if(lastSched[i.id]!==key+want){lastSched[i.id]=key+want;output(i.ch,want,did)}});
 if(demo)demoTimers();
 soundAlarms();
 if(demo){const t=Date.now()/8000;devices.forEach((d,idx)=>{receive('TEMP',Math.round((23+4*Math.sin(t+idx))*10)/10,d.id);receive('HUM',Math.round(45+12*Math.cos(t/2+idx)),d.id)});allItems().filter(i=>/^(A\d+|RPM|SPEED)$/.test(i.ch)).forEach(i=>receive(i.ch,Math.round(50+40*Math.sin(t)),i.devId||activeDevId));
  allItems().forEach(i=>{if(i.type==='msg'&&!messages[keyOf(i.devId,i.ch)])receiveText(i.ch,'مثال: رسالة من اللوحة',i.devId||activeDevId)})}
}
addEventListener('resize',()=>{fit();refresh()});
if(demo){const now=Date.now();hist.TEMP=[...Array(120)].map((_,k)=>[now-(120-k)*30000,Math.round((23+4*Math.sin(k/14))*10)/10])}
render();if(!DESIGNER)connect();else status('معاينة',true);tick();setInterval(tick,1000);
