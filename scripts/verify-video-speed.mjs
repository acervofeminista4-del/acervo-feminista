import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
class Element {
 constructor(){this.children=[];this.listeners={};this.value='';}
 append(...nodes){this.children.push(...nodes)}
 addEventListener(event,handler){this.listeners[event]=handler}
 setAttribute(){}
}
const html=fs.readFileSync('src/pages/index.html','utf8');
const source=html.match(/const rate=el\('label','av-ctl-rate[\s\S]*?controls.append\(rate\);/)[0];
const controls=new Element(),media={playbackRate:1};
vm.runInNewContext(source,{el:()=>new Element(),document:{createElement:()=>new Element()},m:media,controls});
const select=controls.children[0].children[0];
assert.deepEqual(select.children.map(o=>o.value),['0.25','0.5','0.75','1','1.25','1.5','1.75','2']);
for(const value of ['0.5','1.75','2','1']){select.value=value;select.listeners.change();assert.equal(media.playbackRate,Number(value));}
const torrent=fs.readFileSync('client/torrent.js','utf8');
const bindings=torrent.slice(torrent.indexOf("const rate = $('torrent-rate');"),torrent.indexOf("const files ="));
const video=new Element(),rate=new Element();rate.value='1.5';
vm.runInNewContext(bindings,{video,$:()=>rate});
rate.onchange();assert.equal(video.playbackRate,1.5);
video.listeners.loadedmetadata();assert.equal(video.playbackRate,1.5);
video.playbackRate=2;video.listeners.ratechange();assert.equal(rate.value,'2');
console.log('PASS native video: 8 rates, normal reset; WebTorrent: rate change, metadata reapply, native control synchronization.');
