// 도구 페이지 본문 구조 유형 조사 (새 틀 변환 전 확인용)
const fs=require('fs'),path=require('path'),cheerio=require('cheerio');
const root=path.join(__dirname,'..','..');
const files=[];for(const c of ['dev','life','pdf','game']){for(const f of fs.readdirSync(path.join(root,'tools',c)))if(f.endsWith('.html')&&f!=='index.html')files.push(`tools/${c}/${f}`)}
const sig={};
for(const f of files){const $=cheerio.load(fs.readFileSync(path.join(root,f),'utf8'));
const cm=$('main > .container-main').first();const kids=cm.children().toArray().map(e=>{const $e=$(e);let s=e.tagName;if($e.attr('class'))s+='.'+$e.attr('class').split(/\s+/)[0];if($e.find('h1').length)s+='[h1]';if(e.tagName==='section'&&$e.find('h2').length)s+='[h2]';return s});
const key=(cm.length?'':'NO-CM ')+kids.join(' > ');(sig[key]=sig[key]||[]).push(f)}
for(const [k,v] of Object.entries(sig).sort((a,b)=>b[1].length-a[1].length))console.log(v.length,'|',k,'|',v.slice(0,3).join(','));
console.log('total',files.length)
