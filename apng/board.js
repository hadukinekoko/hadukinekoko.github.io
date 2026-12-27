'use strict';
const el=id=>document.getElementById(id),c=el('preview'),g=c.getContext('2d'),items=[];let selected=null,layout=false,paused=false,start=performance.now(),t=0,last=-1,busy=false,serial=0,reading=false;
Object.assign(scene,{edge:576});
const fields=['tint','density','opacity','seconds','aspect','edge','ending'];
function refresh(){fields.forEach(k=>el(k).value=scene[k]);el('qty').textContent=scene.density+'%';el('alpha').textContent=scene.opacity+'%';el('ending').options[3].disabled=!isCut(scene.kind);el('screen').dataset.bg=el('bg').value;el('hint').textContent=layout?'配置中：画像をドラッグするか、横位置・縦位置で調整できます。':'確認用の背景・文字は保存されません。';el('play').textContent=paused||layout?'再生':'一時停止';for(const b of el('samples').children)b.setAttribute('aria-pressed',b.dataset.id===scene.kind)}
function draw(){const [w,h]=sceneSize({...scene,edge:Math.min(576,scene.edge)});if(c.width!==w||c.height!==h){c.width=w;c.height=h}renderBoard(g,w,h,scene,items,t,layout);
 if(layout&&selected){let p=pose(selected,w,h,t,true,scene.seconds);g.save();g.translate(p.x,p.y);g.rotate(p.r);g.strokeStyle='#ac8ffc';g.lineWidth=2;g.setLineDash([5,3]);g.strokeRect(-p.w/2,-p.h/2,p.w,p.h);g.restore()}}
function replay(){layout=false;paused=false;t=0;last=-1;start=performance.now();refresh();draw()}
el('restart').onclick=replay;el('play').onclick=()=>{if(layout||t===1)return replay();paused=!paused;start=performance.now()-t*scene.seconds*1000;refresh()};
for(const [id,name,tint] of [['none','演出なし','#ffffff'],...scenes]){const b=document.createElement('button'),cv=document.createElement('canvas');cv.width=120;cv.height=64;b.dataset.id=id;b.append(cv,document.createTextNode(name));b.onclick=()=>{Object.assign(scene,{kind:id,tint,density:isCut(id)?65:35,opacity:isCut(id)?100:45,ending:id==='glass'?'reveal':isCut(id)?'hold':'loop'});replay()};el('samples').append(b)}
for(const k of fields)el(k).oninput=()=>{scene[k]=['density','opacity','edge','seconds'].includes(k)?+el(k).value:el(k).value;replay()};el('bg').onchange=()=>{refresh();draw()};
function tick(now){if(!document.hidden&&!busy){const n=scene.seconds*24;if(!layout&&!paused){const elapsed=Math.max(0,Math.floor((now-start)*.024)),i=scene.ending==='loop'?elapsed%n:Math.min(n-1,elapsed);
 if(last!==i){last=i;t=sample(i,n,scene);draw()}if(scene.ending!=='loop'&&elapsed>=n){paused=true;refresh()}}
 if(Math.floor(now/150)!==tick.last){tick.last=Math.floor(now/150);animateTiles(now);for(const b of el('samples').children){const cv=b.firstChild,cg=cv.getContext('2d');cg.clearRect(0,0,120,64);if(b.dataset.id!=='none')effect(cg,120,64,{...scene,kind:b.dataset.id,tint:scenes.find(s=>s[0]===b.dataset.id)[2],density:65,opacity:92,ending:'loop'},(now%2500)/2500)}}}requestAnimationFrame(tick)}
function arrange(){layout=true;paused=true;refresh();draw()}
let category='enter';
const small=document.createElement('canvas');
function animateTiles(now){
 if(!selected)return;
 const grid=el('tiles');if(!grid)return;
 const bounds=grid.getBoundingClientRect();if(bounds.bottom<0||bounds.top>innerHeight)return;
 const duration=category==='loop'?2.5:1;
 const v=grid.dataset.stopped==="true" ? .5 : Math.min(1,(now%2100)/1500);
 if(grid.dataset.stopped==="true"&&grid.firstChild?.dataset.drawn)return;
 for(const tile of grid.children){tile.dataset.drawn="1";
  const l={im:small,size:68,angle:0,x:.5,y:.5,duration:1,delay:0,repeat:false,[category]:tile.dataset.value};
  const ctx=tile.firstChild.getContext('2d');ctx.clearRect(0,0,144,84);
  const time=category==='exit'?2+v:category==='enter'?v:v*duration;
  paintLayer(ctx,small,pose(l,144,84,time/3,false,3));
 }
}
function gallery(l,controls){
 const panel=document.createElement('div'),tabs=document.createElement('div'),grid=document.createElement('div');
 panel.className='templates';tabs.className='phases';grid.id='tiles';
 const title=document.createElement('h3');title.textContent='動きのテンプレート';
 const note=document.createElement('p');note.textContent='画像をタップして適用。見本は比較用の速さです。';
 const scale=128/Math.max(l.im.width,l.im.height);
 small.width=Math.max(1,Math.round(l.im.width*scale));small.height=Math.max(1,Math.round(l.im.height*scale));
 small.getContext('2d').drawImage(l.im,0,0,small.width,small.height);
 const jump=document.createElement('button');jump.textContent='盤面で再生';jump.onclick=()=>{replay();el('screen').scrollIntoView({block:'center'})};
 const stop=document.createElement('button');let stopped=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function toggle(){grid.dataset.stopped=String(stopped);stop.textContent=stopped?'見本を再生':'見本を停止'}
 stop.onclick=()=>{stopped=!stopped;toggle()};toggle();
 const actions=document.createElement('div');actions.className='tools';actions.append(jump,stop);
 panel.append(title,note,tabs,grid,actions);el('properties').before(panel);
 function mark(){
  for(const tile of grid.children)tile.setAttribute('aria-pressed',tile.dataset.value===l[category]);
 }
 function show(k){
  category=k;grid.replaceChildren();
  for(const tab of tabs.children)tab.setAttribute('aria-pressed',tab.dataset.phase===k);
  for(const opt of controls[k].options){
   const tile=document.createElement('button'),cv=document.createElement('canvas');
   cv.width=144;cv.height=84;tile.dataset.value=opt.value;
   tile.append(cv,document.createTextNode(opt.text));
   tile.onclick=()=>{controls[k].value=l[k]=opt.value;mark();replay();animateTiles(performance.now())};
   grid.append(tile);
  }
  mark();animateTiles(performance.now());
 }
 for(const [k,s] of Object.entries(controls)){
  const tab=document.createElement('button');tab.textContent=s.getAttribute('aria-label');tab.dataset.phase=k;
  tab.onclick=()=>show(k);tabs.append(tab);
  s.onchange=()=>{l[k]=s.value;replay();show(k)};
 }
 show(category);
}
function edit(){document.querySelector('.templates')?.remove();const controls={};const rail=el('rail'),p=el('properties');rail.replaceChildren();p.replaceChildren();el('edit').hidden=!selected;for(const l of items){const b=document.createElement('button');b.textContent=l.name;b.setAttribute('aria-pressed',l===selected);b.onclick=()=>{selected=l;edit();arrange()};rail.append(b)}if(!selected)return;
 const l=selected;el('up').disabled=items.at(-1)===l;el('down').disabled=items[0]===l;
 function field(title,key,min,max,step,scale=1){const wrap=document.createElement('label'),inp=document.createElement('input'),v=document.createElement('span');inp.setAttribute('aria-label',title);wrap.append(title,' ',v,inp);Object.assign(inp,{type:'range',min,max,step,value:l[key]*scale});v.textContent=inp.value;inp.oninput=()=>{l[key]=+inp.value/scale;v.textContent=inp.value;if(['duration','delay'].includes(key))replay();else arrange()};p.append(wrap)}
 field('横位置 (%)','x',0,100,1,100);field('縦位置 (%)','y',0,100,1,100);field('大きさ (%)','size',3,200,1);field('回転 (°)','angle',-180,180,1);
 for(const [k,title] of [['enter','登場'],['loop','強調'],['exit','退場']]){const w=document.createElement('label'),s=document.createElement('select');s.setAttribute('aria-label',title);w.append(title,s);for(const [id,name] of Object.entries({'':'なし',...effects[k]}))s.add(new Option(name,id));s.value=l[k];controls[k]=s;p.append(w)}gallery(l,controls);
 field('動作時間 (秒)','duration',.15,1,.05);field('開始の遅延 (秒)','delay',0,3,.05);const box=document.createElement('input'),lab=document.createElement('label');box.type='checkbox';box.checked=l.repeat;box.onchange=()=>{l.repeat=box.checked;replay()};lab.append(box,' 強調を繰り返す');p.append(lab)}
el('layout').onclick=arrange;for(const [id,d] of [['up',1],['down',-1]])el(id).onclick=()=>{const i=items.indexOf(selected);if(items[i+d]){items.splice(i,1);items.splice(i+d,0,selected);edit();arrange()}};
el('remove').onclick=()=>{if(selected){items.splice(items.indexOf(selected),1);URL.revokeObjectURL(selected.im.src);selected=items.at(-1);edit();if(selected)arrange();else replay()}};
el('upload').onchange=async e=>{const files=[...e.target.files];e.target.value='';reading=true;el('save').disabled=true;let failed=0;for(const f of files){let url;try{if(items.length>=16||f.size>20e6||!/^image\/(png|jpeg|webp)$/.test(f.type))throw 0;url=URL.createObjectURL(f);const im=new Image();im.src=url;await im.decode();if(im.naturalWidth*im.naturalHeight>20e6)throw 0;selected={id:++serial,name:f.name,im,x:.5,y:.5,angle:0,size:40,enter:'',loop:'',exit:'',duration:.4,delay:0,repeat:true};items.push(selected)}catch{if(url)URL.revokeObjectURL(url);failed++}}
 reading=false;el('save').disabled=busy;edit();if(selected)arrange();el('status').textContent=failed?'一部の画像を追加できませんでした（最大16枚・各20 MB／2000万画素）。':''};
function point(e){const r=c.getBoundingClientRect(),s=Math.min(r.width/c.width,r.height/c.height),w=c.width*s,h=c.height*s;return [(e.clientX-r.left-(r.width-w)/2)/w,(e.clientY-r.top-(r.height-h)/2)/h]}
let drag=null;c.onpointerdown=e=>{if(!layout||!e.isPrimary)return;const [x,y]=point(e);for(const l of [...items].reverse()){const p=pose(l,c.width,c.height,t,true,scene.seconds),dx=x*c.width-p.x,dy=y*c.height-p.y,co=Math.cos(p.r),si=Math.sin(p.r);if(Math.abs(dx*co+dy*si)<=p.w/2&&Math.abs(-dx*si+dy*co)<=p.h/2){selected=l;drag=[e.pointerId,l.x-x,l.y-y];c.setPointerCapture(e.pointerId);edit();draw();break}}};c.onpointermove=e=>{if(drag?.[0]!==e.pointerId)return;const [x,y]=point(e);selected.x=limit(x+drag[1]);selected.y=limit(y+drag[2]);draw()};c.onlostpointercapture=()=>{drag=null;edit()};
el('save').onclick=async()=>{if(busy||reading)return;busy=true;el('save').disabled=true;const snap={...scene},ls=items.map(l=>({...l}));try{const blob=await exportBoard(snap,ls,(i,n)=>el('status').textContent='書き出し中 '+i+' / '+n);const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download='ccfolia_'+snap.kind+'_'+snap.edge+'.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);el('status').textContent='書き出しました（'+(blob.size/1e6).toFixed(2)+' MB）。'}catch{el('status').textContent='書き出せませんでした。長辺サイズを小さくしてお試しください。'}finally{busy=false;el('save').disabled=reading}};
refresh();draw();requestAnimationFrame(tick);
