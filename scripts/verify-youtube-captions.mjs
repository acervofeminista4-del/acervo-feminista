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
 constructor(tag){this.tagName=tag;this.children=[];this.style={setProperty(k,v){this[k]=v;},removeProperty(k){delete this[k];}};this.textContent='';this.attrs={};this.listeners={};this.classes=new Set();this.classList={add:(...names)=>names.forEach(n=>this.classes.add(n)),remove:(...names)=>names.forEach(n=>this.classes.delete(n))};}
 addEventListener(k,fn){this.listeners[k]=fn;}
 removeEventListener(k,fn){if(this.listeners[k]===fn)delete this.listeners[k];}
 append(...nodes){this.children.push(...nodes);}
 setAttribute(k,v){this.attrs[k]=v;}
 remove(){}
}
globalThis.document=new Element('document');document.createElement=t=>new Element(t);document.head=new Element('head');document.getElementById=id=>document.head.children.find(e=>e.id===id);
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
const [stage,controls,status]=wrap.children;
const [iframe,caption]=stage.children;
assert.equal(new URL(iframe.src).searchParams.get('enablejsapi'),'1');
assert.equal(new URL(iframe.src).searchParams.get('fs'),'0');
assert.equal(stage.className,'av-youtube-stage');
assert.equal(wrap.style['--caption-bottom'],'24%');
const position=controls.children[3].children[0];
position.value='35';position.oninput();assert.equal(wrap.style['--caption-bottom'],'35%');
let fullscreenRequests=0;
wrap.requestFullscreen=async()=>{fullscreenRequests++;document.fullscreenElement=wrap;document.listeners.fullscreenchange();};
document.exitFullscreen=async()=>{document.fullscreenElement=null;document.listeners.fullscreenchange();};
const fullscreen=controls.children[1];
await fullscreen.onclick();assert.equal(fullscreenRequests,1);assert.equal(document.fullscreenElement,wrap);assert.equal(fullscreen.textContent,'Sair da tela cheia');
assert.ok(wrap.classes.has('av-youtube-tools-visible'));
await fullscreen.onclick();assert.equal(document.fullscreenElement,null);assert.equal(fullscreen.textContent,'Tela cheia com legendas');
wrap.requestFullscreen=async()=>{throw new Error('Denied');};
await fullscreen.onclick();assert.match(status.textContent,/Tela cheia indisponível/);
wrap.requestFullscreen=undefined;await fullscreen.onclick();assert.match(status.textContent,/Tela cheia indisponível/);
console.log('PASS fullscreen: only the player expands, native iframe button disabled, adjustable overlay, exit and unavailable/rejected fallback.');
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
dispose();assert.equal(destroyed,1);assert.equal(tick,null);assert.equal(signal.aborted,true);assert.equal(document.listeners.fullscreenchange,undefined);assert.equal(wrap.listeners.pointermove,undefined);assert.equal(wrap.style['--caption-bottom'],undefined);
console.log('PASS synchronization: start/end boundaries, time jumps, gaps, last cue, off/on, fallback link and disposal.');
const wrap2=new Element('div');globalThis.fetch=async()=>({ok:false});const dispose2=mountYoutubeCaptions(wrap2,item,'https://www.youtube-nocookie.com/embed/HKFy8FT7djM');await settle();assert.match(wrap2.children[2].textContent,/Não foi possível carregar o arquivo/);dispose2();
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

const expectedPoster='https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR81utcrePUdzDz3dMoxXTUn4QFnxd1csUso1ucuHEwYg&s';
api.setCloud([]);assert.equal(api.read()[1].poster,expectedPoster);
api.setCloud([{url:'https://youtu.be/HKFy8FT7djM',poster:''}]);assert.equal(api.read()[1].poster,expectedPoster);
api.setCloud([{url:'https://youtu.be/HKFy8FT7djM',poster:'/custom.jpg'}]);assert.equal(api.read()[1].poster,'/custom.jpg');
console.log('PASS Lyon cover: fallback, empty managed cover and administrative override.');
