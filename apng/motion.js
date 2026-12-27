'use strict';
const hash=n=>{let v=Math.sin(n*127.1+33.2)*43758.5453;return v-Math.floor(v)};
const scenes=[
 ['rain','雨','#a1d8ff'],['snow','雪','#ffffff'],['sakura','桜','#ffb2cc'],['fire','蛍','#edff84'],
 ['mist','霧','#d7e3ec'],['circle','魔法陣','#b998ff'],['waves','波紋','#89ecff'],['noise','怪異ノイズ','#e46c80'],
 ['curtain','カーテン','#663047'],['ink','インク','#292444'],['glass','ガラス','#c6ecff'],['petals','花吹雪','#f6afcd']
];
let scene={kind:'rain',tint:'#a1d8ff',density:35,opacity:45,seconds:2,aspect:'16:9',edge:960,ending:'loop'};
const isCut=k=>scenes.findIndex(x=>x[0]===k)>=8;
const tau=2*Math.PI,cycle=x=>x-Math.floor(x),limit=x=>Math.min(1,Math.max(0,x)),smooth=x=>limit(x)**2*(3-2*limit(x));
function sceneSize(s){
 const [a,b]=s.aspect.split(':').map(Number);
 return [a,b].map(n=>Math.round(n*s.edge/Math.max(a,b)));
}
const outputSize=o=>o.mode==='scene'?sceneSize(o.scene):dims[o.ratio];
const seconds=o=>o.mode==='scene'?o.scene.seconds:2;
const once=o=>o.mode==='scene'&&o.scene.ending!=='loop';
function petal(g,x,y,r,a){
 g.save();g.translate(x,y);g.rotate(a);g.scale(r*(.65+.34*Math.cos(3*a)),r);
 g.beginPath();g.moveTo(0,1);g.bezierCurveTo(-1,.3,-.8,-1,-.2,-1);g.lineTo(0,-.7);g.lineTo(.23,-1);g.bezierCurveTo(.9,-.9,.9,.4,0,1);g.fill();g.restore()
}
function effect(g,W,H,s,t){
 const k=s.kind,M=Math.min(W,H),D=s.density/100,C=s.tint,A=s.opacity/100;
 if(k==='none')return;
 const loop=s.ending==='loop',reverse=s.ending==='reveal';
 const z=loop?(1-Math.cos(tau*t))/2:reverse?1-t:t,p=smooth(z);
 if(isCut(k)&&z<=0)return;
 if(isCut(k)&&z>=1){g.save();g.globalAlpha=A;g.fillStyle=C;g.fillRect(0,0,W,H);g.restore();return}
 g.save();g.fillStyle=g.strokeStyle=C;g.globalAlpha=A;g.lineWidth=Math.max(.8,M*.002);
 const line=(x,y,u,v)=>{g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()};
 const ring=(x,y,r,h=r)=>{g.beginPath();g.ellipse(x,y,r,h,0,0,tau);g.stroke()};
 if(k==='curtain'){
  const w=W*.502*p,n=4+Math.floor(D*12);
  for(let side=0;side<2;side++){
   g.save();if(side){g.translate(W,0);g.scale(-1,1)}
   if(w>0){
    const grad=g.createLinearGradient(0,0,w,0);
    for(let j=0;j<n;j++){
     grad.addColorStop(j/n,C);grad.addColorStop((j+.7)/n,C.replace(/\w\w/g,v=>Math.floor(parseInt(v,16)*.56).toString(16).padStart(2,'0')))
    }
    grad.addColorStop(1,C);g.fillStyle=grad;g.fillRect(0,0,w,H);
   }g.restore()
  }
 }else if(k==='ink'){
  g.beginPath();
  for(let i=0;i<8+D*38;i++){
   const x=i?hash(i)*W:W/2,y=i?hash(i+55)*H:H/2;
   const r=i?M*(.12+.48*hash(i+80))*smooth((z-hash(i+9)*.48)*2):Math.hypot(W,H)*.51*p;
   g.moveTo(x+r,y);g.arc(x,y,r,0,tau)
  }g.fill()
 }else if(k==='glass'){
  const x=W*.44,y=H*.47,R=Math.hypot(W,H),n=10+Math.floor(D*26);
  // Fractured pane opens as shards fall. Reverse for assembly.
  const q=1-z;
  for(let i=0;i<n;i++){
   const a=tau*i/n,b=tau*(i+1)/n,h=hash(i+661),fall=smooth((q-.2-h*.25)/.54);
   g.save();g.translate(x+Math.cos(a)*W*fall*.5,y+H*fall*1.7);g.rotate((h-.5)*fall*1.8);
   g.globalAlpha=A*(1-fall);
   g.beginPath();g.moveTo(0,0);g.lineTo(R*Math.cos(a),R*Math.sin(a));g.lineTo(R*Math.cos(b),R*Math.sin(b));g.closePath();g.fill();
   g.strokeStyle='#ffffff';g.globalAlpha*=smooth(q*6)*.88;
   line(0,0,R*Math.cos(a),R*Math.sin(a));
   for(let j=1;j<=3;j++){
    const r=M*(j*.14+h*.09);line(r*Math.cos(a),r*Math.sin(a),r*.95*Math.cos(b),r*.95*Math.sin(b))
   }g.restore()
  }
 }else if(k==='circle'){
  g.translate(W/2,H/2);g.rotate(tau*t);g.scale(M,M);g.lineWidth=.002;
  for(const r of [.29,.32,.415,.44])ring(0,0,r);
  const n=12+Math.round(D*48);
  for(let i=0;i<n;i++){g.rotate(tau/n);line(0,.42,0,i%3?.432:.44)}
  for(let i=0;i<6;i++){g.rotate(tau/6);line(0,.408,-.353,-.204);ring(0,.366,.014);line(-.02,.34,.02,.34)}
 }else if(k==='mist'){
  for(let i=0;i<5+D*12;i++){
   const x=W*(hash(i+3)+.14*Math.sin(tau*(t+hash(i)))),y=H*(hash(i+99)+.045*Math.cos(tau*(t+hash(i))));
   g.save();g.translate(x,y);g.scale(W*.48,H*.18);const gr=g.createRadialGradient(0,0,0,0,0,1);
   gr.addColorStop(0,C);gr.addColorStop(1,C+'00');g.fillStyle=gr;g.globalAlpha=A*.36;g.fillRect(-1,-1,2,2);g.restore()
  }
 }else{
  const counts={rain:210,snow:130,sakura:80,fire:52,waves:28,noise:95,petals:250};
  if(k==='petals'){g.globalAlpha=A*smooth((z-.26)/.74);g.fillRect(0,0,W,H)}
  for(let i=0;i<counts[k]*D;i++){
   const h=hash(i+53),u=hash(i+13),v=hash(i+110),f=cycle(t+v),a=tau*(t+u);
   let x=W*u,y=H*v,r=M*(.004+.009*h);
   g.globalAlpha=A*(.4+.6*h);
   if(k==='rain'){
    y=H*(1.12*cycle(t*(h>.55?2:1)+v)-.06);x+=.12*(H/2-y);
    line(x,y,x-M*.006,y+M*.05)
   }else if(k==='noise'){
    const j=i+Math.floor(t*16)%16*100;
    g.fillRect(W*hash(j+33),H*hash(j+88),W*(.02+.25*h),M*(.001+.008*u))
   }else if(k==='waves'){
    g.globalAlpha*=Math.sin(Math.PI*f);ring(x,y,M*f*.13,M*f*.042)
   }else if(k==='fire'){
    x+=M*.07*Math.sin(a);y+=M*.085*Math.cos(a+v*4);g.globalAlpha*=.55+.45*Math.sin(tau*f);
    const gr=g.createRadialGradient(x,y,0,x,y,r*3);gr.addColorStop(0,C);gr.addColorStop(.22,C+'ba');gr.addColorStop(1,C+'00');g.fillStyle=gr;g.fillRect(x-r*3,y-r*3,r*6,r*6)
   }else if(k==='petals'){
    g.globalAlpha*=Math.sin(Math.PI*z);petal(g,x+M*.19*Math.sin(u*tau+z*9),H*(1.9*z-.45+v-.5),r*6,z*12+u*tau)
   }else{
    y=H*(f*1.08-.04);x+=M*.065*Math.sin(a);
    if(k==='snow'){g.beginPath();g.arc(x,y,r*.5,0,tau);g.fill()}
    else petal(g,x,y,r*1.55,a+v*4)
   }
  }
 }
 g.restore()
}
const effects={
 enter:{fade:'◐ フェードイン',left:'◧ 左から',right:'◨ 右から',top:'⬒ 上から',bottom:'⬓ 下から',pop:'✧ ポップ',zoom:'◎ 拡大',spin:'⟳ 回転',
 wipe:'ワイプ（左から）',split:'分割（中央から）',iris:'円形に開く',blinds:'ブラインド',rise:'浮かび上がる',drop:'弾んで着地'},
 loop:{float:'∿ ふわふわ',bounce:'◡ バウンド',shake:'≈ 揺れ',blink:'✦ 点滅',pulse:'♡ パルス',spin:'⟳ 回転',
 light:'明るく光る',shadow:'暗く沈む',nudge:'横に震える',flip:'横に一回転'},
 exit:{fade:'◑ フェードアウト',left:'◧ 左へ',right:'◨ 右へ',top:'⬒ 上へ',bottom:'⬓ 下へ',zoom:'⊙ 縮小',wipe:'ワイプ（右へ）',split:'分割（中央へ）',iris:'円形に閉じる',blinds:'ブラインド',rise:'浮かんで消える',whirl:'回転して縮小'}
};
function pose(l,W,H,t,still,length){
 const M=Math.min(W,H),im=l.im,k=M*l.size/100/Math.max(im.width,im.height);
 let mask=null,light=0;
 let x=l.x*W,y=l.y*H,w=k*im.width,h=k*im.height,r=l.angle*Math.PI/180,a=1;
 if(!still){
  const time=t*length-l.delay,span=length-l.delay,d=Math.min(l.duration,span*.42);
  if(time<0||span<=0)return {x,y,w,h,r,a:0};
  const start=l.enter?d:0,end=span-(l.exit?d:0);
  if(time<0)a=0;
  else if(time<start||time>end){
   const incoming=time<start,f=incoming?l.enter:l.exit;
   const p=Math.max(0,Math.min(1,(incoming?time:span-time)/d)),q=(1-p)**3;
   if(['wipe','split','iris','blinds'].includes(f)){
    if(!p)a=0;
    mask={kind:f,v:smooth(p),incoming};
   }
   if(f==='rise'){a=smooth(p);y+=(incoming?1:-1)*M*.19*(1-smooth(p))}
   if(f==='whirl'){r+=tau*(1-p)**2;w*=smooth(p);h*=smooth(p)}
   if(f==='drop'){
    const lift=p<.56?1-(p/.56)**2:p<.84?.21*Math.sin(Math.PI*(p-.56)/.28):.045*Math.sin(Math.PI*(p-.84)/.16);
    y-=M*.46*lift;a=smooth(p*3);
   }
   if(f==='fade')a=p;
   if(f==='left')x-=q*(x+w+h);
   if(f==='right')x+=q*(W-x+w+h);
   if(f==='top')y-=q*(y+w+h);
   if(f==='bottom')y+=q*(H-y+w+h);
   if(f==='spin')r-=q*Math.PI*1.5;
   if(['zoom','pop','spin'].includes(f)){
    const scale=1-q+(f==='pop'?2.2*p*(1-p)**2:0);
    w*=scale;h*=scale;
   }
  }else{
   const u=(time-start)/(end-start),cycles=Math.max(1,Math.round((end-start)/(l.duration*2.5)));
   const phase=2*Math.PI*(l.repeat?u*cycles:Math.min(1,u*cycles)),s=Math.sin(phase);
   switch(l.loop){
    case 'light':light=.36*(1-Math.cos(phase));break;
    case 'shadow':light=-.36*(1-Math.cos(phase));break;
    case 'nudge':x+=M*.035*Math.sin(phase*3)*(.5-.5*Math.cos(phase));break;
    case 'flip':w*=Math.cos(phase);break;
    case 'float':y-=M*.044*s;break;
    case 'bounce':y-=M*.085*Math.abs(Math.sin(phase/2));break;
    case 'shake':r+=.21*s;break;
    case 'blink':a=.55+.45*Math.cos(phase);break;
    case 'pulse':w*=1+.13*s;h*=1+.13*s;break;
    case 'spin':r+=phase;break;
   }
  }
 }
 return {x,y,w,h,r,a,mask,light};
}
const encoder=new TextEncoder();const u32=n=>new Uint8Array([(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255]);
function concat(parts){let len=parts.reduce((s,p)=>s+p.length,0),out=new Uint8Array(len),off=0;for(let p of parts){out.set(p,off);off+=p.length}return out}
let crcTable=null;function crc32(bytes){if(!crcTable){crcTable=Array.from({length:256},(_,n)=>{for(let i=0;i<8;i++)n=(n&1)?(0xedb88320^(n>>>1)):(n>>>1);return n>>>0})}let c=-1;for(let b of bytes)c=crcTable[(c^b)&255]^(c>>>8);return(c^-1)>>>0}
function chunk(type,payload){let name=encoder.encode(type),body=concat([name,payload]);return concat([u32(payload.length),body,u32(crc32(body))])}
function parsePng(bytes){let header=null,idat=[];for(let i=8;i+12<=bytes.length;){let len=new DataView(bytes.buffer,bytes.byteOffset+i,4).getUint32(0),type=String.fromCharCode(...bytes.subarray(i+4,i+8));if(i+12+len>bytes.length)throw Error('PNGフレームの読み込みに失敗しました');let data=bytes.subarray(i+8,i+8+len);if(type==='IHDR')header=data;if(type==='IDAT')idat.push(data);i+=12+len;if(type==='IEND')break}if(!header||!idat.length)throw Error('PNGフレームが不正です');return{header,data:concat(idat)}}
function toPng(canvas){return new Promise((resolve,reject)=>canvas.toBlob(async blob=>{try{if(!blob)throw Error('画像の生成に失敗しました');resolve(parsePng(new Uint8Array(await blob.arrayBuffer())))}catch(e){reject(e)}},'image/png'))}
const shadeLayer=document.createElement('canvas');
function paintLayer(g,im,p,fade=1){
 if(p.a*fade<=0||Math.abs(p.w)<.001||p.h<=0)return;
 const w=Math.abs(p.w),h=p.h;
 g.save();g.globalAlpha=p.a*fade;g.translate(p.x,p.y);g.rotate(p.r);
 if(p.w<0)g.scale(-1,1);
 g.translate(-w/2,-h/2);
 if(p.mask){
  const {kind,v,incoming}=p.mask;
  g.beginPath();
  if(kind==='wipe')g.rect(incoming?0:w*(1-v),0,w*v,h);
  if(kind==='split')g.rect(w*(1-v)/2,0,w*v,h);
  if(kind==='iris')g.arc(w/2,h/2,Math.hypot(w,h)*v/2,0,tau);
  if(kind==='blinds')for(let i=0;i<6;i++)g.rect(0,h*(i+(1-v)/2)/6,w,h*v/6);
  g.clip();
 }
 if(Math.abs(p.light)>.0001){
  const cw=Math.ceil(w),ch=Math.ceil(h);
  if(shadeLayer.width!==cw||shadeLayer.height!==ch){shadeLayer.width=cw;shadeLayer.height=ch}
  const ctx=shadeLayer.getContext('2d');
  ctx.clearRect(0,0,cw,ch);ctx.drawImage(im,0,0,cw,ch);
  ctx.save();ctx.globalCompositeOperation='source-atop';ctx.globalAlpha=Math.abs(p.light);
  ctx.fillStyle=p.light>0?'white':'black';ctx.fillRect(0,0,cw,ch);ctx.restore();
  im=shadeLayer;
 }
 g.drawImage(im,0,0,w,h);g.restore();
}
function renderBoard(g,W,H,s,layers,t,layout=false){
 g.clearRect(0,0,W,H);const fade=!layout&&s.ending==='clear'?1-smooth((t-.75)*4):1;
 for(const l of layers){const p=pose(l,W,H,t,layout,s.seconds);paintLayer(g,l.im,p,fade);}
 if(!layout)effect(g,W,H,{...s,opacity:s.opacity*fade},t);
}
const sample=(i,n,s)=>i/(s.ending==='loop'?n:n-1);
async function exportBoard(s,layers,onProgress=()=>{}){
 const [w,h]=sceneSize(s),fps=24,n=Math.round(fps*s.seconds),c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d'),parts=[new Uint8Array([137,80,78,71,13,10,26,10])];let seq=0;
 for(let i=0;i<n;i++){renderBoard(g,w,h,s,layers,sample(i,n,s));const frame=await toPng(c);
 if(!i)parts.push(chunk('IHDR',frame.header),chunk('acTL',concat([u32(n),u32(s.ending==='loop'?0:1)])));
 parts.push(chunk('fcTL',concat([u32(seq++),u32(w),u32(h),u32(0),u32(0),new Uint8Array([0,1,0,fps,0,0])])),i?chunk('fdAT',concat([u32(seq++),frame.data])):chunk('IDAT',frame.data));onProgress(i+1,n)}
 parts.push(chunk('IEND',new Uint8Array()));return new Blob(parts,{type:'image/png'})
}
