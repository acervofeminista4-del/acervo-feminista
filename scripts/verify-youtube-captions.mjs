import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const root=process.cwd();
const {mountYoutubeCaptions}=await import(root+'/client/youtube-captions.js');
const {parseSubtitle,subtitleCues}=await import(root+'/client/subtitle-format.js');
const vtt=fs.readFileSync(root+'/public/legendas/lyon-pt.vtt','utf8');
const cues=subtitleCues(parseSubtitle(vtt));assert.equal(cues.length,565);assert.equal(cues.at(-1).end,2755.05);
console.log('PASS WebVTT: 565 cues through 45:55.050.');
class Element {
 constructor(tag){this.tagName=tag;this.children=[];this.style={};this.textContent='';this.attrs={};}
 append(...nodes){this.children.push(...nodes);}
 setAttribute(k,v){this.attrs[k]=v;}
 remove(){}
}
globalThis.document={createElement:t=>new Element(t),head:new Element('head')};
globalThis.location={origin:'https://preview.test'};
let current=0,events,destroyed=0,instances=0,tick;
const realSetInterval=globalThis.setInterval, realClearInterval=globalThis.clearInterval;
globalThis.setInterval=fn=>{tick=fn;return 5;};
globalThis.clearInterval=()=>{tick=null;};
globalThis.window={YT:{Player:class {constructor(iframe,opts){events=opts.events;instances++;}getCurrentTime(){return current;}destroy(){destroyed++;}}}};
let signal;
globalThis.fetch=async (url,opts)=>{signal=opts.signal;return {ok:true,text:async()=>vtt};};
const item={title:'As prostitutas de Lyon falam',subtitles:[{lang:'pt',src:'/legendas/lyon-pt.vtt'}]};
const settle=()=>new Promise(resolve=>setImmediate(resolve));
const wrap=new Element('div');const dispose=mountYoutubeCaptions(wrap,item,'https://www.youtube-nocookie.com/embed/HKFy8FT7djM');
await settle();events.onReady();
const [iframe,caption,controls,status]=wrap.children;
assert.equal(new URL(iframe.src).searchParams.get('enablejsapi'),'1');
assert.equal(new URL(iframe.src).searchParams.get('origin'),location.origin);
assert.equal(caption.textContent,cues[0].text);
current=5;tick();assert.equal(caption.textContent,cues[1].text);
current=40;tick();assert.equal(caption.textContent,'');
current=1000;tick();const cue=cues.filter(c=>c.start<=1000&&c.end>1000).map(c=>c.text).join('\n');assert.equal(caption.textContent,cue);
const select=controls.children[0].children[0];select.value='off';select.onchange();assert.equal(caption.textContent,'');
select.value='pt';select.onchange();assert.equal(caption.textContent,cue);
current=2754;tick();assert.equal(caption.textContent,'Não vou.');
current=2755.05;tick();assert.equal(caption.textContent,'');
assert.equal(controls.children[2].href,'/legendas/lyon-pt.vtt');
assert.equal(caption.attrs['aria-live'],undefined);
current=0;tick();assert.equal(caption.textContent,cues[0].text);
events.onError();assert.equal(caption.textContent,'');events.onStateChange();assert.equal(caption.textContent,'','Errors must not restore stale captions');
dispose();assert.equal(destroyed,1);assert.equal(tick,null);assert.equal(signal.aborted,true);
console.log('PASS synchronization: start/end boundaries, time jumps, gaps, last cue, off/on, fallback link and disposal.');
const wrap2=new Element('div');globalThis.fetch=async()=>({ok:false});const dispose2=mountYoutubeCaptions(wrap2,item,'https://www.youtube-nocookie.com/embed/HKFy8FT7djM');await settle();assert.match(wrap2.children[3].textContent,/Não foi possível carregar o arquivo/);dispose2();
let resolveText;globalThis.fetch=async()=>({ok:true,text:()=>new Promise(r=>resolveText=r)});
const wrap3=new Element('div');const dispose3=mountYoutubeCaptions(wrap3,item,'https://www.youtube-nocookie.com/embed/HKFy8FT7djM');await settle();const before=instances;dispose3();resolveText(vtt);await settle();assert.equal(instances,before);
console.log('PASS failed download and cancellation during async loading.');
globalThis.setInterval=realSetInterval;globalThis.clearInterval=realClearInterval;
let html=fs.readFileSync(root+'/public/index.html','utf8');
let script=html.match(/<script id="acervo-audiovisual-script">([\s\S]*?)<\/script>/)[1];new vm.Script(script);
script=script.replace(/\}\)\(\);\s*$/, 'globalThis.api={read,setCloud(v){cloudItems=v}};})();');
const context={URL,location,document:{getElementById:()=>null,addEventListener(){}},window:{}};vm.createContext(context);vm.runInContext(script,context);
const api=context.api;assert.equal(api.read()[1].subtitles[0].src,'/legendas/lyon-pt.vtt');
api.setCloud([{url:'https://youtu.be/HKFy8FT7djM',title:'Managed',subtitles:[{lang:'en',src:'/en.vtt'}]}]);let items=api.read();assert.equal(items.length,2);assert.equal(items[1].subtitles.length,2);assert.equal(items[1].title,'Managed');
api.setCloud([{url:'https://youtu.be/HKFy8FT7djM',subtitles:[{lang:'pt',src:'/managed.vtt'}]}]);assert.equal(api.read()[1].subtitles[0].src,'/managed.vtt');
console.log('PASS catalog fallback, duplicate prevention and preservation of managed captions.');
