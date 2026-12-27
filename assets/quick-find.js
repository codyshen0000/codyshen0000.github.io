/* Quick find — static/native dialog, same-origin research metadata only. */
(function(root,factory){
  'use strict';
  var lib=factory();
  if(typeof module==='object'&&module.exports)module.exports=lib;
  else lib.mount(root.document,root);
})(typeof window!=='undefined'?window:globalThis,function(){
  'use strict';
  function norm(v){return String(v||'').normalize('NFKC').toLowerCase().trim();}
  function dateQuery(s){
    var m=norm(s).match(/^(?:(\d{4})[-./])?(\d{1,2})[-./](\d{1,2})$/);
    if(!m||+m[2]<1||+m[2]>12||+m[3]<1||+m[3]>31)return null;
    var md=m[2].padStart(2,'0')+'-'+m[3].padStart(2,'0');
    return m[1]?m[1]+'-'+md:md;
  }
  var pages=[
    {id:'home',kind:'page',en:'Home',zh:'个人主页',url:'/',keywords:'about profile 沈盛 Shen Sheng 个人简介 研究者'},
    {id:'archive',kind:'page',en:'Research archive',zh:'每日论文精选',url:'/blog/research/',keywords:'research papers notes 全部精选 研究归档 论文库'},
    {id:'papers',kind:'page',en:'Selected publications',zh:'代表性论文',url:'/#papers',keywords:'publications papers articles 论文 发表'},
    {id:'experience',kind:'page',en:'Experience & education',zh:'经历与教育',url:'/#experience',keywords:'career education work 学历 工作 经历'},
    {id:'news',kind:'page',en:'News',zh:'动态',url:'/#news',keywords:'news updates 动态'},
    {id:'blog',kind:'page',en:'Technical blog',zh:'技术博客',url:'/blog/',keywords:'engineering notes 博客'},
    {id:'trends',kind:'page',en:'AI frontier trends',zh:'AI 前沿趋势',url:'/ai-frontier-trends/',keywords:'trends models 行业前沿'},
    {id:'studio',kind:'page',en:'Dashboard',zh:'看板',url:'/studio/',keywords:'dashboard studio 数据 看板'}
  ];
  var publications=[
    ['itsrn-pp','ITSRN++','Displays 2025 · Continuous super-resolution','SCI2K 2210.08812 10.1016/j.displa.2024.102865 隐式 Transformer 超分',"ITSRN++: Stronger and Better Implicit Transformer Network for Screen Content Image Continuous Super-Resolution"],
    ['deedsr','DeeDSR','arXiv 2024 · Degradation-aware super-resolution','2404.00661 diffusion 退化感知 超分',"DeeDSR: Towards Real-World Image Super-Resolution via Degradation-Aware Stable Diffusion"],
    ['scab','SCAB','IJCAI 2024 · Superpixel content aggregation','screen content compression 超像素 屏幕内容 压缩',"Efficient Screen Content Image Compression via Superpixel-Based Content Aggregation and Dynamic Feature Fusion"],
    ['dec-adapter','Dec-Adapter','ICCV 2023 · Decoder adaptation','decoder adapter screen content compression 屏幕压缩 解码适配器',"Dec-Adapter: Exploring Efficient Decoder-Side Adapter for Bridging Screen Content and Natural Image Compression"],
    ['itsrn','ITSRN','NeurIPS 2021 · Implicit transformer','screen content continuous super-resolution 隐式 Transformer 超分',"Implicit Transformer Network for Screen Content Image Continuous Super-Resolution"],
    ['pcanet','PCANet','JCST 2020 · Reference-guided super-resolution','参考图 引导 超分 channel attention',"Reference Image Guided Super-Resolution via Progressive Channel Attention Networks"]
  ].map(function(p){return {id:p[0],kind:'publication',en:p[1],zh:p[1],url:'/#pub-'+p[0],detail:p[2],keywords:p[3],fullTitle:p[4]};});
  function cleanIssues(payload,origin){
    if(!payload||!Array.isArray(payload.issues))return [];
    var seen=new Set(),out=[];
    payload.issues.forEach(function(i){
      if(!i||typeof i.title!=='string'||!i.title.trim()||typeof i.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(i.date)||typeof i.url!=='string')return;
      var url;try{url=new URL(i.url,origin);}catch(_){return;}
      if(url.origin!==origin||!url.pathname.startsWith('/blog/')||seen.has(url.href))return;
      seen.add(url.href);
      var strings=function(v){return Array.isArray(v)?v.filter(function(s){return typeof s==='string';}):[];};
      var tags=strings(i.tags),facets=strings(i.facets),papers=Array.from(new Set(strings(i.papers)));
      out.push({id:'issue-'+i.date,kind:'issue',en:i.title,zh:i.title,url:url.pathname+url.search+url.hash,date:i.date,detail:i.date.replace(/-/g,'.')+' · '+facets.slice(0,4).join(' / '),papers:papers,keywords:[tags.join(' '),facets.join(' '),papers.join(' '),typeof i.keywords==='string'?i.keywords:''].join(' ')});
    });
    return out.sort(function(a,b){return b.date.localeCompare(a.date);});
  }
  function search(items,value){
    var q=norm(value),day=dateQuery(q),terms=q.split(/\s+/).filter(Boolean);
    if(!q)return items.filter(function(i){return i.kind==='page';}).slice(0,4).concat(items.filter(function(i){return i.kind==='issue';}).slice(0,4));
    return items.map(function(i,index){
      if(day){return i.date&&(day.length===10?i.date===day:i.date.slice(5)===day)?{entry:i,score:1,index:index}:null;}
      var labels=[i.en,i.zh,i.fullTitle].map(norm).filter(Boolean),title=labels.join(' '),text=norm([title,i.keywords,i.detail,i.date].join(' '));
      if(!terms.every(function(term){return text.indexOf(term)!==-1;}))return null;
      var score=(labels.includes(q)?10:labels.some(function(label){return label.indexOf(q)!==-1;})?5:0)+terms.filter(function(t){return title.indexOf(t)!==-1;}).length*2;
      return {entry:i,score:score,index:index};
    }).filter(Boolean).sort(function(a,b){return b.score-a.score||a.index-b.index;}).map(function(x){return x.entry;});
  }
  function mount(doc,win){
    if(!doc||!win.HTMLDialogElement||typeof win.HTMLDialogElement.prototype.showModal!=='function')return;
    var triggers=Array.from(doc.querySelectorAll('[data-quick-find]'));
    if(!triggers.length)return;
    var dialog=doc.createElement('dialog');dialog.id='qf-dialog';dialog.className='qf-dialog';dialog.setAttribute('aria-labelledby','qf-title');
    dialog.innerHTML='<div class="qf-inner"><div class="qf-head"><h2 id="qf-title"></h2><button type="button" id="qf-close" class="qf-close" aria-label="Close">×</button></div><div class="qf-search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m16 16 4 4"/></svg><input id="qf-input" type="search" role="combobox" aria-autocomplete="list" aria-haspopup="listbox" aria-controls="qf-list" aria-expanded="false" autocomplete="off" spellcheck="false"></div><p id="qf-status" class="qf-status" role="status"></p><div id="qf-list" class="qf-list" role="listbox" aria-label="Results"></div><footer class="qf-foot"><span id="qf-hint"></span><a href="/blog/research/" id="qf-archive"></a></footer></div>';
    doc.body.appendChild(dialog);
    var input=doc.getElementById('qf-input'),list=doc.getElementById('qf-list'),status=doc.getElementById('qf-status'),close=doc.getElementById('qf-close');
    var items=pages.concat(publications),issues=[],state='idle',current=[],active=-1,restore=null,oldOverflow='',composing=false;
    function zh(){return doc.documentElement.dataset.lang?doc.documentElement.dataset.lang==='zh':doc.documentElement.lang.toLowerCase().startsWith('zh');}
    function tr(a,b){return zh()?b:a;}
    function label(i){return zh()?i.zh:i.en;}
    function updateLabels(){
      doc.getElementById('qf-title').textContent=tr('Quick find','快速搜索');
      input.placeholder=tr('Search papers, topics, dates or pages…','搜索论文、研究方向、日期或页面…');
      input.setAttribute('aria-label',input.placeholder);
      close.setAttribute('aria-label',tr('Close search','关闭搜索'));
      list.setAttribute('aria-label',tr('Search results','搜索结果'));
      doc.getElementById('qf-hint').textContent=tr('↑ ↓ Navigate · Enter Open · Esc Close','↑ ↓ 选择 · Enter 打开 · Esc 关闭');
      doc.getElementById('qf-archive').textContent=tr('Research archive ↗','完整论文归档 ↗');
    }
    function el(tag,cls,str){var e=doc.createElement(tag);if(cls)e.className=cls;if(str)e.textContent=str;return e;}
    function setActive(n,scroll){
      if(!current.length){active=-1;input.removeAttribute('aria-activedescendant');return;}
      active=(n+current.length)%current.length;
      Array.from(list.children).forEach(function(row,i){row.setAttribute('aria-selected',String(i===active));});
      var row=list.children[active];input.setAttribute('aria-activedescendant',row.id);
      if(scroll)row.scrollIntoView({block:'nearest'});
    }
    function render(){
      if(!dialog.open)return;
      current=search(items.concat(issues),input.value);
      list.replaceChildren();
      current.forEach(function(i,n){
        var row=el('div','qf-option');row.id='qf-option-'+n;row.setAttribute('role','option');row.setAttribute('aria-selected','false');
        var badge=el('span','qf-kind',i.kind==='issue'?tr('RESEARCH','论文精选'):i.kind==='publication'?tr('PAPER','代表作'):tr('PAGE','页面'));
        var body=el('span','qf-body');body.appendChild(el('strong','qf-result-title',label(i)));
        var detail=i.detail||'';
        if(i.kind==='issue'&&norm(input.value)&&i.papers){
          var terms=norm(input.value).split(/\s+/).filter(Boolean);
          var match=i.papers.filter(function(p){return terms.some(function(t){return norm(p).indexOf(t)!==-1;});});
          if(match.length)detail+=(detail?' · ':'')+match.slice(0,2).join(' · ');
        }
        if(detail)body.appendChild(el('small','qf-result-detail',detail));
        row.append(badge,body,el('span','qf-go','↗'));row.lastChild.setAttribute('aria-hidden','true');
        row.addEventListener('pointermove',function(e){if(e.pointerType==='mouse'&&active!==n)setActive(n,false);});
        row.addEventListener('click',function(){openResult(n);});list.appendChild(row);
      });
      var lead=norm(input.value)?tr(current.length+' results',current.length+' 条结果'):tr('Quick links & latest research','常用入口与最新精选');
      if(state==='loading')lead+=' · '+tr('Loading research…','加载论文索引…');
      if(state==='error')lead+=' · '+tr('Research index unavailable; archive link below','论文索引暂不可用，可打开下方归档');
      status.textContent=current.length?lead:tr('No matching items','未找到匹配内容')+(state==='loading'?tr(' · Loading research…',' · 加载中…'):state==='error'?tr(' · Index unavailable',' · 论文索引暂不可用'):'');
      list.hidden=!current.length;input.setAttribute('aria-expanded',String(current.length>0));
      setActive(0,false);list.scrollTop=0;
    }
    function fetchIssues(){
      if(state==='ready'||state==='loading')return;
      state='loading';render();
      win.fetch('/blog/research-search.json',{credentials:'same-origin',cache:'no-cache'}).then(function(r){if(!r.ok)throw Error('index unavailable');return r.json();}).then(function(p){
        if(!p||!Array.isArray(p.issues))throw Error('invalid index');
        issues=cleanIssues(p,win.location.origin);state='ready';render();
      }).catch(function(){state='error';render();});
    }
    function openResult(n){
      var i=current[n];if(!i)return;
      dialog.close();win.location.assign(i.url);
    }
    function open(trigger){
      if(dialog.open)return;
      var light=doc.getElementById('lightbox');if(light&&!light.hidden)return;
      var navMenu=doc.getElementById('menu');if(navMenu&&navMenu.getAttribute('aria-expanded')==='true')navMenu.click();
      restore=trigger||doc.activeElement;oldOverflow=doc.body.style.overflow;
      input.value='';composing=false;updateLabels();dialog.showModal();doc.body.style.overflow='hidden';input.focus();render();fetchIssues();
    }
    triggers.forEach(function(t){t.hidden=false;t.addEventListener('click',function(){open(t);});});
    close.addEventListener('click',function(){dialog.close();});
    dialog.addEventListener('close',function(){doc.body.style.overflow=oldOverflow;input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');if(restore&&restore.isConnected)restore.focus({preventScroll:true});});
    dialog.addEventListener('click',function(e){if(e.target===dialog)dialog.close();});
    input.addEventListener('compositionstart',function(){composing=true;});
    input.addEventListener('compositionend',function(){composing=false;render();});
    input.addEventListener('input',function(){if(!composing)render();});
    input.addEventListener('keydown',function(e){
      if(e.isComposing||composing||e.keyCode===229)return;
      if(e.key==='Escape'){e.preventDefault();dialog.close();return;}
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();setActive(active+(e.key==='ArrowDown'?1:-1),true);}
      else if(e.key==='Enter'&&active>=0){e.preventDefault();openResult(active);}
    });
    doc.addEventListener('keydown',function(e){
      if(e.isComposing||e.keyCode===229||e.repeat||!(e.metaKey||e.ctrlKey)||e.altKey||e.shiftKey||norm(e.key)!=='k')return;
      if(dialog.open){e.preventDefault();dialog.close();return;}
      var target=e.target;if(target&&(target.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)))return;
      var light=doc.getElementById('lightbox');if(light&&!light.hidden)return;
      e.preventDefault();open(doc.activeElement);
    });
  }
  return {norm:norm,dateQuery:dateQuery,cleanIssues:cleanIssues,search:search,pages:pages,publications:publications,mount:mount};
});
