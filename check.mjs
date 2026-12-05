
import assert from 'node:assert/strict';
import {readFile, readdir} from 'node:fs/promises';
import {join, posix} from 'node:path';
import {fileURLToPath} from 'node:url';
const root = fileURLToPath(new URL('.',import.meta.url));
const out = join(root,'dist');
const routes = ['index.html','evidence.html','grok-build.html',...['crypto','sports','daykeep','swipe'].map(x=>'projects/'+x+'.html')];
const images = ['crypto','sports','daykeep','swipe'].map(x=>'assets/'+x+'.png');
const expected = [...routes,...images,'assets/site.css'].sort();
async function walk(dir,prefix='') {
  const names = [];
  for (const item of await readdir(dir,{withFileTypes:true})) {
    const name=prefix+item.name;
    assert.ok(item.isDirectory()||item.isFile(),'Unexpected special entry '+name);
    if (item.isDirectory()) names.push(...await walk(join(dir,item.name),name+'/'));
    else names.push(name);
  }
  return names.sort();
}
assert.deepEqual(await walk(out),expected,'Deployable artifact must match the allowlist');
const approvedLinks=new Set(['https://github.com/Evan0145','https://grok.com/builders']);
const pages=new Map();
const secretPatterns=[
  /-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----/i,
  /\b(?:gh[pousr]_[a-z0-9]{25,}|github_pat_[a-z0-9_]{25,}|sk-[a-z0-9_-]{24,}|xai-[a-z0-9_-]{24,}|AKIA[A-Z0-9]{16}|AIza[A-Za-z0-9_-]{35})\b/i,
  /(?:secret|api[_-]?key|token|password)\s*[:=]\s*["'][^"'\s]{10,}["']/i,
  /[A-Za-z]:[\\/](?:Users|Windows)[\\/]|[a-z0-9_-]+@[a-z0-9.-]+\.[a-z]{2,}/i,
  /https?:\/\/[^/\s]+:[^/\s]+@|https?:\/\/(?:localhost|127\.0\.0\.1)/i,
];
function checkText(text,name) {
  for (const [i, pattern] of secretPatterns.entries()) assert.ok(!pattern.test(text),'Sensitive text pattern '+i+' in '+name);
}
for(const name of [...routes,'assets/site.css']) checkText(await readFile(join(out,name),'utf8'),name);
for(const route of routes) {
  const html=await readFile(join(out,route),'utf8');
  assert.equal((html.match(/<h1>/g)||[]).length,1,route+' must have one main heading');
  assert.match(html,/<html lang="en">/);
  assert.match(html,/<main id="main"/);
  assert.doesNotMatch(html,/<(?:script|iframe|form|object|embed)\b/i);
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(match=>match[1]);
  assert.equal(new Set(ids).size,ids.length,'Repeated ID in '+route);
  for(const img of html.matchAll(/<img [^>]+>/g)) assert.match(img[0],/\balt="[^"]*"/);
  pages.set(route,{html,ids});
}
let links=0;
for(const [route,{html}] of pages) {
  for(const match of html.matchAll(/\b(?:src|href)="([^"]+)"/g)) {
    const href=match[1];
    links++;
    if(approvedLinks.has(href)) continue;
    assert.ok(!href.startsWith('/')&&!href.includes(':')&&!href.includes('?'),route+' has unexpected URL '+href);
    const [file,fragment]=href.split('#');
    const target=file?posix.normalize(posix.join(posix.dirname(route),file)):route;
    assert.ok(expected.includes(target),'Broken local link on '+route+' to '+href);
    if(fragment) assert.ok(pages.get(target)?.ids.includes(fragment),'Missing anchor '+href);
  }
}
for(const name of images) {
  const data=await readFile(join(out,name));
  assert.equal(data.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  const width=data.readUInt32BE(16);
  const height=data.readUInt32BE(20);
  assert.ok(width>=350&&height>=(name==='assets/crypto.png'?180:500),'Invalid capture dimensions '+name);
  const id=posix.basename(name,'.png');
  assert.ok(pages.get('projects/'+id+'.html').html.includes('width="'+width+'" height="'+height+'"'));
  const allowed=['IHDR','IDAT','IEND','sRGB','pHYs','gAMA','cHRM','PLTE','tRNS','sBIT'];
  let offset=8, ended=false;
  while(offset+12<=data.length) {
    const size=data.readUInt32BE(offset);
    const type=data.toString('ascii',offset+4,offset+8);
    assert.ok(allowed.includes(type),name+' has unapproved PNG chunk '+type);
    offset+=size+12;
    if(type==='IEND'){ended=true;break;}
  }
  assert.ok(ended&&offset===data.length,name+' is incomplete or has trailing data');
}
console.log('OK: '+routes.length+' pages, '+links+' references, '+images.length+' screenshots, artifact allowlist and sensitive-text scan.');
