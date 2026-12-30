'use strict';
const $=id=>document.getElementById(id);
// true in designer.html (layout editor in the browser), false inside the Android app
const DESIGNER=!!window.DESIGNER;
const h=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};
const store={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v===null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

const OUT=[5,13,14,16,17,18,19,21,22,23,25,26,27,32,33].map(n=>'D'+n);
const PWM=OUT.map(c=>'P'+c.slice(1));
const IN=['TEMP','HUM',...[32,33,34,35,36,39].map(n=>'A'+n)];
// type: [palette name, width, height, default channel, channel list, colour]
const TYPES={
 panel:['إطار قسم',390,320,'',null,'#fbbf24'],
 switch:['مفتاح',360,75,'D23',OUT,'#22d3ee'],
 push:['زر ضغط',180,100,'D22',OUT,'#22d3ee'],
 slider:['منزلق PWM',300,100,'P21',PWM,'#22d3ee'],
 fan:['مستويات المروحة',180,260,'P5',PWM,'#a855f7'],
 gauge:['عداد دائري',210,260,'TEMP',IN,'#fbbf24'],
 knob:['ضبط الرطوبة',210,260,'HSET',['HSET'],'#a855f7'],
 bar:['مقياس عمودي',170,260,'HUM',IN,'#fb923c'],
 value:['بطاقة قيمة',285,110,'TEMP',IN,'#3b82f6'],
 led:['لمبة مؤشر',150,110,'A34',IN,'#4ade80'],
 alarm:['إنذار',285,110,'TEMP',IN,'#ff4d5e'],
 data:['سجل البيانات',285,110,'TEMP',IN,'#fb923c'],
 chart:['رسم بياني',690,310,'TEMP',IN,'#3b82f6'],
 list:['مراقبة الحديقة',480,160,'',null,'#4ade80'],
 schedule:['جدولة',240,140,'D26',OUT,'#a855f7'],
 label:['عنوان',300,50,'',null,'#e8eefc'],
 camera:['كاميرا (بث مباشر)',400,320,'',null,'#ff4d5e']
};
let nextId=1;
const mk=(type,x,y,extra={})=>{const t=TYPES[type];return{id:Date.now()+nextId++,type,x,y,w:t[1],h:t[2],ch:t[3],color:t[5],name:t[0],min:0,max:type==='slider'?255:100,unit:'',limit:25,on:'18:00',off:'23:00',active:false,...(type==='camera'?{url:'http://192.168.4.50:81/stream'}:{}),...extra}};
function preset(){return[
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
]}

/* a layout comes from the network or a pasted code, so check every field */
function clean(list){
 if(!Array.isArray(list)||list.length>100)return null;
 const out=[];
 for(const x of list){
  if(!x||!Object.prototype.hasOwnProperty.call(TYPES,x.type))return null;
  const i=mk(x.type,0,0);
  for(const k of ['id','x','y','w','h','min','max','limit'])if(typeof x[k]==='number'&&isFinite(x[k]))i[k]=x[k];
  for(const k of ['ch','name','unit','on','off','url'])if(typeof x[k]==='string')i[k]=x[k].slice(0,k==='url'?200:60);
  if(/^#[0-9a-fA-F]{6}$/.test(x.color))i.color=x.color;
  i.active=x.active===true;out.push(i);
 }
 return out;
}
/* one layout for both orientations: it is 1200 units wide and scaled to the screen.
   {items:[...]} from an earlier version is accepted too. */
const parse=data=>clean(Array.isArray(data)?data:data&&data.items);
const toCode=()=>'SH1:'+btoa(unescape(encodeURIComponent(JSON.stringify(items))));
function fromCode(code){
 try{const t=code.replace(/\s+/g,'');if(t.slice(0,4)!=='SH1:')return null;return parse(JSON.parse(decodeURIComponent(escape(atob(t.slice(4))))))}catch(e){return null}
}
function apply(list){items=list;saveLayout();render();subscribe()}

// an earlier designer kept a separate portrait design; prefer the landscape one
let saved=store.get('layout',null);
if(saved&&saved.o==='p')saved=store.get('layout_l',saved);
let items=parse(saved)||preset(),editing=DESIGNER,demo=DESIGNER||store.get('demo',true),ws=null,retry;
let view='l'; // designer preview frame only
const values={},outputs=store.get('outputs',{});
let hist=demo?{}:store.get('history',{}),lastSave=0,updaters=[];
const saveLayout=()=>store.set('layout',items);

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
/* ---------- connection ---------- */
function status(text,ok){$('state').textContent=text;$('state').style.color=ok?'#4ade80':'#ff4d5e'}
function send(msg){if(ws&&ws.readyState===1)ws.send(msg)}
function subscribe(){items.forEach(i=>{if(/^A\d+$/.test(i.ch))send('R '+i.ch)})}
function connect(){
 clearTimeout(retry);if(ws){ws.onclose=null;ws.close();ws=null}
 if(demo){status('وضع تجريبي',true);return}
 status('جارٍ الاتصال…');
 try{ws=new WebSocket('ws://'+store.get('ip','192.168.4.1')+':81/')}catch(e){status('عنوان غير صحيح');return}
 ws.onopen=()=>{status('متصل',true);send('GET_LAYOUT');subscribe();for(const k in outputs)send(k+'='+outputs[k])};
 ws.onmessage=e=>{const text=String(e.data);
  if(text.slice(0,7)==='LAYOUT='){let list=null;try{list=parse(JSON.parse(text.slice(7)))}catch(err){}if(list)apply(list);return}
  const m=text.match(/^(\w+)=(-?[\d.]+)$/);if(m)receive(m[1],+m[2])};
 ws.onclose=()=>{status('غير متصل');for(const k in values)if(!(k in outputs))delete values[k];refresh();retry=setTimeout(connect,3000)};
}
function output(ch,v){if(DESIGNER)return;outputs[ch]=v;store.set('outputs',outputs);send(ch+'='+v);refresh()}
function receive(ch,v){
 values[ch]=v;const a=hist[ch]||(hist[ch]=[]),now=Date.now();
 if(!a.length||now-a[a.length-1][0]>=(demo?1000:30000)){a.push([now,v]);if(a.length>2880)a.shift()}
 if(!demo&&now-lastSave>30000){lastSave=now;store.set('history',history)}
 refresh();
}
const val=ch=>ch in values?values[ch]:ch in outputs?outputs[ch]:null;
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
 const s=camSettings(i),names=Object.keys(s).filter(n=>n!=='rotate');
 const next=k=>{if(k===names.length){done(true);return}camSend(i,names[k],s[names[k]],ok=>ok?next(k+1):done(false))};
 next(0);
}
function camDialog(i,refreshView){
 const s=camSettings(i),note=h('div',{className:'camwarn'});
 const change=(name,value)=>{
  s[name]=value;store.set('cam_'+i.id,s);
  if(name==='rotate')refreshView();else camSend(i,name,value,ok=>note.textContent=ok?'':'لم تستجب الكاميرا. تأكد من اتصالها ومن رفع كودها الجديد');
 };
 const pick=(label,name,options)=>{const el=h('select',{},...options.map(o=>h('option',{value:o[1],textContent:o[0]})));el.value=s[name];el.onchange=()=>change(name,isNaN(el.value)?el.value:+el.value);return field(label,el)};
 const slide=(label,name,min,max)=>{const el=h('input',{type:'range',min,max,value:s[name]});el.onchange=()=>change(name,+el.value);return field(label,el)};
 const check=(label,name)=>{const el=h('input',{type:'checkbox',checked:!!s[name]});el.onchange=()=>change(name,el.checked?1:0);return field(label,el)};
 const reset=h('button',{textContent:'الإعدادات الافتراضية'});
 reset.onclick=()=>{store.set('cam_'+i.id,CAM_DEFAULTS);refreshView();camApply(i,()=>{});$('dlg').close();camDialog(i,refreshView)};
 open_(h('h3',{textContent:'إعدادات '+i.name}),
  pick('الدقة','framesize',[['QVGA 320×240','qvga'],['VGA 640×480','vga'],['SVGA 800×600','svga'],['XGA 1024×768','xga']]),
  pick('جودة الصورة','quality',[['منخفضة (أسرع)','low'],['متوسطة','med'],['عالية','high']]),
  slide('الإضاءة (الفلاش)','led',0,255),
  pick('تدوير الصورة','rotate',[['0°',0],['90°',90],['180°',180],['270°',270]]),
  check('عكس أفقي','hmirror'),check('عكس رأسي','vflip'),
  slide('السطوع','brightness',-2,2),slide('التباين','contrast',-2,2),slide('تشبع الألوان','saturation',-2,2),
  note,reset);
}
/* MJPEG stream from an ESP32-CAM. The designer only shows a placeholder. */
function camera(i,b){
 const img=h('img',{alt:''}),note=h('div',{className:'camnote'}),btn=h('button'),view=h('div',{className:'cam'},img,note);
 const set=h('button',{textContent:'⚙'}),shot=h('button',{textContent:'📷'}),bar=h('div',{className:'cambar'},btn,set,shot);
 const vw=Math.max(60,i.w-26),vh=Math.max(60,i.h-105);
 view.style.height=vh+'px';
 const rotate=()=>{
  const r=camSettings(i).rotate,side=r===90||r===270,w=side?vh:vw,ht=side?vw:vh,t=`rotate(${r}deg)`;
  Object.assign(img.style,{width:w+'px',height:ht+'px',left:(vw-w)/2+'px',top:(vh-ht)/2+'px',webkitTransform:t,transform:t});
 };
 let timer,run=0;
 const stop=()=>{run++;clearTimeout(timer);img.onload=img.onerror=null;img.removeAttribute('src');img.src='';img.style.display='none'};
 const start=()=>{
  stop();if(!camBase(i.url)){note.textContent='العنوان يجب أن يبدأ بـ http://';return}
  const mine=run;note.textContent='جارٍ الاتصال بالكاميرا…';
  camApply(i,ok=>{
   if(mine!==run)return;
   img.onload=()=>{note.textContent=ok?'':'تعذر ضبط الإعدادات (حدّث كود الكاميرا)'};
   img.onerror=()=>{img.style.display='none';note.textContent='تعذر الاتصال. إعادة المحاولة…';timer=setTimeout(start,3000)};
   rotate();img.style.display='';img.src=i.url+(i.url.indexOf('?')<0?'?':'&')+'t='+Date.now();
  });
 };
 const show=()=>{btn.textContent=playing[i.id]?'■ إيقاف':'▶ تشغيل البث';if(!playing[i.id])note.textContent=DESIGNER?'يظهر البث داخل التطبيق':'البث متوقف'};
 btn.onclick=()=>{if(DESIGNER)return;playing[i.id]=!playing[i.id];if(playing[i.id])start();else stop();show()};
 set.onclick=()=>{if(!DESIGNER&&camBase(i.url))camDialog(i,rotate)};
 shot.onclick=()=>{if(!DESIGNER&&camBase(i.url)&&window.Android)window.Android.savePhoto(camBase(i.url)+'/capture',camSettings(i).rotate)};
 img.style.display='none';rotate();show();if(playing[i.id])start();
 cameraStops.push(stop);b.append(view,bar);
}
let cameraStops=[];
function arc(i,setter){
 const box=h('div',{className:'body'}),NS='http://www.w3.org/2000/svg';
 const s=document.createElementNS(NS,'svg');s.setAttribute('viewBox','0 0 200 200');
 const path='M 43 157 A 80 80 0 1 1 157 157';
 s.innerHTML=`<path d="${path}" fill="none" stroke="#ffffff18" stroke-width="15" stroke-linecap="round"/><path class="v" d="${path}" fill="none" stroke="${i.color}" stroke-width="15" stroke-linecap="round"/><text x="100" y="110" text-anchor="middle" fill="${i.color}" font-size="40" font-weight="bold"></text><text x="100" y="138" text-anchor="middle" fill="#cbd5f5" font-size="18"></text><text x="40" y="188" text-anchor="middle" fill="#8b98bd" font-size="14">${+i.min}</text><text x="160" y="188" text-anchor="middle" fill="#8b98bd" font-size="14">${+i.max}</text>`;
 box.append(s);const bar=s.querySelector('.v'),txt=s.querySelectorAll('text');txt[1].textContent=i.unit;
 const draw=v=>{const f=v===null?0:Math.max(0,Math.min(1,(v-i.min)/(i.max-i.min||1)));bar.style.strokeDasharray=`${f*377} 800`;bar.style.opacity=f?1:0;txt[0].textContent=fmt(v)};
 if(setter){
  let v=null;const at=e=>{const r=s.getBoundingClientRect();let a=Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)*180/Math.PI;a=(a-135+360)%360;if(a>270)a=a>315?0:270;v=Math.round(+i.min+a/270*(i.max-i.min));draw(v)};
  s.style.touchAction='none';
  gesture(s,e=>{if(editing)return false;at(e)},at,()=>{if(v!==null){output(i.ch,v);v=null}});
 }
 updaters.push(()=>draw(val(i.ch)));return box;
}
function drawChart(cv,i,range){
 const W=cv.width=cv.clientWidth,H=cv.height=cv.clientHeight,g=cv.getContext('2d');if(!W||!H)return;
 const now=Date.now(),data=(hist[i.ch]||[]).filter(p=>p[0]>=now-range);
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
 const rows=(hist[i.ch]||[]).slice(-100).reverse();
 open_(h('h3',{textContent:i.name}),h('table',{},h('tr',{},h('th',{textContent:'الوقت'}),h('th',{textContent:'القيمة'})),...rows.map(p=>h('tr',{},h('td',{textContent:new Date(p[0]).toLocaleString('en-GB')}),h('td',{textContent:fmt(p[1])})))));
}
function body(i){
 const b=h('div',{className:'body'}),on=()=>val(i.ch)>0;
 switch(i.type){
  case 'camera':camera(i,b);break;
  case 'switch':{const t=h('button',{className:'tg'},h('i'),h('span'));t.onclick=()=>output(i.ch,on()?0:1);
   updaters.push(()=>{t.classList.toggle('on',on());t.lastChild.textContent=on()?'ON':'OFF'});b.append(t);break}
  case 'push':{const t=h('button',{className:'push',textContent:'اضغط'});t.style.height=Math.max(36,i.h-55)+'px';gesture(t,()=>{output(i.ch,1)},()=>{},()=>{if(outputs[i.ch])output(i.ch,0)});b.append(t);break}
  case 'slider':{const r=h('input',{type:'range',min:i.min,max:i.max}),n=h('span');r.oninput=()=>n.textContent=r.value;r.onchange=()=>output(i.ch,+r.value);updaters.push(()=>{if(document.activeElement!==r)r.value=val(i.ch)===null?i.min:val(i.ch);n.textContent=r.value});b.append(r,n);break}
  case 'fan':[['إيقاف',0],['منخفض',33],['متوسط',66],['عالٍ',100]].forEach(([n,p])=>{const v=Math.round(p*2.55),t=h('button',{className:'lv'},h('span',{textContent:n}),h('span',{textContent:p}));t.onclick=()=>output(i.ch,v);updaters.push(()=>t.classList.toggle('on',val(i.ch)===v));b.append(t)});break;
  case 'gauge':return arc(i,false);
  case 'knob':return arc(i,true);
  case 'bar':{const n=h('div',{className:'big'}),t=h('div'),f=h('div');const th=Math.max(20,i.h-100);t.style.cssText=`position:relative;width:16px;height:${th}px;border-radius:9px;background:rgba(255,255,255,.12)`;f.style.cssText=`position:absolute;bottom:0;left:0;width:100%;border-radius:9px;background:${i.color};box-shadow:0 0 12px ${i.color}`;t.append(f);updaters.push(()=>{const v=val(i.ch);f.style.height=Math.max(0,Math.min(1,(v-i.min)/(i.max-i.min||1)))*th+'px';n.textContent=fmt(v)+i.unit});b.append(t,n);break}
  case 'value':{const n=h('div',{className:'big'});updaters.push(()=>n.textContent=fmt(val(i.ch))+' '+i.unit);b.append(n);break}
  case 'led':{const l=h('div',{className:'led'});updaters.push(()=>l.classList.toggle('on',on()));b.append(l);break}
  case 'alarm':{const n=h('div',{className:'big',textContent:`> ${i.limit} ${i.unit}`});updaters.push(()=>{const r=val(i.ch)!==null&&val(i.ch)>i.limit;if(b.parentElement)b.parentElement.classList.toggle('ringing',r);if(r&&!b.dataset.r)if(navigator.vibrate)navigator.vibrate(400);b.dataset.r=r?'1':''});b.append(n);break}
  case 'data':{const t=h('button',{textContent:'عرض السجل ‹'});t.onclick=()=>showData(i);b.append(t);break}
  case 'chart':{let range=36e5;const cv=h('canvas'),bar=h('div',{className:'rg'});
   [['5m',3e5],['15m',9e5],['1h',36e5],['6h',216e5],['24h',864e5]].forEach(([n,r])=>{const t=h('button',{textContent:n,className:r===range?'on':''});t.onclick=()=>{range=r;[...bar.children].forEach(c=>c.classList.toggle('on',c===t));refresh()};bar.append(t)});
   cv.style.height=Math.max(60,i.h-90)+'px';updaters.push(()=>drawChart(cv,i,range));b.append(cv,bar);break}
  case 'list':for(const [n,c,u] of [['الرطوبة','HUM','%'],['الحرارة','TEMP','°C']]){const v=h('b');updaters.push(()=>v.textContent=fmt(val(c))+' '+u);b.append(h('div',{className:'row'},h('span',{textContent:n}),v))}break;
  case 'schedule':{const t=h('button');const show=()=>t.textContent=i.active?`${i.on} ← ${i.off}`:'غير مفعّلة';t.onclick=()=>{if(DESIGNER)props(i)};show();b.append(t);break}
 }
 return b;
}

/* ---------- layout and editor ---------- */
let zoom=null; // designer zoom; null means "fit the window"
// header height in screen units, and how much the 1200-wide design shrinks in the preview
const BAR=90,previewScale=()=>view==='p'?675/1200:1;
function fit(){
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
 const item=mk(type,0,0),stage=$('stage').getBoundingClientRect(),screen=$('screen').getBoundingClientRect(),work=$('work').getBoundingClientRect();
 const k=stage.width/1200,bar=$('bar').getBoundingClientRect().bottom;
 const left=Math.max(screen.left,work.left,0),right=Math.min(screen.right,work.right,innerWidth);
 const top=Math.max(bar,work.top,0),bottom=Math.min(screen.bottom,work.bottom,innerHeight);
 const snap=v=>Math.round(v/10)*10;
 item.x=Math.max(0,Math.min(1200-item.w,snap(((left+right)/2-stage.left)/k-item.w/2)));
 item.y=Math.max(0,snap(((top+bottom)/2-stage.top)/k-item.h/2));
 items.push(item);saveLayout();subscribe();render();
 const el=$('stage').lastChild;el.classList.add('fresh');setTimeout(()=>el.classList.remove('fresh'),3000);
}
function setView(v){view=v;zoom=null;$('screen').scrollTop=0;fit();refresh()}
function render(){
 cameraStops.forEach(f=>f());cameraStops=[];updaters=[];const st=$('stage');st.className=editing?'editing':'';
 st.replaceChildren(...[...items].sort((a,b)=>(b.type==='panel')-(a.type==='panel')).map(i=>{
  const e=h('div',{className:`w ${i.type} ${paint(i.color)}`});const place=()=>Object.assign(e.style,{left:i.x+'px',top:i.y+'px',width:i.w+'px',height:i.h+'px'});place();
  const title=h('div',{className:'t',textContent:i.name});
  if(i.type==='switch'&&i.h<110){const b=body(i);b.style.flex='0';e.classList.add('switch');e.style.alignItems='center';e.append(title,b)}
  else e.append(title,...(['panel','label'].includes(i.type)?[]:[body(i)]));
  if(editing){const grip=h('div',{className:'grip'});e.append(grip);drag(e,grip,i,place)}
  return e}));
 fit();refresh();
}
function drag(e,grip,i,place){
 let s=null;
 gesture(e,ev=>{if(ev.preventDefault)ev.preventDefault();s={px:ev.clientX,py:ev.clientY,x:i.x,y:i.y,w:i.w,h:i.h,size:ev.target===grip,moved:false}},
  ev=>{const k=$('stage').getBoundingClientRect().width/1200,dx=(ev.clientX-s.px)/k,dy=(ev.clientY-s.py)/k,snap=v=>Math.round(v/10)*10;
   if(Math.abs(dx)+Math.abs(dy)>6)s.moved=true;if(!s.moved)return;
   if(s.size){i.w=Math.max(100,Math.min(s.x+s.w,snap(s.w-dx)));i.x=s.x+s.w-i.w;i.h=Math.max(50,snap(s.h+dy))}
   else{i.x=Math.max(0,Math.min(1200-i.w,snap(s.x+dx)));i.y=Math.max(0,snap(s.y+dy))}
   place()},
  ()=>{if(s.moved){saveLayout();render()}else setTimeout(()=>props(i),50)});
}
function open_(...nodes){const d=$('dlg'),c=h('button',{textContent:'إغلاق'});c.onclick=()=>d.close();d.replaceChildren(...nodes,c);if(!d.open)d.showModal()}
function field(label,el){return h('label',{},h('span',{textContent:label}),el)}
function props(i){
 const t=TYPES[i.type],f={};const input=(k,label,type='text')=>{f[k]=h('input',{type,value:i[k]});return field(label,f[k])};
 const rows=[input('name','الاسم'),input('color','اللون','color')];
 if(t[4]){f.ch=h('select',{},...t[4].map(c=>h('option',{textContent:c})));f.ch.value=i.ch;rows.push(field('القناة',f.ch))}
 if(['gauge','knob','bar','slider','chart'].includes(i.type))rows.push(input('min','أدنى قيمة','number'),input('max','أعلى قيمة','number'));
 if(['gauge','knob','bar','value','alarm'].includes(i.type))rows.push(input('unit','الوحدة'));
 if(i.type==='camera')rows.push(input('url','عنوان البث'));
 if(i.type==='alarm')rows.push(input('limit','حد الإنذار','number'));
 if(i.type==='schedule'){rows.push(input('on','وقت التشغيل','time'),input('off','وقت الإطفاء','time'));f.active=h('input',{type:'checkbox',checked:i.active});rows.push(field('مفعّلة (تعمل والتطبيق مفتوح)',f.active))}
 const ok=h('button',{textContent:'حفظ'}),del=h('button',{textContent:'حذف العنصر'});
 ok.onclick=()=>{for(const k in f)i[k]=f[k].type==='checkbox'?f[k].checked:f[k].type==='number'?+f[k].value:f[k].value;saveLayout();$('dlg').close();subscribe();render()};
 del.onclick=()=>{items=items.filter(x=>x!==i);saveLayout();$('dlg').close();render()};
 open_(h('h3',{textContent:t[0]}),...rows,ok,del);
}
if(DESIGNER)$('add').onclick=()=>open_(h('h3',{textContent:'اختر عنصراً'}),h('div',{className:'pal'},...Object.keys(TYPES).map(k=>{const b=h('button',{textContent:TYPES[k][0]});b.onclick=()=>{const t=TYPES[k];$('dlg').close();addItem(k)};return b})));
const ipInput=()=>h('input',{value:store.get('ip','192.168.4.1'),dir:'ltr'});
function codeBox(){
 const box=h('textarea',{rows:5,dir:'ltr',placeholder:'SH1:...'}),note=h('div'),ok=h('button',{textContent:'تطبيق الرمز'});
 ok.onclick=()=>{const list=fromCode(box.value);if(!list){note.textContent='الرمز غير صحيح أو ناقص';return}$('dlg').close();apply(list)};
 return[box,ok,note];
}
/* ---------- app settings ---------- */
function appMenu(){
 const ip=ipInput(),d=h('input',{type:'checkbox',checked:demo}),ok=h('button',{textContent:'حفظ واتصال'});
 ok.onclick=()=>{store.set('ip',ip.value.trim());store.set('demo',d.checked);location.reload()};
 open_(h('h3',{textContent:'الإعدادات'}),field('عنوان ESP32',ip),field('وضع تجريبي (قيم وهمية)',d),ok,h('h3',{textContent:'تصميم برمز نصي'}),...codeBox());
}
/* ---------- designer actions ---------- */
function sendToBoard(){
 const ip=ipInput(),note=h('div'),ok=h('button',{textContent:'إرسال'});
 ok.onclick=()=>{
  const msg='LAYOUT='+JSON.stringify(items);
  if(new Blob([msg]).size>14000){note.textContent='التصميم كبير جداً. احذف بعض العناصر';return}
  store.set('ip',ip.value.trim());note.textContent='جارٍ الإرسال…';ok.disabled=true;
  let sock,timer;
  const done=text=>{clearTimeout(timer);ok.disabled=false;note.textContent=text;if(sock){sock.onerror=sock.onmessage=null;sock.close()}};
  try{sock=new WebSocket('ws://'+ip.value.trim()+':81/')}catch(e){done('عنوان غير صحيح');return}
  timer=setTimeout(()=>done('لم ترد اللوحة. تأكد من اتصالك بشبكتها ومن رفع الكود الجديد إليها'),6000);
  sock.onopen=()=>sock.send(msg);
  sock.onerror=()=>done('تعذر الاتصال باللوحة');
  sock.onmessage=e=>{if(e.data==='SAVED')done('✔ حُفظ التصميم في اللوحة');else if(e.data==='SAVEFAIL')done('لم تستطع اللوحة حفظ التصميم')};
 };
 open_(h('h3',{textContent:'إرسال إلى اللوحة'}),field('عنوان ESP32',ip),ok,note);
}
function showCode(){
 const box=h('textarea',{rows:6,dir:'ltr',readOnly:true,value:toCode()}),note=h('div'),copy=h('button',{textContent:'نسخ الرمز'});
 copy.onclick=()=>{box.select();note.textContent=document.execCommand('copy')?'تم النسخ':'انسخ النص المحدد يدوياً'};
 open_(h('h3',{textContent:'رمز التصميم (الصقه في التطبيق)'}),box,copy,note);
}
function designerMenu(){
 const confirmed=(label,list)=>{const b=h('button',{textContent:label});b.onclick=()=>{if(!b.dataset.sure){b.dataset.sure=1;b.textContent='اضغط ثانية للتأكيد';return}$('dlg').close();apply(list())};return b};
 open_(h('h3',{textContent:'خيارات'}),confirmed('استرجاع التصميم الأصلي',preset),confirmed('لوحة فارغة',()=>[]),h('h3',{textContent:'فتح تصميم من رمز'}),...codeBox());
}
$('menu').onclick=DESIGNER?designerMenu:appMenu;
if(DESIGNER){
 $('send').onclick=sendToBoard;$('code').onclick=showCode;
 $('land').onclick=()=>setView('l');$('port').onclick=()=>setView('p');
 $('zin').onclick=()=>setZoom(zoomNow()*1.2);$('zout').onclick=()=>setZoom(zoomNow()/1.2);$('zfit').onclick=()=>setZoom(null);
 $('work').addEventListener('wheel',e=>{if(!e.ctrlKey)return;e.preventDefault();setZoom(zoomNow()*(e.deltaY<0?1.1:1/1.1))},{passive:false});
}
/* ---------- clock, schedule, demo ---------- */
const lastSched={};
function tick(){
 const now=new Date().toLocaleTimeString('en-GB').slice(0,5);$('clock').textContent=now;
 items.filter(i=>!DESIGNER&&i.type==='schedule'&&i.active&&i.on!==i.off).forEach(i=>{
  const want=(i.on<i.off?now>=i.on&&now<i.off:now>=i.on||now<i.off)?1:0;
  const key=i.ch+i.on+i.off;if(lastSched[i.id]!==key+want){lastSched[i.id]=key+want;output(i.ch,want)}});
 if(demo){const t=Date.now()/8000;receive('TEMP',Math.round((23+4*Math.sin(t))*10)/10);receive('HUM',Math.round(45+12*Math.cos(t/2)));items.filter(i=>/^A\d+$/.test(i.ch)).forEach(i=>receive(i.ch,Math.round(50+40*Math.sin(t))))}
}
addEventListener('resize',()=>{fit();refresh()});
if(demo){const now=Date.now();hist.TEMP=[...Array(120)].map((_,k)=>[now-(120-k)*30000,Math.round((23+4*Math.sin(k/14))*10)/10])}
render();if(!DESIGNER)connect();else status('معاينة',true);tick();setInterval(tick,1000);
