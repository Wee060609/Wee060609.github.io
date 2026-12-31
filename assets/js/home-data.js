/* One introduction for every entry point. */
var BELIEF = {
  head: ['我是个什么都想学一点的人。','也喜欢把学到的东西串起来。'],
  mid: [
    {kw:'学设计',post:'，我开始留意人们先看到什么。'},
    {kw:'学技术',post:'，我学会了动手验证想法。'},
    {kw:'对商业的好奇',post:'，又让我想知道——'}
  ],
  final: [
    {pre:'这件事，',em:'谁会需要',post:'？'},
    {pre:'又怎样让它',em:'一直有用',post:'？'}
  ]
};

/* 第二轮补充修改：简介 Part3 三个文件夹（React Bits Folder Float 风格）。
   悬停打开、真实项目缩略图像照片一样探出；点击去向沿用原三个入口。 */
var FOLDERS = [
  { key: 'product', name: '做产品', href: '#/detail/guanmo',
    shots: [
      { src: 'assets/folio/cover-yunzhengji.jpg', alt: '云征纪' },
      { src: 'assets/folio/cover-guanmo.jpg', alt: '观默 STILL' },
      { src: 'assets/folio/cover-sansu.jpg', alt: '三苏文创' }
    ] },
  { key: 'roles', name: '画角色', href: '#/detail/yunyuanlu',
    shots: [
      { src: 'assets/folio/cover-xueshan.jpg', alt: '雪山萌卫队' },
      { src: 'assets/folio/cover-yunyuanlu.jpg', alt: '云鸢录' },
      { src: 'assets/folio/cover-meibao.jpg', alt: '煤宝' }
    ] },
  { key: 'tools', name: '试工具', scroll: 's06',
    shots: [
      { src: 'assets/wf/DcZsbAIrRoiWrLxT5dccB1mWnRd.jpg', alt: 'IP 创作流程' },
      { src: 'assets/wf/Ivxjbp76EoL3eqxR4hac2gHRnWb.jpg', alt: '公众号工作流' },
      { src: 'assets/wf/LhgObrUOfogwUgx3aXOcLrIrnob.jpg', alt: '论文研读' }
    ] }
];

/* 第二轮补充修改：观默引子（原简介开头短句 + 链接）移到作品展示区，作为观默项目的引子 */
var GUANMO_HOOK = {
  text: '第一次打开冥想 App，能不能少选几次，早点开始？',
  link: '看看我怎么做《观默》',
  href: '#/detail/guanmo'
};

/* 封面原始比例（不裁切作品封面上的字） */
var COVER_RATIO = {
  guanmo: '1600 / 900',
  yunzhengji: '1600 / 1000',
  xueshan: '1600 / 900',
  sansu: '1600 / 1000',
  meibao: '1600 / 1000',
  yunyuanlu: '1600 / 1000',
  pingmian: '1600 / 1000'
};

/* 设计作品：短名与详情锚点（详情路由沿用 #/detail/<key>） */
var WORK_META = {
  guanmo:     { short: '观默 STILL',   alt: '观默 STILL：冥想 App 品牌与界面封面' },
  yunzhengji: { short: '云征纪',       alt: '云征纪：红色文旅 App 与星伢 IP 封面' },
  xueshan:    { short: '雪山萌卫队',   alt: '雪山萌卫队：雪豹、小熊猫、兔狲角色三视图封面' },
  sansu:      { short: '三苏文创',     alt: '三苏文创：Q 版三苏 IP 与文创产品封面' },
  meibao:     { short: '煤宝 · 厂韵城脉', alt: '煤宝：矿工盲盒 IP 与海报封面' },
  yunyuanlu:  { short: '云鸢录',       alt: '云鸢录：潍坊风筝 IP 龙小鸢与云悠悠封面' },
  pingmian:   { short: '平面设计练习', alt: '平面设计练习：海报与物料拼贴封面' }
};

/* Examples of working documents, independent of a specific discipline. */
var WORKFLOW = [
  {name:'明确目标',title:'先想清楚，最后谁会用它？',text:'接到任务，我先问清楚谁来用、在什么场合用、希望对方看完或用完后做什么。再和大家确认，做到什么程度就算完成。',
   output:'一页任务说明',items:['要解决的问题和使用场景','交付时间、形式和验收标准']},
  {name:'拆解任务',title:'最容易耽误进度的是哪一步？',text:'我从交付日往前排，把需要等别人确认的事先提出来。遇到拿不准的地方，先挑成本最低的方式试一次，再决定怎么分配时间。',
   output:'一张执行清单',items:['谁负责、什么时候确认','先做什么，哪些可以晚一点']},
  {name:'小步验证',title:'先拿一小部分给人试。',text:'一篇推文，先排一段图文。一组角色，先定一个造型。我会请实际使用的人看第一版，记下他们停下来或需要解释的地方，再改下一版。',
   output:'一份样稿和反馈',items:['记录对方实际遇到的困难','先改影响使用的地方，再打磨细节']},
  {name:'交付复盘',title:'换个人接手，也能顺利继续吗？',text:'我按最初约定逐项检查，在实际使用的设备上走一遍。交付时把成品、源文件和使用说明分开放，再记下这次返工的原因。',
   output:'一套可接手的文件',items:['标清最终版本、文件用途和位置','把容易漏掉的步骤补进下次的检查表']}
];

/* 引擎练习入口（其余四张来自 AI_CARDS） */
var ENGINE_CARD = {
  id: 'engine', name: 'UE / Unity 实验', tag: '引擎实验', img: ENGINE_COVER,
  one: 'Unity 与 UE5 的 9 个课堂实验：从能走动的白模校园，到 XR 抓取与 AR 识别，每段录屏对应一份同编号的实验报告。',
  enter: '看 9 段实验录屏'
};

/* 作品按内容分类。 */
var WORK_LIST = [
  { id: 'pm', role: 'pm', title: '产品策划与体验',   href: 'files/pm-work.pdf',    size: '10 页' },
  { id: 'ui', role: 'ui', title: 'UI 与交互设计',    href: 'files/ui-work.pdf',    size: '11 页' },
  { id: 'ip', role: 'ip', title: '平面与品牌视觉',   href: 'files/brand-work.pdf', size: '10 页' }
];

var CONTACT_EMAIL = '19053637501@163.com';