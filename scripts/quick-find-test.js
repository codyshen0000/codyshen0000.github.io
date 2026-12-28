/* Run: node scripts/quick-find-test.js */
const assert=require('node:assert/strict');
const q=require('../assets/quick-find.js');
const origin='https://codyshen0000.github.io';
const payload={issues:[
 {title:'12.27 论文',date:'2026-12-27',url:'/blog/2026/12/27/generative-models-daily/',tags:['DiT'],facets:['视频生成'],papers:['PixRenderer 2612.41443','VidScribe v4','PixRenderer 2612.41443']},
 {title:'12.26 论文',date:'2026-12-26',url:'/blog/2026/12/26/generative-models-daily/',facets:['视频生成'],papers:['DaCapo','DRAFT']},
 {title:'12.18 论文',date:'2026-12-18',url:'/blog/2026/12/18/generative-models-daily/',papers:['NoLA-VAE 2612.27231']},
 {title:'outside',date:'2026-12-27',url:'https://bad.invalid/blog/a'},
 {title:'script',date:'2026-12-27',url:'javascript:alert(1)'},
 {title:'not research',date:'2026-12-27',url:'/studio/'},
 {title:'duplicate',date:'2026-12-27',url:'/blog/2026/12/27/generative-models-daily/'}
]};
const issues=q.cleanIssues(payload,origin),items=q.pages.concat(q.publications,issues);
assert.equal(issues.length,3);assert.equal(issues[0].papers.length,2);
const cases=[
 ['PixRenderer',['issue-2026-12-27']],
 ['ＶｉｄＳｃｒｉｂｅ ｖ４',['issue-2026-12-27']],
 ['12.27',['issue-2026-12-27']],
 ['2026/12/26',['issue-2026-12-26']],
 ['2612.27231',['issue-2026-12-18']],
 ['DaCapo 视频生成',['issue-2026-12-26']],
 ['unmatchedzzz',[]],
 ['ITSRN',['itsrn','itsrn-pp']],
 ['ITSRN++',['itsrn-pp']],
 ['2210.08812',['itsrn-pp']],
 ['Implicit Transformer Network for Screen Content Image Continuous Super-Resolution',['itsrn','itsrn-pp']],
 ['Degradation-Aware Stable Diffusion',['deedsr']],
 ['SCAB',['scab']],
 ['Dec-Adapter',['dec-adapter']],
 ['', ['home','archive','papers','experience','issue-2026-12-27','issue-2026-12-26','issue-2026-12-18']]
];
for(const [value,expected] of cases)assert.deepEqual(q.search(items,value).map(x=>x.id),expected,value);
assert.equal(q.cleanIssues(null,origin).length,0);
assert.deepEqual(q.search(q.pages,'research').map(x=>x.id),['archive']);
assert.equal(q.pages.some(i=>i.url==='/#news'),false);
assert.equal(q.search(items,'2112.06174')[0].id,'itsrn');
assert.equal(q.search(items,'10.24963/ijcai.2024/134')[0].id,'scab');
assert.equal(q.search(items,'10.1007/s11390-020-0270-3')[0].id,'pcanet');
assert.equal(q.search(items,'10.24963/ijcai.2020/649').length,0);
console.log('Quick find: 24 cases passed');
