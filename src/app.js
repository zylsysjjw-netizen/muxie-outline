/* 幕写 · 大纲笔记 —— 主逻辑：大纲 / 导图 / 主题 / 文档 / 导入导出 */
(function(){
'use strict';

var uid = function(){ return 'b' + Math.random().toString(36).slice(2,9); };
var esc = function(s){
  return String(s).replace(/[&<>"']/g, function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
  });
};
var $ = function(s){ return document.querySelector(s); };
var PALETTE = ['#4b6ef5','#8b5cf6','#e5537c','#f0a020','#18a974','#0fa5c4','#ef5a4c','#6b74e8'];
var NS = 'http://www.w3.org/2000/svg';

/* ================= 星空：铺满屏幕的星点 ================= */
(function makeStars(){
  var box = document.getElementById('starField');
  if(!box) return;
  var n = window.innerWidth < 700 ? 110 : 200, h = '', i;
  for(i = 0; i < n; i++){
    var s = (Math.random() * 2.1 + 1).toFixed(1);
    h += '<i style="left:' + (Math.random() * 100).toFixed(2) + '%;top:' + (Math.random() * 100).toFixed(2) + '%;'
      + 'width:' + s + 'px;height:' + s + 'px;'
      + 'animation-delay:-' + (Math.random() * 6).toFixed(2) + 's;'
      + 'animation-duration:' + (2.4 + Math.random() * 3.6).toFixed(2) + 's"></i>';
  }
  box.innerHTML = h;
})();

/* ================= 数据 ================= */
var LS_KEY = 'muxie_outline_v2';

function makeBlock(text, level){
  return { id: uid(), text: text || '', level: level || 0, collapsed: false };
}
function defaultDoc(){
  return {
    id: uid(),
    title: '我的大纲',
    blocks: [
      makeBlock('欢迎使用幕写', 0),
      makeBlock('按 Enter 新建一行', 1),
      makeBlock('按 Tab 缩进，Shift + Tab 反缩进', 1),
      makeBlock('鼠标移到圆点上可以折叠子项', 1),
      makeBlock('把光标放在行首按 Backspace 可以降级或合并', 1),
      makeBlock('Alt + ↑ / ↓ 整块上下移动', 1),
      makeBlock('点右上角切到「导图」', 0),
      makeBlock('大纲会即时生成思维导图', 1),
      makeBlock('点击导图节点可以折叠分支', 1),
      makeBlock('内容不会自动保存，按 Ctrl + S 存成文件', 0)
    ]
  };
}

var store = (function(){
  try{
    var raw = localStorage.getItem(LS_KEY);
    if(raw){
      var s = JSON.parse(raw);
      if(s && Array.isArray(s.docs) && s.docs.length && s.currentId){
        s.docs.forEach(function(d){ if(!Array.isArray(d.blocks)) d.blocks = []; });
        if(!s.docs.some(function(d){ return d.id === s.currentId; })) s.currentId = s.docs[0].id;
        s.view = s.view === 'map' ? 'map' : 'outline';
        var ths = ['light','paper','celadon','dark','dusk','night','starry','meteor','cosmos'];
        if(ths.indexOf(s.theme) < 0) s.theme = 'paper';
        delete s.custom;
        return s;
      }
    }
  }catch(e){}
  var d = defaultDoc();
  return { docs:[d], currentId:d.id, view:'outline', theme:'light' };
})();

/* 不再自动保存：任何改动只标记「未保存」，由用户按 Ctrl+S 主动存盘 */
var dirty = false;
var fileHandle = null;
function pad2(n){ return (n < 10 ? '0' : '') + n; }
function setSaveState(txt, isDirty){
  var el = document.getElementById('saveState');
  if(!el) return;
  el.classList.toggle('dirty', !!isDirty);
  el.innerHTML = '<i></i>' + txt;
}
function save(){
  dirty = true;
  setSaveState('未保存 · 点此保存', true);
}
function writeLocalCopy(){
  try{ localStorage.setItem(LS_KEY, JSON.stringify(store)); }catch(e){}
}
function markSaved(name){
  dirty = false;
  var d = new Date();
  setSaveState('已保存 ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + (name ? ' · ' + name : ''), false);
}
function saveToFile(forceAs){
  var text = JSON.stringify(store, null, 2);
  var base = String(cur().title || '幕写大纲').replace(/[\\/:*?"<>|\n\r\t]/g, '_').slice(0, 40) || '幕写大纲';
  var fname = base + '.json';
  function ok(name){ writeLocalCopy(); markSaved(name); toast('已保存'); }
  function fallback(msg){
    download(fname, text, 'application/json');
    writeLocalCopy(); markSaved('');
    toast(msg || '已保存到下载目录');
  }
  if(!window.showSaveFilePicker){ fallback('浏览器不支持选位置，已保存到下载目录'); return; }
  if(fileHandle && !forceAs){
    fileHandle.createWritable()
      .then(function(w){ return w.write(text).then(function(){ return w.close(); }); })
      .then(function(){ writeLocalCopy(); markSaved(fileHandle.name); toast('已保存'); })
      .catch(function(err){
        if(err && err.name === 'AbortError') return;
        fileHandle = null;
        fallback('原文件写入失败，已保存到下载目录');
      });
    return;
  }
  window.showSaveFilePicker({
    suggestedName: fname,
    types: [{ description: '幕写大纲备份', accept: { 'application/json': ['.json'] } }]
  }).then(function(h){
    fileHandle = h;
    return h.createWritable();
  }).then(function(w){
    return w.write(text).then(function(){ return w.close(); });
  }).then(function(){
    ok(fileHandle ? fileHandle.name : fname);
  }).catch(function(err){
    if(err && err.name === 'AbortError'){ toast('已取消保存'); return; }
    fallback('无法弹出保存位置，已保存到下载目录');
  });
}
function cur(){
  for(var i=0;i<store.docs.length;i++){ if(store.docs[i].id === store.currentId) return store.docs[i]; }
  store.currentId = store.docs[0].id;
  return store.docs[0];
}
function findBlock(id){
  var blocks = cur().blocks;
  for(var i=0;i<blocks.length;i++){ if(blocks[i].id === id) return i; }
  return -1;
}

/* ================= DOM ================= */
var els = {
  sidebar: $('#sidebar'), docList: $('#docList'), docTitle: $('#docTitle'),
  editor: $('#editor'), olWrap: $('#olWrap'), mapWrap: $('#mapWrap'), mmCanvas: $('#mmCanvas'),
  stCount: $('#stCount'), stWords: $('#stWords'), themeBtn: $('#themeBtn'),
  exportMenu: $('#exportMenu'), toast: $('#toast')
};
var viewBtns = Array.prototype.slice.call(document.querySelectorAll('#viewSwitch button'));

/* ================= 主题 ================= */
var PALETTE_ICO = '<svg width="16" height="16" viewBox="0 0 20 20" fill="none"><path d="M10 2.6a7.4 7.4 0 000 14.8c.9 0 1.5-.6 1.5-1.4 0-.8-.6-1.3-.6-2.1 0-.9.7-1.5 1.6-1.5h1.6c1.9 0 3.4-1.5 3.4-3.4C17.5 5.3 14.1 2.6 10 2.6z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><circle cx="7.1" cy="7.6" r="1" fill="currentColor"/><circle cx="5.7" cy="11.2" r="1" fill="currentColor"/><circle cx="10.5" cy="6" r="1" fill="currentColor"/></svg>';
var THEMES = [
  {id:'light', name:'素白', ac:'#4b6ef5'},
  {id:'paper', name:'宣纸', ac:'#a5733c'},
  {id:'celadon', name:'青瓷', ac:'#2f7d67'},
  {id:'dark', name:'墨夜', ac:'#7d99ff'},
  {id:'dusk', name:'暮山', ac:'#6f9dff'},
  {id:'night', name:'星野', ac:'#9d7bff'},
  {id:'starry', name:'星空', ac:'#8fb6ff'},
  {id:'meteor', name:'流星', ac:'#7ff0e0'},
  {id:'cosmos', name:'宇宙', ac:'#c9a2ff'}
];
function themeMenuHTML(){
  var h = '', i, t;
  for(i = 0; i < THEMES.length; i++){
    t = THEMES[i];
    h += '<button data-th="' + t.id + '"><i class="tsw" style="background:' + t.ac + '"></i><span>' + t.name + '</span><b class="tick">✓</b></button>';
  }
  return h;
}
function applyTheme(){
  document.documentElement.setAttribute('data-theme', store.theme);
  els.themeBtn.innerHTML = PALETTE_ICO;
  els.themeBtn.title = '切换主题';
  var btns = document.querySelectorAll('#themeMenu [data-th]');
  for(var i = 0; i < btns.length; i++){
    btns[i].classList.toggle('on', btns[i].getAttribute('data-th') === store.theme);
  }
}

/* ================= 侧栏 ================= */
var DOC_ICO = '<svg class="doc-ico" viewBox="0 0 16 16" fill="none"><path d="M3.5 2.5h5l4 4v7a1 1 0 01-1 1h-8a1 1 0 01-1-1v-10a1 1 0 011-1z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg>';
function renderSidebar(){
  els.docList.innerHTML = store.docs.map(function(d){
    return '<div class="doc-item' + (d.id === store.currentId ? ' active' : '') + '" data-id="' + d.id + '">'
      + DOC_ICO
      + '<span class="doc-name">' + esc(d.title || '未命名大纲') + '</span>'
      + '<button class="doc-del" data-del="' + d.id + '" title="删除">&times;</button>'
      + '</div>';
  }).join('');
}

/* ================= 大纲 ================= */
function renderOutline(){
  var blocks = cur().blocks;
  if(!blocks.length){
    els.editor.innerHTML = '<div class="empty-hint"><span>还没有内容，点击这里开始写</span></div>';
    return;
  }
  var hasChild = blocks.map(function(b,i){ return i < blocks.length-1 && blocks[i+1].level > b.level; });
  var visible = [], hideLevel = null;
  blocks.forEach(function(b,i){
    if(hideLevel !== null && b.level > hideLevel) return;
    hideLevel = null;
    visible.push(i);
    if(b.collapsed && hasChild[i]) hideLevel = b.level;
  });

  els.editor.innerHTML = visible.map(function(i){
    var b = blocks[i];
    var handle = '<span class="dot"></span>';
    if(hasChild[i]){
      handle += '<button class="fold' + (b.collapsed ? ' collapsed show' : '') + '" data-act="fold">'
        + '<svg width="8" height="8" viewBox="0 0 10 10"><path d="M2.2.9l5 4.1-5 4.1z" fill="currentColor"/></svg></button>';
    }
    return '<div class="blk' + (hasChild[i] ? ' has-child' : '') + '" data-id="' + b.id + '" style="--lv:' + b.level + '">'
      + '<div class="handle">' + handle + '</div>'
      + '<div class="txt' + (b.text ? '' : ' ph') + '" contenteditable="true" spellcheck="false" data-ph="输入内容，按 Enter 新建一行">' + esc(b.text) + '</div>'
      + '<button class="row-del" data-act="del" title="删除这一行">&times;</button>'
      + '</div>';
  }).join('');
}

/* ================= 导图 ================= */
function buildTree(blocks){
  var root = { children: [] };
  var stack = [{ node: root, level: -1 }];
  blocks.forEach(function(b){
    var item = { id:b.id, text:b.text, level:b.level, collapsed:b.collapsed, children:[] };
    while(stack.length && stack[stack.length-1].level >= b.level) stack.pop();
    stack[stack.length-1].node.children.push(item);
    stack.push({ node:item, level:b.level });
  });
  return root.children;
}
function countAll(n){
  var c = 0;
  (n.children || []).forEach(function(x){ c += 1 + countAll(x); });
  return c;
}

var HGAP = 44, VGAP = 11;

function renderMap(){
  var doc = cur();
  var canvas = els.mmCanvas;
  canvas.innerHTML = '';

  var tree = buildTree(doc.blocks);
  var root = { id:'__root', text: doc.title || '未命名大纲', isRoot:true, children: tree, collapsed:false };

  var list = [];
  (function walk(n, depth, branch){
    n._d = depth; n._branch = branch;
    list.push(n);
    var kids = (n.children && n.children.length) ? n.children : [];
    if(!n.collapsed){
      kids.forEach(function(c, i){ walk(c, depth+1, depth === 0 ? i : branch); });
    }
  })(root, 0, 0);

  var svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'mm-svg');
  canvas.appendChild(svg);

  list.forEach(function(n){
    var el = document.createElement('div');
    el.className = 'mn' + (n.isRoot ? ' root' : '') + (n._d === 1 ? ' lv1' : '')
      + ((n.children && n.children.length) ? ' foldable' : '');
    if(!n.isRoot) el.style.setProperty('--c', PALETTE[n._branch % PALETTE.length]);
    if(!n.isRoot) el.setAttribute('data-mid', n.id);
    var span = document.createElement('span');
    if(n.text){ span.textContent = n.text; } else { span.textContent = '空行'; span.style.opacity = '.45'; }
    el.appendChild(span);
    if(n.children && n.children.length && n.collapsed){
      var badge = document.createElement('span');
      badge.className = 'mn-badge';
      badge.textContent = '+' + countAll(n);
      el.appendChild(badge);
    }
    canvas.appendChild(el);
    n._el = el;
  });

  list.forEach(function(n){ n._w = n._el.offsetWidth; n._h = n._el.offsetHeight; });

  var levels = [];
  list.forEach(function(n){ levels[n._d] = Math.max(levels[n._d] || 0, n._w); });
  var xOf = [], acc = 0;
  for(var d = 0; d < levels.length; d++){ xOf[d] = acc; acc += levels[d] + HGAP; }
  var totalW = Math.max(acc - HGAP, 1);

  var cursor = 0;
  (function layoutY(n){
    var kids = (n.children && n.children.length && !n.collapsed) ? n.children : [];
    if(!kids.length){ n._y = cursor; cursor += n._h + VGAP; return; }
    kids.forEach(layoutY);
    var f = kids[0], l = kids[kids.length-1];
    n._y = (f._y + f._h/2 + l._y + l._h/2) / 2 - n._h/2;
  })(root);

  var minY = Infinity, maxY = -Infinity;
  list.forEach(function(n){ minY = Math.min(minY, n._y); maxY = Math.max(maxY, n._y + n._h); });
  var totalH = Math.max(maxY - minY, 1);

  list.forEach(function(n){
    n._el.style.left = xOf[n._d] + 'px';
    n._el.style.top = (n._y - minY) + 'px';
  });

  var path = '';
  list.forEach(function(n){
    var kids = (n.children && n.children.length && !n.collapsed) ? n.children : [];
    kids.forEach(function(c){
      var x1 = xOf[n._d] + n._w, y1 = n._y - minY + n._h/2;
      var x2 = xOf[c._d], y2 = c._y - minY + c._h/2;
      var dx = Math.max(18, (x2 - x1) * 0.52);
      path += 'M' + x1 + ',' + y1 + 'C' + (x1+dx) + ',' + y1 + ' ' + (x2-dx) + ',' + y2 + ' ' + x2 + ',' + y2 + ' ';
    });
  });

  canvas.style.width = totalW + 'px';
  canvas.style.height = totalH + 'px';
  svg.setAttribute('width', totalW);
  svg.setAttribute('height', totalH);
  svg.setAttribute('viewBox', '0 0 ' + totalW + ' ' + totalH);
  var p = document.createElementNS(NS, 'path');
  p.setAttribute('d', path.trim());
  p.setAttribute('fill', 'none');
  p.setAttribute('stroke', 'currentColor');
  p.setAttribute('stroke-width', '1.4');
  p.setAttribute('stroke-linecap', 'round');
  svg.appendChild(p);
}

/* ================= 整体渲染 ================= */
function renderStatus(){
  var blocks = cur().blocks;
  var words = blocks.reduce(function(s,b){ return s + (b.text || '').length; }, 0);
  els.stCount.textContent = blocks.length + ' 项';
  els.stWords.textContent = words + ' 字';
}
function renderStage(){
  var isMap = store.view === 'map';
  els.olWrap.style.display = isMap ? 'none' : '';
  els.mapWrap.style.display = isMap ? 'flex' : 'none';
  viewBtns.forEach(function(b){ b.classList.toggle('active', b.dataset.view === store.view); });
  if(isMap) renderMap(); else renderOutline();
}
function renderAll(){
  var tmBox = document.getElementById('themeMenu');
  if(tmBox && !tmBox.innerHTML) tmBox.innerHTML = themeMenuHTML();
  applyTheme();
  renderSidebar();
  els.docTitle.value = cur().title || '';
  renderStage();
  renderStatus();
}

/* ================= 焦点 / 提示 ================= */
function focusBlock(id, atStart){
  var el = els.editor.querySelector('.blk[data-id="' + id + '"] .txt');
  if(!el) return;
  el.focus();
  try{
    var r = document.createRange();
    r.selectNodeContents(el);
    r.collapse(!!atStart);
    var sel = window.getSelection();
    sel.removeAllRanges(); sel.addRange(r);
  }catch(e){}
}
function focusAt(id, offset){
  var el = els.editor.querySelector('.blk[data-id="' + id + '"] .txt');
  if(!el) return;
  el.focus();
  try{
    var node = el.firstChild, r = document.createRange();
    if(node && node.nodeType === 3) r.setStart(node, Math.min(offset, node.length));
    else { r.selectNodeContents(el); r.collapse(false); }
    r.collapse(true);
    var sel = window.getSelection();
    sel.removeAllRanges(); sel.addRange(r);
  }catch(e){}
}

/* ---- 缩进 / 反缩进（供键盘与手机按钮共用） ---- */
var lastBlkId = null;
els.editor.addEventListener('focusin', function(e){
  var bk = e.target.closest && e.target.closest('.blk');
  if(bk) lastBlkId = bk.dataset.id;
});

function applyLevel(idx, dir){
  var blocks = cur().blocks;
  var b = blocks[idx];
  if(!b) return false;
  var i, ol;
  if(dir < 0){
    if(b.level === 0) return false;
    ol = b.level;
    b.level = ol - 1;
    for(i = idx + 1; i < blocks.length; i++){
      if(blocks[i].level > ol) blocks[i].level--; else break;
    }
  }else{
    if(idx === 0) return false;
    if(b.level > blocks[idx-1].level) return false;
    ol = b.level;
    b.level = ol + 1;
    for(i = idx + 1; i < blocks.length; i++){
      if(blocks[i].level > ol) blocks[i].level++; else break;
    }
  }
  return true;
}

(function bindLevelBtns(){
  var btns = document.querySelectorAll('.lvbtn');
  for(var i = 0; i < btns.length; i++){
    btns[i].addEventListener('click', function(){
      var dir = parseInt(this.getAttribute('data-lv'), 10);
      if(!lastBlkId){ toast('先点一下要调整的那一行'); return; }
      var idx = findBlock(lastBlkId);
      if(idx < 0){ toast('先点一下要调整的那一行'); return; }
      if(!applyLevel(idx, dir)){
        toast(dir > 0 ? '已经是上一行的子级了' : '已经是最外层了');
        return;
      }
      save(); renderOutline(); renderStatus(); focusBlock(lastBlkId);
    });
  }
})();

var toastTimer = null;
function toast(msg){
  els.toast.textContent = msg;
  els.toast.classList.add('show');
  if(toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(function(){ els.toast.classList.remove('show'); }, 1600);
}

/* ================= 输入 ================= */
els.editor.addEventListener('input', function(e){
  var txt = e.target.closest && e.target.closest('.txt');
  if(!txt) return;
  var blk = txt.closest('.blk');
  var i = findBlock(blk.dataset.id);
  if(i < 0) return;
  var text = txt.textContent.replace(/\u00a0/g, ' ');
  if(text === '' && txt.innerHTML !== '') txt.innerHTML = '';
  cur().blocks[i].text = text;
  txt.classList.toggle('ph', text.length === 0);
  renderStatus(); save();
});

els.editor.addEventListener('paste', function(e){
  var txt = e.target.closest && e.target.closest('.txt');
  if(!txt) return;
  e.preventDefault();
  var data = e.clipboardData || window.clipboardData;
  var text = (data ? data.getData('text/plain') : '').replace(/\r/g, '');
  var lines = text.split('\n');
  document.execCommand('insertText', false, lines.join(' '));
  if(lines.length > 1) toast('多行内容已合并，可手动拆分');
});

/* ================= 键盘 ================= */
els.editor.addEventListener('keydown', function(e){
  var txt = e.target.closest && e.target.closest('.txt');
  if(!txt) return;
  var blocks = cur().blocks;
  var idx = findBlock(txt.closest('.blk').dataset.id);
  if(idx < 0) return;
  var b = blocks[idx];

  if(e.key === 'Enter' && !e.isComposing){
    e.preventDefault();
    b.collapsed = false;
    var nb = makeBlock('', b.level);
    blocks.splice(idx + 1, 0, nb);
    save(); renderOutline(); renderStatus(); focusBlock(nb.id);
    return;
  }

  if(e.key === 'Tab'){
    e.preventDefault();
    if(!applyLevel(idx, e.shiftKey ? -1 : 1)) return;
    save(); renderOutline(); renderStatus(); focusBlock(b.id);
    return;
  }

  if(e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')){
    e.preventDefault();
    moveBlock(idx, e.key === 'ArrowUp' ? -1 : 1);
    return;
  }

  if(e.key === 'Backspace'){
    var sel = window.getSelection();
    if(!sel.rangeCount) return;
    var range = sel.getRangeAt(0);
    var pre = range.cloneRange();
    pre.selectNodeContents(txt);
    pre.setEnd(range.startContainer, range.startOffset);
    var atStart = pre.toString().length === 0;

    if(txt.textContent.length === 0){
      if(idx < blocks.length-1 && blocks[idx+1].level > b.level) return;
      e.preventDefault();
      blocks.splice(idx, 1);
      if(!blocks.length) blocks.push(makeBlock('', 0));
      save(); renderOutline(); renderStatus();
      var prev = blocks[Math.max(0, idx-1)];
      if(prev) focusBlock(prev.id);
      return;
    }
    if(atStart && !e.shiftKey){
      if(b.level > 0){
        e.preventDefault();
        var lv0 = b.level;
        b.level = lv0 - 1;
        for(var n2 = idx+1; n2 < blocks.length; n2++){
          if(blocks[n2].level > lv0) blocks[n2].level--; else break;
        }
        save(); renderOutline(); focusBlock(b.id, true);
        return;
      }
      if(idx > 0){
        e.preventDefault();
        var prevB = blocks[idx-1];
        var joinAt = prevB.text.length;
        prevB.text = prevB.text + b.text;
        prevB.collapsed = false;
        var lvKeep = b.level, endIdx = idx + 1;
        while(endIdx < blocks.length && blocks[endIdx].level > lvKeep) endIdx++;
        blocks.splice(idx, endIdx - idx);
        save(); renderOutline(); renderStatus(); focusAt(prevB.id, joinAt);
        return;
      }
    }
  }
});

function moveBlock(idx, dir){
  var blocks = cur().blocks;
  var lv = blocks[idx].level;
  var end = idx + 1;
  while(end < blocks.length && blocks[end].level > lv) end++;
  var sub = blocks.slice(idx, end);

  if(dir < 0){
    var ti = -1;
    for(var i = idx-1; i >= 0; i--){ if(blocks[i].level === lv){ ti = i; break; } }
    if(ti < 0) return;
    blocks.splice(idx, end - idx);
    for(var j = 0; j < sub.length; j++) blocks.splice(ti + j, 0, sub[j]);
  }else{
    var ni = -1;
    for(var k = end; k < blocks.length; k++){ if(blocks[k].level <= lv){ ni = k; break; } }
    if(ni < 0 || blocks[ni].level < lv) return;
    var niEnd = ni + 1;
    while(niEnd < blocks.length && blocks[niEnd].level > lv) niEnd++;
    blocks.splice(idx, end - idx);
    var target = niEnd - (end - idx);
    for(var t = 0; t < sub.length; t++) blocks.splice(target + t, 0, sub[t]);
  }
  save(); renderOutline(); renderStatus(); focusBlock(sub[0].id);
}

/* ================= 点击 ================= */
els.editor.addEventListener('click', function(e){
  var hint = e.target.closest('.empty-hint');
  if(hint){
    cur().blocks.push(makeBlock('', 0));
    save(); renderOutline(); focusBlock(cur().blocks[0].id);
    return;
  }
  var act = e.target.closest('[data-act]');
  if(!act) return;
  var idx = findBlock(act.closest('.blk').dataset.id);
  if(idx < 0) return;
  var blocks = cur().blocks;

  if(act.dataset.act === 'fold'){
    blocks[idx].collapsed = !blocks[idx].collapsed;
    save(); renderOutline();
  }
  if(act.dataset.act === 'del'){
    var lv = blocks[idx].level, end = idx + 1;
    while(end < blocks.length && blocks[end].level > lv) end++;
    blocks.splice(idx, end - idx);
    if(!blocks.length) blocks.push(makeBlock('', 0));
    save(); renderOutline(); renderStatus();
  }
});

els.mmCanvas.addEventListener('click', function(e){
  var node = e.target.closest('.mn.foldable');
  if(!node) return;
  var i = findBlock(node.getAttribute('data-mid'));
  if(i < 0) return;
  cur().blocks[i].collapsed = !cur().blocks[i].collapsed;
  save(); renderMap();
});

/* ================= 文档 ================= */
els.docList.addEventListener('click', function(e){
  var del = e.target.closest('[data-del]');
  if(del){
    e.stopPropagation();
    if(store.docs.length <= 1){ toast('至少保留一篇文档'); return; }
    var id = del.getAttribute('data-del');
    store.docs = store.docs.filter(function(d){ return d.id !== id; });
    if(store.currentId === id) store.currentId = store.docs[0].id;
    save(); renderAll(); toast('已删除');
    return;
  }
  var item = e.target.closest('.doc-item');
  if(!item || item.dataset.id === store.currentId) return;
  store.currentId = item.dataset.id;
  save(); renderAll();
  closeSideIfNarrow();
});

$('#newDocBtn').addEventListener('click', function(){
  var d = { id: uid(), title: '未命名大纲', blocks: [makeBlock('', 0)] };
  store.docs.unshift(d);
  store.currentId = d.id;
  save(); renderAll();
  closeSideIfNarrow();
  setTimeout(function(){
    if(store.view === 'map'){ store.view = 'outline'; renderStage(); }
    focusBlock(d.blocks[0].id);
    els.docTitle.select();
  }, 30);
});

els.docTitle.addEventListener('input', function(){
  cur().title = els.docTitle.value;
  renderSidebar();
  if(store.view === 'map') renderMap();
  save();
});
els.docTitle.addEventListener('keydown', function(e){
  if(e.key === 'Enter'){ e.preventDefault(); els.docTitle.blur(); }
});

/* ================= 视图 / 主题 / 菜单 ================= */
viewBtns.forEach(function(btn){
  btn.addEventListener('click', function(){
    if(store.view === btn.dataset.view) return;
    store.view = btn.dataset.view;
    save(); renderStage();
  });
});
var themeMenuEl = $('#themeMenu');
els.themeBtn.addEventListener('click', function(e){
  e.stopPropagation();
  els.exportMenu.classList.remove('open');
  themeMenuEl.classList.toggle('open');
});
themeMenuEl.addEventListener('click', function(e){
  var b = e.target.closest('[data-th]');
  if(!b) return;
  store.theme = b.getAttribute('data-th');
  applyTheme(); save();
  if(store.view === 'map') renderMap();
  themeMenuEl.classList.remove('open');
});
$('#exportBtn').addEventListener('click', function(e){
  e.stopPropagation(); els.exportMenu.classList.toggle('open');
});
document.addEventListener('click', function(){
  els.exportMenu.classList.remove('open');
  var tm = document.getElementById('themeMenu');
  if(tm) tm.classList.remove('open');
});

/* ================= 侧栏开合（移动端） ================= */
function setSide(open){
  els.sidebar.classList.toggle('open', open);
  var m = $('#sideMask');
  if(m) m.classList.toggle('show', open);
}
function closeSideIfNarrow(){
  if(els.sidebar.classList.contains('open')) setSide(false);
}
$('#menuBtn').addEventListener('click', function(e){
  e.stopPropagation();
  setSide(!els.sidebar.classList.contains('open'));
});
$('#sideClose').addEventListener('click', function(e){
  e.stopPropagation();
  setSide(false);
});
$('#sideMask').addEventListener('click', function(){ setSide(false); });

/* 手机上向左滑动侧栏也能收起 */
var sideTouch = { x:0, y:0, on:false };
els.sidebar.addEventListener('touchstart', function(e){
  if(e.touches.length !== 1) return;
  sideTouch.on = true;
  sideTouch.x = e.touches[0].clientX;
  sideTouch.y = e.touches[0].clientY;
}, { passive: true });
els.sidebar.addEventListener('touchend', function(e){
  if(!sideTouch.on) return;
  sideTouch.on = false;
  var t = e.changedTouches[0];
  var dx = t.clientX - sideTouch.x;
  var dy = t.clientY - sideTouch.y;
  if(dx < -46 && Math.abs(dy) < 70) setSide(false);
}, { passive: true });

/* ================= 导出 ================= */
function download(name, content, mime){
  var blob = new Blob([content], { type: (mime || 'text/plain') + ';charset=utf-8' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(function(){ URL.revokeObjectURL(url); }, 1500);
}

/* ================= 导入：JSON / OPML / FreeMind / Markdown ================= */
function importDocsFromText(text){
  var data = JSON.parse(text);
  var list = Array.isArray(data.docs) ? data.docs : (data && data.blocks ? [data] : null);
  if(!list) return 0;
  var added = 0;
  list.forEach(function(d){
    if(!d || !Array.isArray(d.blocks)) return;
    d.id = uid();
    d.blocks.forEach(function(b){ b.id = uid(); b.level = Math.max(0, Math.min(9, b.level | 0)); });
    d.title = d.title || '导入的大纲';
    store.docs.push(d); added++;
  });
  if(added){
    store.currentId = store.docs[store.docs.length - 1].id;
    save(); renderAll();
  }
  return added;
}

/* ---- 缩进列表（Markdown / 纯文本）→ 层级 ---- */
function itemsToBlocks(items){
  var inds = [], blocks = [], prev = 0;
  items.forEach(function(it){ if(inds.indexOf(it.indent) < 0) inds.push(it.indent); });
  inds.sort(function(a, b){ return a - b; });
  items.forEach(function(it){
    var lv = inds.indexOf(it.indent);
    if(lv < 0) lv = 0;
    if(!blocks.length) lv = 0;
    else if(lv > prev + 1) lv = prev + 1;
    prev = lv;
    blocks.push({ level: Math.min(9, lv), text: it.text });
  });
  return blocks;
}
function parseIndentText(text){
  var lines = String(text).replace(/\r\n?/g, '\n').split('\n');
  var title = '', items = [];
  lines.forEach(function(raw){
    if(!raw.trim()) return;
    var h = raw.match(/^(#{1,6})\s+(.*)$/);
    if(h){
      if(!title && !items.length){ title = h[2].trim(); return; }
      items.push({ indent: (h[1].length - 1) * 2, text: h[2].trim() });
      return;
    }
    var m = raw.match(/^([ \t]*)(?:[-*+]\s+|\d+[.)]\s+|·\s*)?(.*)$/);
    if(!m) return;
    var indent = m[1].replace(/\t/g, '  ').length;
    var txt = (m[2] || '').trim();
    if(!txt) return;
    items.push({ indent: indent, text: txt });
  });
  return { title: title, blocks: itemsToBlocks(items) };
}

/* ---- OPML ---- */
function parseOPML(text){
  var doc = new DOMParser().parseFromString(text, 'text/xml');
  if(doc.querySelector('parsererror')) return null;
  var body = doc.querySelector('body');
  if(!body) return null;
  var out = [];
  (function walk(parent, lv){
    var kids = parent.children || [];
    for(var i = 0; i < kids.length; i++){
      var c = kids[i];
      if(!c.tagName || c.tagName.toLowerCase() !== 'outline') continue;
      var t = c.getAttribute('text') || c.getAttribute('title') || '';
      out.push({ level: lv, text: (t || '').trim() });
      walk(c, lv + 1);
    }
  })(body, 0);
  var ttl = '';
  var headTitle = doc.querySelector('head title');
  if(headTitle) ttl = (headTitle.textContent || '').trim();
  return { title: ttl, blocks: out };
}

/* ---- FreeMind (.mm) ---- */
function parseFreeMind(text){
  var doc = new DOMParser().parseFromString(text, 'text/xml');
  if(doc.querySelector('parsererror')) return null;
  var map = doc.querySelector('map');
  if(!map) return null;
  var out = [];
  (function walk(parent, lv){
    var kids = parent.children || [];
    for(var i = 0; i < kids.length; i++){
      var c = kids[i];
      if(!c.tagName || c.tagName.toLowerCase() !== 'node') continue;
      var t = c.getAttribute('TEXT') || c.getAttribute('text') || '';
      if(!t){
        for(var k = 0; k < c.children.length; k++){
          if(c.children[k].tagName.toLowerCase() === 'richcontent'){
            t = (c.children[k].textContent || '').replace(/\s+/g, ' ').trim();
            break;
          }
        }
      }
      out.push({ level: lv, text: (t || '').trim() });
      walk(c, lv + 1);
    }
  })(map, 0);
  return { title: '', blocks: out };
}

/* ---- 统一入口：按内容自动识别格式 ---- */
function importAnyFile(name, text){
  var lower = String(name || '').toLowerCase();
  var added = 0;

  if(/\.xmind$/.test(lower)){
    toast('XMind 文件暂不支持，请另存为 OPML 或 Markdown 再导入');
    return 0;
  }
  if(/\.json$/.test(lower) || /^\s*[\{\[]/.test(text)){
    try{ added = importDocsFromText(text); }catch(e){ added = 0; }
    if(added) return added;
  }

  var parsed = null;
  if(/\.mm$/.test(lower) || /<map[\s>]/i.test(text)) parsed = parseFreeMind(text);
  if(!parsed && (/\.opml$/i.test(lower) || /\.xml$/i.test(lower) || /<opml[\s>]/i.test(text))) parsed = parseOPML(text);
  if(!parsed) parsed = parseIndentText(text);

  if(!parsed || !parsed.blocks || !parsed.blocks.length){ toast('没有解析到内容'); return 0; }

  var doc = {
    id: uid(),
    title: parsed.title || (String(name || '').replace(/\.[^.]+$/, '') || '导入的大纲'),
    blocks: parsed.blocks.map(function(b){ return makeBlock(b.text, Math.max(0, Math.min(9, b.level | 0))); })
  };
  store.docs.push(doc);
  store.currentId = doc.id;
  save(); renderAll();
  return 1;
}
window.MX = { importAnyFile: importAnyFile, parseIndentText: parseIndentText, parseOPML: parseOPML, parseFreeMind: parseFreeMind };

var importInput = document.getElementById('importFile');
if(importInput){
  importInput.addEventListener('change', function(){
    var f = importInput.files && importInput.files[0];
    if(!f) return;
    var fr = new FileReader();
    fr.onload = function(){
      try{
        var n = importAnyFile(f.name, fr.result);
        if(n) toast('已导入「' + cur().title + '」');
      }catch(err){
        toast('文件格式不对，无法导入');
      }
    };
    fr.readAsText(f);
    importInput.value = '';
  });
}

els.exportMenu.addEventListener('click', function(e){
  var btn = e.target.closest('[data-exp]');
  if(!btn) return;
  var doc = cur();
  if(btn.dataset.exp === 'md'){
    var lines = ['# ' + (doc.title || '未命名大纲'), ''];
    doc.blocks.forEach(function(b){ lines.push('\t'.repeat(b.level) + '- ' + (b.text || '')); });
    download((doc.title || '大纲') + '.md', lines.join('\n'), 'text/markdown');
    toast('已导出 Markdown');
  }
  if(btn.dataset.exp === 'txt'){
    var t = doc.blocks.map(function(b){ return '  '.repeat(b.level) + '· ' + (b.text || ''); }).join('\n');
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(t).then(function(){ toast('纯文本已复制'); }, function(){ toast('复制失败'); });
    }else{ toast('当前环境不支持自动复制'); }
  }
  if(btn.dataset.exp === 'json'){
    download((doc.title || '大纲') + '.json', JSON.stringify(doc, null, 2), 'application/json');
    toast('已导出 JSON 备份');
  }
  if(btn.dataset.exp === 'imp'){
    if(importInput) importInput.click();
    els.exportMenu.classList.remove('open');
    return;
  }
  els.exportMenu.classList.remove('open');
});

document.addEventListener('keydown', function(e){
  if(!(e.ctrlKey || e.metaKey)) return;
  if(e.key === 's' || e.key === 'S'){ e.preventDefault(); saveToFile(e.shiftKey); return; }
  if(e.key === 'e'){ e.preventDefault(); els.exportMenu.classList.toggle('open'); }
});

/* 保存按钮 / 状态栏：主动存盘，首次会弹出「另存为」询问位置 */
var saveBtnEl = document.getElementById('saveBtn');
if(saveBtnEl) saveBtnEl.addEventListener('click', function(){ saveToFile(false); });
var saveStateEl = document.getElementById('saveState');
if(saveStateEl) saveStateEl.addEventListener('click', function(){ saveToFile(false); });
window.addEventListener('beforeunload', function(e){
  if(!dirty) return;
  e.preventDefault(); e.returnValue = '';
});

window.addEventListener('resize', function(){
  if(store.view === 'map') renderMap();
});

renderAll();
if(localStorage.getItem(LS_KEY)) setSaveState('已保存到本机 · 点此另存', false);
else save();
})();
