/* 字体切换模块：自带样式与按钮，只依赖页面已有的 .export-wrap / .iconbtn / .menu 类 */
(function(){
  var KEY = 'muxie_font_v1';
  var FONTS = [
    {id:'default', name:'默认黑体', css:'-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif'},
    {id:'song', name:'宋体', css:'"Songti SC","SimSun","STSong",serif'},
    {id:'kai', name:'楷体', css:'"Kaiti SC","KaiTi","STKaiti",serif'},
    {id:'fangsong', name:'仿宋', css:'"FangSong","STFangsong",serif'},
    {id:'hei', name:'黑体', css:'"SimHei","Heiti SC",sans-serif'},
    {id:'deng', name:'等线', css:'"DengXian","Microsoft YaHei",sans-serif'},
    {id:'mono', name:'等宽', css:'"JetBrains Mono","Cascadia Code",Consolas,"Courier New",monospace'}
  ];

  var CSS = ''
    + ':root{--font:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif}'
    + 'html[data-font="song"]{--font:"Songti SC","SimSun","STSong",serif}'
    + 'html[data-font="kai"]{--font:"Kaiti SC","KaiTi","STKaiti",serif}'
    + 'html[data-font="fangsong"]{--font:"FangSong","STFangsong",serif}'
    + 'html[data-font="hei"]{--font:"SimHei","Heiti SC",sans-serif}'
    + 'html[data-font="deng"]{--font:"DengXian","Microsoft YaHei",sans-serif}'
    + 'html[data-font="mono"]{--font:"JetBrains Mono","Cascadia Code",Consolas,"Courier New",monospace}'
    + 'body{font-family:var(--font)}'
    + '.aa{font-size:13px;font-weight:700;letter-spacing:.3px}'
    + '.fpv{flex:1;font-size:14px;line-height:1.3}';

  if(!document.getElementById('fontStyle')){
    var st = document.createElement('style');
    st.id = 'fontStyle';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  if(!document.getElementById('fontBtn')){
    var themeBtn = document.getElementById('themeBtn');
    var themeWrap = themeBtn ? themeBtn.closest('.export-wrap') : null;
    if(!themeWrap) return;
    var wrap = document.createElement('div');
    wrap.className = 'export-wrap';
    wrap.innerHTML = '<button class="iconbtn" id="fontBtn" title="切换字体" aria-label="切换字体"><span class="aa">Aa</span></button>'
      + '<div class="menu theme-menu" id="fontMenu"></div>';
    themeWrap.parentNode.insertBefore(wrap, themeWrap);
  }

  var btn = document.getElementById('fontBtn');
  var menu = document.getElementById('fontMenu');
  if(!btn || !menu) return;

  function menuHTML(){
    var h = '', i, f;
    for(i = 0; i < FONTS.length; i++){
      f = FONTS[i];
      h += '<button data-ft="' + f.id + '"><span class="fpv" style="font-family:' + f.css.replace(/"/g, '&#34;') + '">'
        + f.name + '</span><b class="tick">✓</b></button>';
    }
    return h;
  }

  function readId(){
    var id = '';
    try { id = localStorage.getItem(KEY) || ''; } catch(e){}
    if(!id){
      try {
        var p = JSON.parse(localStorage.getItem('muxie_prefs_v1') || '{}');
        if(p && p.font) id = p.font;
      } catch(e){}
    }
    for(var i = 0; i < FONTS.length; i++){ if(FONTS[i].id === id) return id; }
    return 'default';
  }

  function apply(){
    var id = readId();
    document.documentElement.setAttribute('data-font', id);
    var btns = menu.querySelectorAll('[data-ft]');
    for(var i = 0; i < btns.length; i++){
      btns[i].classList.toggle('on', btns[i].getAttribute('data-ft') === id);
    }
  }

  function set(id){
    try { localStorage.setItem(KEY, id); } catch(e){}
    apply();
    menu.classList.remove('open');
  }

  menu.innerHTML = menuHTML();
  apply();

  btn.addEventListener('click', function(e){
    e.stopPropagation();
    var tm = document.getElementById('themeMenu');
    if(tm) tm.classList.remove('open');
    menu.classList.toggle('open');
  });

  menu.addEventListener('click', function(e){
    var b = e.target.closest('[data-ft]');
    if(!b) return;
    e.stopPropagation();
    set(b.getAttribute('data-ft'));
  });

  document.addEventListener('click', function(){ menu.classList.remove('open'); });
})();
