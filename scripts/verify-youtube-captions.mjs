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
 replaceChildren(...nodes){this.children=nodes;}
 remove(){}
}
globalThis.document=new Element('document');document.createElement=t=>new Element(t);document.head=new Element('head');document.getElementById=id=>document.head.children.find(e=>e.id===id);
globalThis.location={origin:'https://preview.test'};
let playbackRate=1,requestedRate=null,supportedRates=[0.5,1,1.5,2];
let current=0,events,destroyed=0,instances=0,tick;
const realSetInterval=globalThis.setInterval, realClearInterval=globalThis.clearInterval;
globalThis.setInterval=fn=>{tick=fn;return 5;};
globalThis.clearInterval=()=>{tick=null;};
globalThis.window={YT:{Player:class {constructor(iframe,opts){events=opts.events;instances++;}getCurrentTime(){return current;}getAvailablePlaybackRates(){return supportedRates;}getPlaybackRate(){return playbackRate;}setPlaybackRate(value){requestedRate=value;}destroy(){destroyed++;}}}};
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
const rate=controls.children[4].children[0];
assert.deepEqual(rate.children.map(o=>o.value),['0.5','1','1.5','2']);assert.equal(rate.value,'1');assert.equal(rate.disabled,false);
rate.value='2';rate.onchange();assert.equal(requestedRate,2);assert.equal(rate.value,'1','Do not display an unconfirmed speed');
playbackRate=2;events.onPlaybackRateChange();assert.equal(rate.value,'2');
current=5;tick();assert.equal(caption.textContent,cues[1].text,'Captions still use media time at 2x');
playbackRate=1.5;events.onPlaybackRateChange();assert.equal(rate.value,'1.5','Changes in native YouTube settings sync to selector');
current=1000;tick();
const select=controls.children[0].children[0];select.value='off';select.onchange();assert.equal(caption.textContent,'');
select.value='pt';select.onchange();assert.equal(caption.textContent,cue);
current=2754;tick();assert.equal(caption.textContent,'Não vou.');
current=2755.05;tick();assert.equal(caption.textContent,'');
assert.equal(controls.children[2].href,'/legendas/lyon-pt.vtt');
assert.equal(caption.attrs['aria-live'],undefined);
current=0;tick();assert.equal(caption.textContent,cues[0].text);
events.onError();assert.equal(rate.disabled,true);assert.equal(caption.textContent,'');events.onStateChange();assert.equal(caption.textContent,'','Errors must not restore stale captions');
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
api.setCloud([{url:'https://youtu.be/HKFy8FT7djM',title:'Managed',subtitles:[{lang:'en',src:'/en.vtt'}]}]);let items=api.read();assert.equal(items.length,4);assert.equal(items[1].subtitles.length,2);assert.equal(items[1].title,'Managed');
api.setCloud([{url:'https://youtu.be/HKFy8FT7djM',subtitles:[{lang:'pt',src:'/managed.vtt'}]}]);assert.equal(api.read()[1].subtitles[0].src,'/managed.vtt');
console.log('PASS catalog fallback, duplicate prevention and preservation of managed captions.');

const expectedPoster='https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR81utcrePUdzDz3dMoxXTUn4QFnxd1csUso1ucuHEwYg&s';
api.setCloud([]);assert.equal(api.read()[1].poster,expectedPoster);
api.setCloud([{url:'https://youtu.be/HKFy8FT7djM',poster:''}]);assert.equal(api.read()[1].poster,expectedPoster);
api.setCloud([{url:'https://youtu.be/HKFy8FT7djM',poster:'/custom.jpg'}]);assert.equal(api.read()[1].poster,'/custom.jpg');
console.log('PASS Lyon cover: fallback, empty managed cover and administrative override.');

let fetchCount=0;globalThis.fetch=async()=>{fetchCount++;throw Error('Unexpected subtitle fetch');};
supportedRates=[1];playbackRate=1;
globalThis.setInterval=fn=>{tick=fn;return 5;};globalThis.clearInterval=()=>{tick=null;};
const noSubs=new Element('div');const disposeNoSubs=mountYoutubeCaptions(noSubs,{title:'Video sem legenda'},'https://www.youtube-nocookie.com/embed/abcdefghijk');await settle();events.onReady();
assert.equal(fetchCount,0);assert.equal(noSubs.children[0].children[1].hidden,true);
assert.equal(noSubs.children[1].children[0].hidden,true);assert.equal(noSubs.children[1].children[4].children[0].disabled,true);
disposeNoSubs();
console.log('PASS YouTube speed: supported rates only, confirmed speed, native changes, captions at 2x, errors and video without subtitles.');

api.setCloud([]);let protest=api.read().find(x=>x.url.includes('mjhGYeKHkbQ'));assert.equal(protest.category,'Registros de Manifestações');assert.equal(protest.language,'Espanhol');
api.setCloud([{url:'https://youtu.be/mjhGYeKHkbQ',title:'Título administrativo',poster:'/capa.jpg'}]);
const protests=api.read().filter(x=>x.url.includes('mjhGYeKHkbQ'));assert.equal(protests.length,1);assert.equal(protests[0].poster,'/assets/audiovisual/un-violador-en-tu-camino.png');assert.equal(protests[0].category,'Registros de Manifestações');
console.log('PASS protest video: requested URL/category and no duplicate for managed YouTube link.');

assert.match(html,/\.nf-card\{[^}]*aspect-ratio:2\/3/);assert.match(html,/\.nf-card img\{[^}]*object-fit:cover/);
console.log('PASS protest cover: supplied local image, vertical 2:3 card, full-frame cover fit.');


// Supplied Amanda Palha artwork applies only to this production, without catalog writes.
const amandaPoster='/assets/audiovisual/amanda-palha-fim-da-familia-16-9.png';
const amanda={key:'av-amanda',title:'O movimento LGBT e o fim da família | AMANDA PALHA',category:'Seminário',url:'https://example.invalid/amanda.mp4',poster:'/old.png',subtitles:[{lang:'pt',src:'/keep.vtt'}]};
for(const title of [amanda.title,amanda.title+' · Seminário']){
 const original={...amanda,title};api.setCloud([original]);const found=api.read().find(x=>x.key===original.key);
 assert.equal(found.poster,amandaPoster);assert.equal(found.posterAspect,'16/9');
 assert.equal(found.category,original.category);assert.equal(found.url,original.url);
 assert.equal(found.subtitles,original.subtitles);assert.equal(original.poster,'/old.png');
}
for(const title of ['Outra palestra | AMANDA PALHA','O movimento LGBT e o fim da família | Outra autora']){
 const original={...amanda,title};api.setCloud([original]);assert.equal(api.read().find(x=>x.key===original.key),original);
}
const artwork=fs.readFileSync(root+'/public'+amandaPoster);
assert.equal(artwork.readUInt32BE(16),1280);assert.equal(artwork.readUInt32BE(20),720);
console.log('PASS Amanda Palha: exact title/suffix matching, 16:9 artwork with complete foreground, category/video/subtitles preserved, no source mutation or new catalog record.');


// Exercise the real card renderer: only Amanda's card receives widescreen geometry.
const cardContext=vm.createContext({
 document:{createElement:tag=>new Element(tag),createTextNode:text=>({textContent:text})},
 el:(tag,cls,text)=>{const e=new Element(tag);e.className=cls;e.textContent=text;return e;},
 icon:()=>new Element('i'),catOf:item=>item.category,playAndFocus(){},
});
vm.runInContext(html.slice(html.indexOf(' function makeCard('),html.indexOf(' function makeRow('))+';globalThis.card=makeCard;',cardContext);
api.setCloud([amanda]);const widescreen=api.read().find(x=>x.key===amanda.key);
assert.equal(cardContext.card(widescreen,0).attrs.style,'aspect-ratio:16/9;width:min(80vw,28rem);align-self:flex-start');
assert.equal(cardContext.card({...amanda,posterAspect:undefined},0).attrs.style,undefined);
console.log('PASS Amanda card: actual renderer uses responsive 16:9 only for this production, all other cards retain default geometry.');


// Núbia's existing image and video are retained; only this exact video's framing changes.
const nubiaUrl='https://www.youtube.com/watch?v=TQa0La1YlFw';
for(const url of [nubiaUrl,'youtube.com/watch?v=TQa0La1YlFw','https://youtu.be/TQa0La1YlFw','https://www.youtube.com/embed/TQa0La1YlFw','https://www.youtube.com/shorts/TQa0La1YlFw']){
 const original={key:'nubia',title:'Movimento Feminista Negro no Brasil | Núbia Moreira',category:'Palestras & Debates',url,poster:'/existing-nubia.jpg',subtitles:[{lang:'pt',src:'/keep.vtt'}]};
 api.setCloud([original]);const found=api.read().find(item=>item.key==='nubia');
 assert.equal(found.posterAspect,'16/9');assert.equal(found.posterFit,'contain');
 assert.equal(found.poster,'/assets/audiovisual/nubia-moreira-movimento-feminista-negro-16-9.png');assert.equal(found.url,url);assert.equal(found.category,original.category);assert.equal(found.subtitles,original.subtitles);
 assert.equal(original.posterAspect,undefined);
 const card=cardContext.card(found,0);assert.equal(card.attrs.style,'aspect-ratio:16/9;width:min(80vw,28rem);align-self:flex-start');
 assert.equal(card.children[0].attrs.style,'object-fit:contain;background:#000');assert.equal(card.children[0].src,'/assets/audiovisual/nubia-moreira-movimento-feminista-negro-16-9.png');
}
for(const url of ['https://www.youtube.com/watch?v=other-video','https://example.invalid/watch?v=TQa0La1YlFw']){
 const original={key:'other',url,poster:'/other.jpg'};api.setCloud([original]);assert.equal(api.read().find(item=>item.key==='other'),original);
}
console.log('PASS Núbia 16:9: exact video URL variants, responsive widescreen card, uncropped supplied poster, video/category/subtitles preserved; unrelated videos unchanged.');


const nubiaArtwork=fs.readFileSync(root+'/public/assets/audiovisual/nubia-moreira-movimento-feminista-negro-16-9.png');
assert.equal(nubiaArtwork.readUInt32BE(16),1280);assert.equal(nubiaArtwork.readUInt32BE(20),720);
console.log('PASS supplied Núbia image: exact 16:9 PNG applied to the matching video only.');


// Real uploaded-media record supplied to diagnose the production mismatch.
const uploadedNubia={"key": "av-d43d994c-0b96-444d-aa26-c32e61bb430b", "title": "Movimento Feminista Negro no Brasil | Núbia Moreira", "description": "", "category": "Palestras & Debates", "url": "/api/media?p=media%2Fpublic%2Fytsave.to_youtube_media_tqa0la1ylfw_movimento-feminista-negro-no-brasil-nubia-moreira_001_720p-VhqHlLWmyz8SqBRcPSYztc29JU689E.mp4", "jellyfinUrl": "", "poster": "/api/media?p=media%2Fpublic%2Fmaxresdefault-YFeWIguOSwklGegOkm6fhSUsJ4mScb.jpg", "posterAlt": "", "subtitles": [], "transcript": "", "year": 2016, "author": "", "language": "Português", "images": []};

api.setCloud([uploadedNubia]);const uploadedResult=api.read().find(x=>x.key===uploadedNubia.key);
assert.equal(uploadedResult.posterAspect,'16/9');assert.equal(uploadedResult.posterFit,'contain');
assert.equal(uploadedResult.poster,'/assets/audiovisual/nubia-moreira-movimento-feminista-negro-16-9.png');
assert.equal(uploadedResult.url,uploadedNubia.url);assert.equal(uploadedResult.category,uploadedNubia.category);
assert.equal(uploadedResult.subtitles,uploadedNubia.subtitles);assert.equal(uploadedNubia.posterAspect,undefined);
assert.equal(cardContext.card(uploadedResult,0).attrs.style,'aspect-ratio:16/9;width:min(80vw,28rem);align-self:flex-start');
const unrelatedUpload={...uploadedNubia,key:'another-upload'};api.setCloud([unrelatedUpload]);assert.equal(api.read().find(x=>x.key===unrelatedUpload.key),unrelatedUpload);
console.log('PASS real uploaded Núbia record: stable key applies supplied poster and 16:9 without changing MP4, category or source; another upload is untouched.');


// Cover applies to uploaded media as well as external videos, never replacing playback.
for(const title of ['Trabalhadoras Metalúrgicas','Trabalhadoras Metalurgicas']){
 const original={key:'metalurgicas-test',title,category:'Filmes & Documentários',url:'/api/media?p=media%2Fpublic%2Fdocumentario.mp4',poster:'/old.jpg',subtitles:[{lang:'pt',src:'/keep.vtt'}]};
 api.setCloud([original]);const found=api.read().find(x=>x.key===original.key);
 assert.equal(found.poster,'/assets/audiovisual/trabalhadoras-metalurgicas.png');assert.equal(found.posterFit,'contain');
 assert.equal(found.url,original.url);assert.equal(found.category,original.category);assert.equal(found.subtitles,original.subtitles);assert.equal(original.poster,'/old.jpg');
 const card=cardContext.card(found,0);assert.equal(card.children[0].attrs.style,'object-fit:contain;background:#000');
}
const unrelatedMetal={key:'other-metal',title:'Outra produção sobre trabalhadoras metalúrgicas',url:'/other.mp4',poster:'/keep.jpg'};api.setCloud([unrelatedMetal]);assert.equal(api.read().find(x=>x.key===unrelatedMetal.key),unrelatedMetal);
const metalArtwork=fs.readFileSync(root+'/public/assets/audiovisual/trabalhadoras-metalurgicas.png');
assert.equal(metalArtwork.readUInt32BE(16),190);assert.equal(metalArtwork.readUInt32BE(20),281);
console.log('PASS Trabalhadoras Metalúrgicas: exact title, supplied complete cover, uploaded MP4/category/subtitles preserved, unrelated productions untouched.');


// The curated protest production is widescreen in both local and managed catalogs.
for(const managed of [[],[{key:'protest-upload',url:'https://youtu.be/mjhGYeKHkbQ',poster:'/old.jpg',posterAspect:'2/3',category:'Outra categoria'}]]){
 api.setCloud(managed);const found=api.read().find(x=>x.url.includes('mjhGYeKHkbQ'));
 assert.equal(found.posterAspect,'16/9');assert.equal(found.posterFit,'contain');
 assert.equal(found.poster,'/assets/audiovisual/un-violador-en-tu-camino.png');assert.equal(found.category,'Registros de Manifestações');
 const card=cardContext.card(found,0);assert.equal(card.attrs.style,'aspect-ratio:16/9;width:min(80vw,28rem);align-self:flex-start');
 assert.equal(card.children[0].attrs.style,'object-fit:contain;background:#000');
}
console.log('PASS Un violador en tu camino: 16:9 card, complete existing artwork, category and playback retained in curated and managed catalogs.');


// Native YouTube CC: request the existing Portuguese track only for this video.
const ccWrap=new Element('div');
const disposeCc=mountYoutubeCaptions(ccWrap,{title:'Vídeo com CC corrigido'},'https://www.youtube-nocookie.com/embed/9MlqEoCFtPM');
await settle();
const ccUrl=new URL(ccWrap.children[0].children[0].src);
assert.equal(ccUrl.searchParams.get('cc_load_policy'),'1');assert.equal(ccUrl.searchParams.get('cc_lang_pref'),'pt');
assert.equal(ccUrl.pathname,'/embed/9MlqEoCFtPM');assert.equal(fetchCount,0);
assert.equal(new URL(iframe.src).searchParams.has('cc_load_policy'),false);
disposeCc();
console.log('PASS native CC: existing Portuguese YouTube captions requested for exact video only; no subtitle downloads or changes to other videos.');


api.setCloud([]);const vessel=api.read().find(x=>x.title==='Vessel (2014)');
assert.equal(vessel.category,'Filmes & Documentários');assert.equal(vessel.author,'Diana Whitten');
assert.equal(new URL(vessel.url).hostname,'watch.plex.tv');assert.equal(vessel.subtitles,undefined);
api.setCloud([{key:'managed-vessel',title:'Vessel (2014)',url:'https://watch.plex.tv/movie/vessel-2014-3'}]);
assert.equal(api.read().filter(x=>x.url.includes('vessel-2014-3')).length,1);
console.log('PASS Vessel: external Plex access, metadata, no invented subtitle tracks, managed duplicate prevention.');
