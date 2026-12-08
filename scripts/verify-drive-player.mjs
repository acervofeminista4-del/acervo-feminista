import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const html=fs.readFileSync('public/index.html','utf8');
const source=html.slice(html.indexOf(' const safeUrl=value'),html.indexOf(' const MOOLAadeItem='));
const c=vm.createContext({URL,location:{origin:'https://acervofeminista.org'}});
vm.runInContext(source+';globalThis.detect=videoSource;',c);
const id='176fA4wNcEpm0rDqnljopElrQ00J3i4VH';
const base='https://drive.google.com/file/d/'+id;
for(const url of [base+'/view?usp=drive_link',base+'/preview', 'https://drive.google.com/open?id='+id,'https://drive.google.com/uc?export=download&id='+id]){
 const result=c.detect(url);assert.equal(result.kind,'drive');assert.equal(result.src,base+'/preview');assert.equal(result.open,base+'/view');
}
for(const url of ['https://drive.google.com.evil.invalid/file/d/'+id+'/view','https://evil.invalid/file/d/'+id+'/view','http://drive.google.com/file/d/'+id+'/view','https://user@drive.google.com/file/d/'+id+'/view','https://drive.google.com/file/d/short/view','https://drive.google.com/drive/folders/'+id,'javascript:alert(1)']) assert.equal(c.detect(url),null,url);
for(const [url,kind] of [['https://youtu.be/abcdefghijk','youtube'],['https://vimeo.com/123456','vimeo'],['https://archive.org/details/test-film','archive'],['https://example.invalid/video.mp4','file'],['https://example.invalid/video.mkv','mkv']])assert.equal(c.detect(url).kind,kind);
const correction=html.slice(html.indexOf(' const WATERMELON_DRIVE='),html.indexOf(' const notMoolaade='));
vm.runInContext(correction+';globalThis.correct=withWatermelonDrive;',c);
const original={key:'managed-watermelon',title:'The Watermelon Woman (1996)',url:'/old.mkv',poster:'/cover.png',author:'Cheryl Dunye',subtitles:[{lang:'pt',src:'/pt.vtt'}]};
const corrected=c.correct(original);assert.notEqual(corrected,original);assert.equal(corrected.url,base+'/view');assert.equal(original.url,'/old.mkv');
for(const key of ['key','title','poster','author','subtitles'])assert.equal(corrected[key],original[key]);
const other={title:'Outro filme',url:'/original.mp4'};assert.equal(c.correct(other),other);
assert.match(html,/cloudItems\.filter\(notMoolaade\)\.map\(withWatermelonDrive\)/);
class Element{constructor(){this.children=[];this.style={};}append(...nodes){this.children.push(...nodes)}}
const wrap=new Element();
const driveBranch=html.slice(html.indexOf("  else if(source.kind==='drive'){"),html.indexOf("  else if(source.kind==='file'||source.kind==='audio')"));
vm.runInNewContext(driveBranch.replace(/^\s*else if/, 'if'),{source:c.detect(base+'/view'),wrap,item:corrected,document:{createElement:()=>new Element()},el:(tag,cls,text)=>Object.assign(new Element(),{tag,className:cls,textContent:text})});
const iframe=wrap.children[0].children[0],note=wrap.children[1],link=note.children[0];
assert.equal(iframe.src,base+'/preview');assert.equal(iframe.allowFullscreen,true);assert.equal(iframe.title,'Google Drive — '+original.title);
assert.equal(link.href,base+'/view');assert.equal(link.target,'_blank');assert.equal(link.rel,'noopener noreferrer');assert.match(note.textContent,/Legendas e controles/);
// Generated routes must use the same player implementation as the home page.
const script=html.match(/<script id="acervo-audiovisual-script">([\s\S]*?)<\/script>/)[1];
let count=0;
for(const dir of ['secao','categoria','audiovisual'])for(const name of fs.readdirSync('public/'+dir)){
 const path='public/'+dir+'/'+name+'/index.html';if(!fs.existsSync(path))continue;
 assert.equal(fs.readFileSync(path,'utf8').match(/<script id="acervo-audiovisual-script">([\s\S]*?)<\/script>/)[1],script,path);count++;
}
assert.equal(count,23);
console.log('PASS Drive: supplied URL normalization, unsafe hosts/URLs rejected, provider regression, immutable Watermelon correction, iframe and fallback link, 23 generated routes.');


const plex=c.detect('https://watch.plex.tv/movie/vessel-2014-3');assert.equal(plex.kind,'external');assert.equal(plex.provider,'Plex');
for(const url of ['http://watch.plex.tv/movie/vessel-2014-3','https://watch.plex.tv.evil.invalid/movie/vessel-2014-3'])assert.equal(c.detect(url),null);
const externalBranch=html.slice(html.indexOf("  else if(source.kind==='external'){"),html.indexOf("  else{const f=document.createElement('iframe');f.src=source.src;",html.indexOf("  else if(source.kind==='external'){")));
const plexWrap=new Element();vm.runInNewContext(externalBranch.replace(/^\s*else if/,'if'),{source:plex,wrap:plexWrap,el:(tag,cls,text)=>Object.assign(new Element(),{tag,textContent:text})});
const plexLink=plexWrap.children[0].children[2];assert.equal(plexLink.textContent,'Assistir no Plex');assert.equal(plexLink.target,'_blank');assert.equal(plexLink.rel,'noopener noreferrer');
assert.match(plexWrap.children[0].children[1].textContent,/não foram confirmados/);
console.log('PASS Plex: external-only player branch, safe link and explicit subtitle/region caveat.');
