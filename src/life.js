/* 幕写 · 大纲笔记 —— 休息一下：「人生」文字模拟小游戏 */
(function(){
'use strict';

var $ = function(s){ return document.querySelector(s); };
var NS = 'http://www.w3.org/2000/svg';

var LIFE = [
  {
    stage: '出 生',
    text: '凌晨三点，产房的灯白得刺眼。\n你哭出第一声，声音很响。护士说：这孩子肺好。\n没有人问过你，愿不愿意来。',
    opts: [
      { t: '睁开眼睛，看看这个世界', e: {mind:1}, note: '你看见的第一样东西是一盏灯。后来你才明白，很多事都像那盏灯——亮，但刺眼。' },
      { t: '哭得更大声一点', e: {heart:1}, note: '你还不会说话，就已经懂得怎么让人听见你。这本领，你会用上一辈子。' },
      { t: '安静下来，听听周围', e: {calm:1}, note: '你决定先听。世界很吵，但有些人正是靠着安静活到最后的。' },
      { t: '抓住那根伸过来的手指', e: {heart:1,calm:1}, note: '你抓住了。人的一生，说到底就是在无数次松手之间，努力抓住点什么。' },
      { t: '睡着了，不管这些', e: {free:1,calm:1}, note: '你睡了。有些人一出生就懂：世界不会因为你不看它，就停下来。' }
    ]
  },
  {
    stage: '七 岁',
    text: '七岁。商场里，父母替你做决定：一架二手钢琴，或者一双球鞋。\n你两只手都伸出去过，最后只能收回一只。',
    opts: [
      { t: '选钢琴', e: {mind:1,wealth:1}, note: '琴键冰凉。你学会了一件事：坐得住，就能换来看起来体面的东西。' },
      { t: '选球鞋', e: {free:1,heart:1}, note: '球鞋破得快。但你跑起来的时候，没人叫得住你。' },
      { t: '都不要，蹲在门口看蚂蚁', e: {calm:1,mind:1}, note: '你看了四十分钟蚂蚁搬家。那天没人夸你，可你记了一辈子。' },
      { t: '把两样都推回去：我不想要', e: {free:2}, note: '你第一次说出“我不要”。这句话很难说，也很贵，往后你要练习很多年。' },
      { t: '问：为什么只能选一样', e: {mind:2}, note: '没人回答你。你从那天起，对所有“只能这样”的说法都留着一点怀疑。' }
    ]
  },
  {
    stage: '十五岁',
    text: '十五岁。班里有一个人被所有人孤立。\n下午，他们笑着问你：你也觉得他很奇怪吧？',
    opts: [
      { t: '说他也有他的道理', e: {heart:2}, note: '那天之后，你也变得有点奇怪。奇怪的人，会互相认得。' },
      { t: '跟着笑一笑', e: {wealth:2}, note: '你笑得很好看。合群是有代价的，只是账单要过很多年才寄到。' },
      { t: '什么也不说，坐到他旁边', e: {heart:1,calm:1}, note: '你一个字都没说。有些善意不需要台词，坐过去就够了。' },
      { t: '私下告诉他：他们在议论你', e: {heart:1,mind:1}, note: '你冒了风险。善意有时不是温柔，而是把消息递过去的勇气。' },
      { t: '回家问大人：人为什么会这样', e: {mind:2}, note: '大人的回答含含糊糊。你第一次发现，成年人也未必懂自己在做什么。' }
    ]
  },
  {
    stage: '二十二岁',
    text: '二十二岁。桌上摆着三样东西：一份大厂 offer，一张去陌生城市的车票，一张回家的车票。',
    opts: [
      { t: '去大厂', e: {wealth:2}, note: '工资条上的数字让你第一次觉得安全。你在格子间里学会了另一种算术：用时间换钱。' },
      { t: '去陌生的城市', e: {free:2}, note: '房租很贵，床很小。可你推开门，就能看见没见过的天。' },
      { t: '回家', e: {calm:2,heart:1}, note: '家乡的路还是那条路。有人说这是退，你觉得这是稳。' },
      { t: '三样都不选，先睡一觉再说', e: {calm:1,free:1}, note: '你把决定往后推了三天。有些选择需要的不是勇气，是等它自己凉下来。' },
      { t: '问自己：十年后想成为谁', e: {mind:2}, note: '你写下了三行字。后来的人生没照着写，但那三行字一直在。' }
    ]
  },
  {
    stage: '二十七岁',
    text: '二十七岁。有个人对你说：以后一起吧。\n你心里同时冒出两个念头：想要，和怕。',
    opts: [
      { t: '说，好', e: {heart:2}, note: '你答应了。从此你的时间不再只属于你——但那也是一种拥有。' },
      { t: '说，我还没准备好', e: {free:2}, note: '你保住了自由。只是很多年以后才发现，自由有时候只是一间没人等你的房间。' },
      { t: '沉默，把话题岔开', e: {calm:1,wealth:1}, note: '有些话当时没说出口，后来就再也找不到那个时刻了。' },
      { t: '说：我怕，但我愿意试', e: {heart:1,free:1}, note: '你没有假装不怕。承认怕，是你能给对方最诚实的东西。' },
      { t: '问对方：你想要的是我，还是一个答案', e: {mind:2}, note: '对方沉默了很久。有些问题一问出口，关系就变了——但变得清楚。' }
    ]
  },
  {
    stage: '三十二岁',
    text: '三十二岁。你被叫进办公室：升职，但要调去另一个城市；\n或者留下来，做少一点的事；或者，干脆走。',
    opts: [
      { t: '升职', e: {wealth:2}, note: '名片上的字更长了。你发现位置越高，看得越远，也越听不清下面的人在说什么。' },
      { t: '留下来，少做一点', e: {calm:2}, note: '你开始准点下班。有人替你不值，你只是想把那顿晚饭吃完。' },
      { t: '辞职', e: {free:2,mind:1}, note: '你把工牌放在桌上，走出大楼那刻有点怕。怕，但脚步是轻的。' },
      { t: '谈条件：位置我要，饭也要吃', e: {wealth:1,calm:1}, note: '你第一次把要求摆到桌面上。世界对肯开价的人，通常比对肯忍的人客气。' },
      { t: '问自己：这还是我想做的事吗', e: {mind:2}, note: '你想了很久也没答案。但问题一旦问出来，就再也放不回去了。' }
    ]
  },
  {
    stage: '四十五岁',
    text: '四十五岁。深夜电话响，是医院。\n你开车过去，路灯一盏一盏往后退。',
    opts: [
      { t: '请长假，陪着', e: {heart:2,calm:1}, note: '你放下了手上所有的事。有些账不能拖，拖了，就再也还不清了。' },
      { t: '安排最好的护理，继续工作', e: {wealth:1,calm:1}, note: '你把一切都安排得妥妥当当。妥当，是你唯一拿得出手的温柔。' },
      { t: '在车里坐了很久才上去', e: {calm:2,mind:1}, note: '你在车里坐了很久。有些眼泪不是在病房门口流的，是在停车场。' },
      { t: '打电话给多年没联系的人，说你怕', e: {heart:1,calm:1}, note: '电话那头愣了两秒。人到中年才懂，能说“我怕”的对象，一生也就那么几个。' },
      { t: '把工作交接完，然后关掉手机', e: {free:1,calm:1}, note: '那几天没人找得到你。世界照常转，你终于知道自己在哪儿。' }
    ]
  },
  {
    stage: '六十岁',
    text: '六十岁。你回到小时候住的地方。\n房子拆了，路改了名，只有那棵梧桐还在。',
    opts: [
      { t: '坐下来，等一场日落', e: {calm:2}, note: '你坐了很久。什么都没发生——这大概就是最好的事。' },
      { t: '拍张照，发给还联系得上的人', e: {heart:1,free:1}, note: '你发了出去。有人回了一个笑脸。足够了。' },
      { t: '转身走开', e: {free:1,mind:1}, note: '你没有停留。有些地方只适合记得，不适合重访。' },
      { t: '在树下给年轻的自己写一封信', e: {mind:2}, note: '你写：别急。写完才想起来，那时没人听得见这句话，现在也一样。' },
      { t: '问问附近的人：这里从前是什么样', e: {heart:1,mind:1}, note: '一个老人讲了半小时。你像在听别人的故事——那确实是别人的故事了。' }
    ]
  }
];

var LIFE_END = [
  { key:'wealth', title:'你留下一串数字',
    text:'你走的那天，账户里的数字没有跟着你走。\n你曾以为那是安全感，后来才知道那只是筹码。真正留下来的，是你在深夜里替自己算过的那些账——一本也没算清。',
    quote:'人生不是一道求最大值的题。它只要求你，在有限的时间里，尽量别太付厌自己。' },
  { key:'mind', title:'你留下一堆问题',
    text:'你一生都在追问。答案迟迟没来，问题却越来越清楚。\n你终于明白，清醒的人往往不快乐，但清醒本身，就是一种不肯将就的尊严。',
    quote:'望远镜能看见星星，却看不见脚下的路。人既要抬头，也要低头。' },
  { key:'heart', title:'你留下一屋子回声',
    text:'你把很多时间给了别人。有人记得，有人忘了，这都不重要。\n重要的是你确实爱过——爱是一种能力，它不会因为被辜负一次就失效。',
    quote:'我们活着，最终不是为了被人理解，而是为了能理解别人一次。' },
  { key:'free', title:'你留下一张地图',
    text:'你去了很多地方，换过很多身份，最后发现最难摆脱的，是自己。\n自由不是没有牵绕，而是你终于愿意为牵绕负责。',
    quote:'辽阃是好事，但人心需要一处可以关灯的地方。' },
  { key:'calm', title:'你留下一段安静',
    text:'你一生没什么大事。太阳升起、落下，你都在。\n别人赶路的时候，你在听水声。后来你懂得，时间并不奖励赶路的人，它只是流过所有人。',
    quote:'不慌，是这个世上最难的一种富有。' }
];

var L_LABELS = [['wealth','财富'],['mind','见识'],['heart','情感'],['free','自由'],['calm','安宁']];
var L = { i:0, started:false, s:{ wealth:0, mind:0, heart:0, free:0, calm:0 } };
var lEls = {
  mask: $('#gmask'), wrap: $('#lifeWrap'), stage: $('#lifeStage'),
  text: $('#lifeText'), note: $('#lifeNote'), opts: $('#lifeOpts'), stats: $('#lifeStats')
};

var L_ANCHORS = [[162,60],[164,44],[142,88],[54,90],[52,75],[64,34],[57,18],[110,13],[96,78],[140,62],[94,96],[88,46],[120,20],[74,66],[132,52],[86,68]];

function lScene(){
  var scene = document.querySelector('.life-scene');
  var layer = document.getElementById('lifeLeaves');
  var ground = document.getElementById('lifeGround');
  if(!scene || !layer) return;
  var total = LIFE.length;
  var i = Math.min(L.i, total);
  var p = i / total;
  var mix = function(a, b, t){ return Math.round(a + (b - a) * t); };
  scene.style.setProperty('--leaf-c', 'rgb(' + mix(118,196,p) + ',' + mix(142,146,p) + ',' + mix(112,52,p) + ')');
  scene.style.setProperty('--crown-c', 'rgb(' + mix(139,188,p) + ',' + mix(155,138,p) + ',' + mix(133,70,p) + ')');
  var ended = i >= total;
  scene.classList.toggle('withered', ended);
  var n = ended ? 0 : 7 + Math.round(p * 13);
  while(layer.firstChild) layer.removeChild(layer.firstChild);
  if(ground){ while(ground.firstChild) ground.removeChild(ground.firstChild); }
  var k, el, g;
  for(k = 0; k < n; k++){
    el = document.createElementNS(NS, 'ellipse');
    var an = L_ANCHORS[(k * 5) % L_ANCHORS.length];
    el.setAttribute('cx', (an[0] + Math.random() * 20 - 10).toFixed(1));
    el.setAttribute('cy', (an[1] + Math.random() * 20 - 10).toFixed(1));
    el.setAttribute('rx', (3.4 + Math.random() * 2.4).toFixed(1));
    el.setAttribute('ry', (1.5 + Math.random() * 1).toFixed(1));
    el.setAttribute('class', 'leaf');
    el.style.animationDelay = (-Math.random() * 8).toFixed(2) + 's';
    el.style.animationDuration = (7 + Math.random() * 4).toFixed(1) + 's';
    layer.appendChild(el);
  }
  if(ended && ground){
    for(k = 0; k < 9; k++){
      g = document.createElementNS(NS, 'ellipse');
      g.setAttribute('cx', (30 + Math.random() * 165).toFixed(1));
      g.setAttribute('cy', (128 + Math.random() * 12).toFixed(1));
      g.setAttribute('rx', (3.6 + Math.random() * 2).toFixed(1));
      g.setAttribute('ry', (1.5 + Math.random() * 0.8).toFixed(1));
      g.setAttribute('class', 'ground-leaf');
      g.style.transform = 'rotate(' + Math.round(Math.random() * 180 - 90) + 'deg)';
      ground.appendChild(g);
    }
  }
}
function lStats(){
  var html = '';
  for(var i=0;i<L_LABELS.length;i++){
    var k = L_LABELS[i][0];
    var n = L_LABELS[i][1];
    var v = Math.min(100, L.s[k] * 12);
    html += '<div class="life-stat"><i><b style="width:' + v + '%"></b></i><span>' + n + '</span></div>';
  }
  lEls.stats.innerHTML = html;
}
function lReset(){
  L.i = 0;
  L.s = { wealth:0, mind:0, heart:0, free:0, calm:0 };
  lRender();
}
function lRender(){
  var sc = LIFE[L.i];
  lEls.wrap.scrollTop = 0;
  lStats();
  lScene();
  if(!sc){
    var best = 'wealth', bv = -1;
    for(var j=0;j<L_LABELS.length;j++){
      var key = L_LABELS[j][0];
      if(L.s[key] > bv){ bv = L.s[key]; best = key; }
    }
    var end = LIFE_END[0];
    for(var m=0;m<LIFE_END.length;m++){ if(LIFE_END[m].key === best) end = LIFE_END[m]; }
    lEls.stage.textContent = '终 局';
    lEls.text.className = 'life-text';
    lEls.text.innerHTML = '<div class="life-end-title">' + end.title + '</div>' +
      '<div>' + end.text.replace(/\n/g, '<br>') + '</div>' +
      '<div class="life-quote">' + end.quote + '</div>';
    lEls.note.style.display = 'none';
    lEls.opts.innerHTML = '<button class="life-opt more" data-act="again">再活一次</button>';
    return;
  }
  lEls.stage.textContent = sc.stage;
  lEls.text.className = 'life-text';
  lEls.text.textContent = sc.text;
  lEls.note.style.display = 'none';
  var h = '';
  for(var k=0;k<sc.opts.length;k++){
    h += '<button class="life-opt" data-act="pick" data-i="' + k + '">' + sc.opts[k].t + '</button>';
  }
  lEls.opts.innerHTML = h;
}
function lPick(idx){
  var sc = LIFE[L.i];
  if(!sc) return;
  var op = sc.opts[idx];
  if(!op) return;
  for(var k in op.e){
    if(op.e.hasOwnProperty(k)) L.s[k] = (L.s[k] || 0) + op.e[k];
  }
  lStats();
  lEls.note.style.display = 'block';
  lEls.note.textContent = op.note;
  lEls.opts.innerHTML = '<button class="life-opt more" data-act="next">继续</button>';
  L.i++;
  lEls.wrap.scrollTop = lEls.wrap.scrollHeight;
}

lEls.opts.addEventListener('click', function(e){
  var b = e.target.closest('[data-act]');
  if(!b) return;
  var act = b.getAttribute('data-act');
  if(act === 'pick') lPick(parseInt(b.getAttribute('data-i'), 10));
  else if(act === 'next') lRender();
  else if(act === 'again') lReset();
});

$('#gameBtn').addEventListener('click', function(e){
  e.stopPropagation();
  lEls.mask.classList.add('open');
  if(!L.started){ L.started = true; lReset(); }
  else { lStats(); }
});
$('#lifeReset').addEventListener('click', function(){ lReset(); });
$('#gclose').addEventListener('click', function(){ lEls.mask.classList.remove('open'); });
lEls.mask.addEventListener('click', function(e){
  if(e.target === lEls.mask) lEls.mask.classList.remove('open');
});
document.addEventListener('keydown', function(e){
  if(e.key === 'Escape' && lEls.mask.classList.contains('open')) lEls.mask.classList.remove('open');
});
})();
