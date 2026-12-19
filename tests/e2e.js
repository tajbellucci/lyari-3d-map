const {JSDOM}=require('jsdom');const fs=require('fs');const vm=require('vm');const R=require('path').join(__dirname,'..')+'/';
const EXEC='https://script.google.com/macros/s/TEST/exec';
// ---- Sheet script mock ----
let rows=[['h']];const cache={};
const sh={getLastRow:()=>rows.length,appendRow:r=>rows.push(r),setFrozenRows(){},getRange:(r,c,n,m)=>({getValues:()=>rows.slice(r-1,r-1+n).map(x=>x.slice(c-1,c-1+m))})};
const ctx={SpreadsheetApp:{getActiveSpreadsheet:()=>({getSheetByName:()=>sh})},ContentService:{createTextOutput:t=>({setMimeType:()=>t}),MimeType:{JSON:1}},CacheService:{getScriptCache:()=>({get:k=>cache[k],put:(k,v)=>cache[k]=v})},LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},Utilities:{formatDate:d=>d.toISOString().slice(0,10)},DriveApp:{},JSON,Date,Math,String,parseInt,Object};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(R+'apps-script/Code.gs','utf8'),ctx);
const SNAP={ok:true,days:365,totals:{water:7,sewerage:2,electricity:4,fixed:1},areas:[],streets:[]};
function fakeFetch(u,o){ if(String(u)==='data.json') return Promise.resolve({json:()=>Promise.resolve(SNAP)});
  if(!String(u).startsWith(EXEC)) return Promise.reject(new Error('blocked '+u));
  const out = o&&o.method==='POST' ? ctx.doPost({postData:{contents:o.body}}) : ctx.doGet({parameter:Object.fromEntries(new URL(u).searchParams)});
  return Promise.resolve({json:()=>Promise.resolve(JSON.parse(out))}); }
const cfg=u=>fs.readFileSync(R+'config.js','utf8').replace(/REPORTS_URL: "[^"]*"/,'REPORTS_URL: "'+u+'", SCRIPT_TIMEOUT_MS: 5');
const inline=f=>'<script>'+fs.readFileSync(R+f,'utf8')+'</script>';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const check=(name,cond)=>{cond?ok++:bad++;console.log((cond?'PASS ':'FAIL ')+name)};
// ---- report page ----
function report(dev){
  const html=fs.readFileSync(R+'report/index.html','utf8').replace(/<script src="\.\.\/config\.js[^"]*"><\/script>/,'<script>'+cfg(EXEC)+'</script>').replace('<script src="../mohallas.js"></script>',inline('mohallas.js'));
  const dom=new JSDOM(html,{runScripts:'dangerously',url:'https://tajbellucci.github.io/lyari-3d-map/report/?ref=map',beforeParse(w){w.scrollTo=()=>{};w.fetch=fakeFetch;w.localStorage.setItem('lom-device',dev);}});
  return dom.window.document;
}
async function sendReport(dev,issue,areaIdx,street){
  const d=report(dev);
  d.querySelector('[data-issue="'+issue+'"]').click(); d.querySelectorAll('#dur-grid button')[1].click();
  d.querySelectorAll('#area-grid button')[areaIdx].click(); d.getElementById('street').value=street||'';
  d.getElementById('consent').checked=true; d.getElementById('send').click(); await wait(30);
  return d.getElementById('s4').classList.contains('on');
}
async function funnelChecks(){
  const d=report('funnel-dev');
  check('report page: no bill question',!d.querySelector('[data-paid]')&&!d.body.textContent.includes('بل ادا'));
  check('report page: no link to the map',![...d.querySelectorAll('a')].some(a=>a.getAttribute('href')==='../'));
  const pr=d.getElementById('proof');
  check('report page: video preview with views sits under the report buttons',!pr.hidden&&pr.textContent.includes('1 لاکھ 40 ہزار')&&pr.parentElement.id==='s1'&&pr.previousElementSibling.className==='fixed-link');
  check('report page: preview uses Facebook embed of the reel',(pr.querySelector('iframe')||{}).src&&pr.querySelector('iframe').src.startsWith('https://www.facebook.com/plugins/video.php?href=https%3A%2F%2Fwww.facebook.com%2Freel%2F1650933479843048'));
  check('thank-you: electricity video link listed',[...d.querySelectorAll('#video-list a')].some(a=>a.href.includes('facebook.com/share/v/1ATtqUbo13')));
  check('thank-you: empty water video link is hidden',d.querySelectorAll('#video-list a').length===1);
  const wa=decodeURIComponent(d.getElementById('wa-share').getAttribute('href'));
  check('WhatsApp share carries the video and a tagged report link',wa.includes('facebook.com/share/v/1ATtqUbo13')&&wa.includes('report/?ref=wa-share'));
}
// ---- map page with a stub map library ----
function stubML(w,log){
  class Map{constructor(o){this.o=o;this.h={};this.src={};this.layers=[];log.map=this;setTimeout(()=>this.fire('load'),5)}
    on(ev,a,b){const f=b||a;(this.h[ev]=this.h[ev]||[]).push(f)} once(ev,f){this.on(ev,f)} fire(ev){(this.h[ev]||[]).forEach(f=>f({}))}
    addControl(){} getStyle(){return {sources:{om:{type:'vector'}},layers:[{id:'label',type:'symbol',layout:{'text-field':'x'}}].concat(this.layers)}}
    setLayoutProperty(id,k,v){log.labels=JSON.stringify(v)} addSource(id,s){this.src[id]={data:s.data,setData:d=>{this.src[id].data=d}}} getSource(id){return this.src[id]}
    addLayer(l){this.layers.push(l)} flyTo(o){log.fly=o} getCanvas(){return {style:{}}} loaded(){return true}}
  class Marker{constructor(o){log.markers=(log.markers||0)+1} setLngLat(){return this} addTo(){return this}}
  class Popup{setLngLat(){return this} setHTML(){return this} addTo(){return this}}
  w.maplibregl={Map,Marker,Popup,NavigationControl:class{}};
}
function stubL(w,log){
  const mk=()=>{const o={addTo(){return o},on(ev,f){if(ev==='click')o.click=f;return o},bindTooltip(){return o},bindPopup(){return o},remove(){},setView(){return o},flyTo(a,z){log.fly={center:a,zoom:z};return o}};return o;};
  w.L={map(){log.flat=true;return mk()},tileLayer(){return mk()},divIcon(){return {}},marker(){log.lmarkers=(log.lmarkers||0)+1;const m=mk();(log.lm=log.lm||[]).push(m);return m},circleMarker(){log.circles=(log.circles||0)+1;return mk()},layerGroup(){return mk()}};
}
function mapPage(url,{qs='',noLib=false,lang,flatLib=false,snap=false}={}){
  const log={};
  let c=cfg(url); if(snap) c=c.replace('SNAPSHOT_DATE: ""','SNAPSHOT_DATE: "2027-01-20"').replace('SNAPSHOT_DATA: ""','SNAPSHOT_DATA: "data.json"');
  let html=fs.readFileSync(R+'index.html','utf8').replace(/<script src="config\.js[^"]*"><\/script>/,'<script>'+c+'</script>')
    .replace('<script src="mohallas.js"></script>',inline('mohallas.js')).replace(/<script src="issues-data.js[^"]*"><\/script>/,inline('issues-data.js'))
    .replace(/<script src="https:\/\/unpkg[^>]*><\/script>/,'').replace(/<script src="app.js[^"]*"><\/script>/,inline('app.js'));
  const errs=[];
  const dom=new JSDOM(html,{runScripts:'dangerously',url:'https://tajbellucci.github.io/lyari-3d-map/'+qs,beforeParse(w){w.HTMLCanvasElement.prototype.getContext=()=>null;w.fetch=fakeFetch;if(!noLib)stubML(w,log);if(flatLib)stubL(w,log);if(lang)w.localStorage.setItem('lom-lang',lang);w.addEventListener('error',e=>errs.push(e.message));}});
  dom.virtualConsole.on('jsdomError',e=>{const m=String(e.message||e);if(!/getContext/.test(m))errs.push(m)});
  return {d:dom.window.document,w:dom.window,log,errs};
}
(async()=>{
  // 1. before the Sheet is connected
  let p=mapPage('');await wait(30);
  check('no errors, not connected',p.errs.length===0);
  check('says reports open soon',p.d.getElementById('counts-note').textContent.includes('جلد'));
  check('report button goes to report page with ref=map',p.d.getElementById('report-link').getAttribute('href')==='report/?ref=map');
  check('12 numbered issue markers',p.log.markers===12);
  check('Urdu by default, right to left',p.d.documentElement.dir==='rtl');
  // 2. residents send reports through the real report page
  const sent=[];
  await funnelChecks();
  for(let i=0;i<3;i++) sent.push(await sendReport('w'+i,'water',10,'masjid wali gali'));   // Chakiwara, landmark
  for(let i=0;i<2;i++) sent.push(await sendReport('e'+i,'electricity',4,''));              // Baghdadi, no street
  sent.push(await sendReport('s0','sewerage',0,''));                                        // Agra Taj (no dot yet)
  check('6 reports sent and thanked',sent.every(Boolean)&&rows.length===7);
  // 3. map reads them back
  p=mapPage(EXEC);await wait(40);
  const d=p.d;
  check('no errors, connected',p.errs.length===0);
  check('water count 3',d.getElementById('c-water').textContent==='3');
  check('power count 2',d.getElementById('c-electricity').textContent==='2');
  check('sewerage count 1',d.getElementById('c-sewerage').textContent==='1');
  const gj=p.log.map.src['lom-reports']&&p.log.map.src['lom-reports'].data;
  check('dots drawn for areas with a map point (2)',gj&&gj.features.length===2);
  d.querySelector('[data-tab="areas"]').click();
  const areaText=d.getElementById('list').textContent;
  check('area list shows the landmark street at 3 reports',areaText.includes('masjid wali gali'));
  check('no bill question, so no bill line in the area list',!areaText.includes('بل ادا'));
  check('area without a dot still listed and counted',/آگرہ تاج[\s\S]*گٹر 1/.test(areaText));
  d.querySelector('[data-area="chakiwara"]').click();
  check('tapping an area moves the map',p.log.fly&&p.log.fly.zoom===16);
  d.querySelector('[data-tab="issues"]').click();
  check('issue list has 12 rows',d.querySelectorAll('#list [data-issue]').length===12);
  d.querySelector('[data-issue="1"]').click();
  const sheet=d.getElementById('sheet-body').textContent;
  check('issue sheet opens with clean Urdu summary',!d.getElementById('sheet').hidden&&sheet.includes('روزانہ 14 سے 16 گھنٹے'));
  check('issue sheet has who is responsible and sources',sheet.includes('کون ذمہ دار ہے')&&d.querySelectorAll('#sheet-body a[href^="https"]').length>=1);
  d.querySelector('[data-close]').click(); check('sheet closes',d.getElementById('sheet').hidden);
  d.getElementById('lang').click();
  check('English switch works',d.documentElement.dir==='ltr'&&d.getElementById('c-water').previousElementSibling.textContent==='Water'&&d.querySelector('#list [data-issue]').textContent.includes('WATER'));
  d.getElementById('about-btn').click();
  check('about sheet in English',d.getElementById('sheet-body').textContent.includes('What is Lyari Open Map'));
  // 4. other modes
  p=mapPage('',{qs:'?demo=1'});await wait(30);
  check('demo mode shows its sample banner',!p.d.getElementById('demo-banner').hidden&&+p.d.getElementById('c-water').textContent>0);
  p=mapPage(EXEC,{noLib:true,flatLib:true});await wait(40);
  check('no 3D support: flat map opens instead',p.log.flat&&p.d.getElementById('map-fail').hidden&&p.errs.length===0);
  check('flat map: 12 issue markers',p.log.lmarkers===12);
  check('flat map: report dots for areas with a point',p.log.circles===2);
  p.log.lm[0].click(); check('flat map: tapping a marker opens the issue',!p.d.getElementById('sheet').hidden);
  p.d.querySelector('[data-close]').click();
  p.d.querySelector('[data-tab="areas"]').click(); p.d.querySelector('[data-area="chakiwara"]').click();
  check('flat map: tapping an area moves the map',p.log.fly&&p.log.fly.zoom===17);
  p=mapPage('',{noLib:true});await wait(60);
  check('no map library at all: message shows and lists still work',!p.d.getElementById('map-fail').hidden&&p.errs.length===0);
  p.d.querySelector('[data-tab="issues"]').click(); check('...issue list renders',p.d.querySelectorAll('#list [data-issue]').length===12);
  p=mapPage(EXEC,{qs:'?lang=en&ref=tiktok'});await wait(30);
  check('?lang=en opens in English',p.d.documentElement.lang==='en');
  check('?ref=tiktok passes to the report link',p.d.getElementById('report-link').getAttribute('href')==='report/?ref=tiktok');
  p=mapPage('https://script.google.com/macros/s/DOWN/exec');await wait(30);
  check('Sheet unreachable: shows try-later note',p.d.getElementById('counts-note').textContent.includes('دوبارہ'));
  p=mapPage('',{snap:true});await wait(30);
  check('frozen copy: banner shows the date',!p.d.getElementById('demo-banner').hidden&&p.d.getElementById('demo-banner').textContent.includes('2027-01-20'));
  check('frozen copy: totals come from the saved file',p.d.getElementById('c-water').textContent==='7'&&p.errs.length===0);
  check('frozen copy: report button goes to the live report page',p.d.getElementById('report-link').getAttribute('href')==='https://tajbellucci.github.io/lyari-3d-map/report/?ref=snapshot');
  console.log('\n'+ok+' passed, '+bad+' failed');
})();
