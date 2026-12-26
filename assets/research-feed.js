/* Same-origin generated research index. No third-party scripts or requests. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function sameOriginPath(raw) {
    try {
      var u = new URL(raw, location.origin);
      if (u.origin === location.origin && u.pathname.indexOf('/blog/') === 0) return u.href;
    } catch (_) {}
    return null;
  }
  function safeImage(raw) {
    try {
      var u = new URL(raw, location.origin);
      if (u.protocol === 'https:' || u.origin === location.origin) return u.href;
    } catch (_) {}
    return null;
  }
  function text(el, value) { el.textContent = typeof value === 'string' ? value : ''; }
  function dateLabel(d) { return /^\d{4}-\d{2}-\d{2}$/.test(d) ? d.replace(/-/g,'.') : ''; }
  function attachFeature(issue) {
    var href = sameOriginPath(issue.url), title = issue.title;
    if (!href || typeof title !== 'string' || !title.trim()) return;
    text($('featured-title'), title); $('featured-title').href = href;
    $('featured-link').href = href;
    $('featured-figure-link').href = href;
    text($('featured-date'), dateLabel(issue.date));
    var tags = Array.isArray(issue.tags) ? issue.tags.slice(0,4) : [];
    $('featured-tags').replaceChildren();
    tags.forEach(function (tag) {
      if (typeof tag !== 'string') return;
      var span = document.createElement('span'); text(span,tag); $('featured-tags').appendChild(span);
    });
    var figure = issue.cover, img = $('featured-image'), visual = $('featured-visual');
    if (figure && figure.url) {
      var src = safeImage(figure.url);
      if (src) {
        img.onload = function () { visual.hidden = false; };
        img.onerror = function () { visual.hidden = true; };
        img.alt = figure.label || title;
        text($('featured-caption'), [figure.label, figure.number, figure.author].filter(Boolean).join(' · '));
        img.src = src;
      }
    }
  }
  function attachRecent(issues) {
    var list = $('recent-research'), count=0;
    issues.forEach(function(issue) {
      var href=sameOriginPath(issue.url);
      if (!href || typeof issue.title !== 'string' || !issue.title.trim()) return;
      var a=document.createElement('a'); a.className='home-recent-link'; a.href=href;
      var t=document.createElement('time');t.dateTime=issue.date||'';text(t,dateLabel(issue.date));
      var b=document.createElement('strong');text(b,issue.title);
      var arrow=document.createElement('span');arrow.setAttribute('aria-hidden','true');text(arrow,'↗');
      a.append(t,b,arrow);list.appendChild(a);count++;
    });
    list.hidden = count===0;
  }
  fetch('/blog/research-feed.json', {credentials:'same-origin',cache:'no-cache'})
    .then(function(r){if(!r.ok)throw Error('feed unavailable');return r.json();})
    .then(function(data){
      if(!data || !Array.isArray(data.issues))return;
      var issues=data.issues.filter(function(i){return i&&sameOriginPath(i.url)&&typeof i.title==='string'&&i.title.trim();}).slice(0,3);
      if(issues.length){attachFeature(issues[0]);attachRecent(issues.slice(1));}
    }).catch(function(){ /* evergreen research archive link remains usable */ });
})();
