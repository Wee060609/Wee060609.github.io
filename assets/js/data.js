/* willa-v2 · 首页数据层
   来源：网站线框排版图.html（PROJECTS / ROLE / CAMPUS）+ locker-land（AI_CARDS / ENGINE_LABS / WX_ARTICLES）
   所有图片路径均已指向本地 assets/。 */
var PROJECTS = {
  guanmo: {
    name: '观默 STILL',
    one: '第一次冥想，从打开 App 到开始练习，我把它拆成了四步。',
    role: '独立完成 · 产品策划 / UI·UX / 树懒形象',
    badge: '全案独立完成',
    status: 'ok', statusText: '可用作品集',
    img: 'assets/wf/Ewrobg2wBoarAkxiCLncY91UnMf.jpg',
    cover: '封面 · 观默 STILL'
  },
  yunzhengji: {
    name: '云征纪',
    one: '选一条路线，让星伢陪你边走边听。',
    role: '依照已有信息架构完成界面与视觉',
    status: 'ok', statusText: '可用作品集',
    img: 'assets/wf/SDEnbggwgoD92WxvdEjc7iIHnyd.jpg',
    cover: '封面 · 云征纪'
  },
  xueshan: {
    name: '雪山萌卫队',
    one: '雪豹、小熊猫和兔狲，怎么站在一起就像一支小队？',
    role: '主设计 · 角色差异与包装延展',
    status: 'ok', statusText: '可用作品集',
    img: 'assets/wf/SWTRbGQJEoib81xSFRzccRdGnlc.jpg',
    cover: '封面 · 雪山萌卫队'
  },
  sansu: {
    name: '三苏文创',
    one: '把《赤壁赋》做成宫灯，把乌台诗案做成一场解谜游戏。',
    role: '团队方案 · 负责视觉设计与产品落地',
    status: 'ok', statusText: '可用作品集',
    img: 'assets/wf/OOrzb9za4oPM8IxRUTHcOoL4nKe.jpg',
    cover: '封面 · 三苏文创'
  },
  meibao: {
    name: '煤宝 · 厂韵城脉',
    one: '矿工煤宝有五位矿石伙伴，拆开盲盒就能认识它们。',
    role: '团队主设计 · 盲盒形象 / 海报设计 / 终期答辩',
    status: 'ok', statusText: '可用作品集',
    img: 'assets/wf/XHG7b9gWFomasNx1EbIczXI5nfh.jpg',
    cover: '封面 · 煤宝 · 厂韵城脉'
  },
  yunyuanlu: {
    name: '云鸢录',
    one: '龙头蜈蚣风筝落了地，成了龙小鸢和云悠悠。',
    role: '独立完成 · 原创设定、绘制与延展',
    status: 'ok', statusText: '可用作品集',
    img: 'assets/wf/CZqsbFimuoOP0CxevVLcVRj2nDh.jpg',
    cover: '封面 · 云鸢录'
  },
  pingmian: {
    name: '平面设计练习',
    one: '同样一张海报，换个字重，第一眼会先看到哪里？',
    role: '独立完成 · 海报与物料练习',
    status: 'ok', statusText: '可用作品集',
    img: 'assets/wf/TsXabAZlToiUAoxM3O9cX3IDntb.jpg',
    cover: '封面 · 平面设计练习'
  }
};


var ROLE = { home: { order: ['yunzhengji', 'guanmo', 'xueshan', 'meibao', 'sansu', 'yunyuanlu', 'pingmian'] } };

/* ==========================================================================
   CAMPUS（精修 B）：首页「校园经历」时间线数据
   字段：yr 原始日期 / yBig 中线左侧大年份 / ySub 小字准确起止
        role 左列大字角色或事件 / org 左列小字单位
        kind shots(多图扇形) | single(单图) | certs2(两张证书) | awards(奖项列表+证书) | none
        shots: [路径, 说明, 真实宽, 真实高]；awards: { name 奖项名, proj 项目, year 年份, img, cap }
   说明：所有宽高均按 assets/wf 下当前文件实测读取，用于等比排版与相册，不裁切。
   ========================================================================== */
var CAMPUS = [
  {
    yr: '2024.09 — 2025.06', yBig: '2024–25', ySub: '2024.09 — 2025.06',
    role: '宣传部干事', org: '传媒学院', kind: 'shots', main: 3, side: [0, 2],
    title: '传媒学院宣传部 · 干事',
    desc: '负责新闻稿撰写、公众号排版与独立发布、活动摄影摄像、视频剪辑与修片。',
    tags: ['公众号运营', '摄影摄像', '视频剪辑'],
    shots: [
      ['assets/wf/Nmgrbf2qcoRLrrxHI4zcVkvmnNX.jpg', '活动摄影', 959, 1279],
      ['assets/wf/PTfbbmm0WotqKIx6AUdcEl3Wnxf.jpg', '操场取景', 1280, 720],
      ['assets/wf/XSLNbufYDoZrkFxAOgjci4n8nto.jpg', '宣传部工作照', 959, 1279],
      ['assets/wf/T9cqbxqUkobRiZxhT5CcYuD5nQf.jpg', '活动现场志愿者', 719, 1279],
      ['assets/wf/WrLGbpRoroqOt6xoYxKcMSTxnvg.jpg', '现场活动电脑控台', 1280, 720],
      ['assets/wf/B5kGbjuaWoIhxnx64Q7cfbV4nrf.jpg', '年末推文与素材整理', 1280, 962]
    ]
  },
  {
    yr: '2025 — 2026', yBig: '2025–26', ySub: '2025.12 — 2026.02',
    role: '视觉设计', org: '潍坊学院', kind: 'works',
    title: '潍坊学院 · 视觉设计',
    desc: '为学校设计了十二个月的回顾长图、2026 元旦海报和六款微信红包封面。',
    tags: ['海报', '红包封面', '月度总结'],
    works: [
      { img: 'assets/newyear/summary-2025.jpg', w: 1080, h: 5067, label: '月度总结', sub: '2025 年度回顾',
        title: '潍院2025：十二个月的奋进刻度',
        url: 'https://mp.weixin.qq.com/s/y2l92B1l1x3LIAWeXO0ZPA' },
      { img: 'assets/newyear/poster-2026.jpg', w: 1080, h: 2337, label: '新年海报', sub: '2026 元旦海报',
        title: '元启新篇，潍院常伴｜2026专属日历上线',
        url: 'https://mp.weixin.qq.com/s?__biz=MzIxMTIzMjg3Nw==&mid=2652088175&idx=1&sn=80b989b87dc0d4fc6d206bd1ff811cb5&chksm=8d30a47575ee7a1e52a642c44ea36a5527195a7d7fd582747aa3cda3864758643b60df7b8416&mpshare=1&scene=24&srcid=1219QxXBzIOtaZufLUaIoOjC&sharer_shareinfo=9d315f0e6bd69fe5aa4da1a277e4d643&sharer_shareinfo_first=9d315f0e6bd69fe5aa4da1a277e4d643#rd' },
      { img: 'assets/newyear/packet-1.jpg', w: 957, h: 1584, label: '红包封面', sub: '潍院专属红包封面',
        title: '小年到，福将至|潍院专属红包来咯！',
        url: 'https://mp.weixin.qq.com/s?__biz=MzIxMTIzMjg3Nw==&mid=2652090765&idx=1&sn=b015ebf48c3836867a9b21e6d07a504a&chksm=8d3a67952723108b51fc1457770598982618ffa0151fb27868a93da7ddac51c6d79d992a358a&mpshare=1&scene=24&srcid=0218IidfTxVheUBCLkOd6Lbk&sharer_shareinfo=597820982141db75cf911c918cb92e4d&sharer_shareinfo_first=597820982141db75cf911c918cb92e4d#rd' }
    ]
  },
  {
    yr: '2024 — 2025', yBig: '2024–25', ySub: '2024 — 2025',
    role: '大创立项', org: '校级大学生创新训练项目', kind: 'single',
    title: '校级大学生创新训练项目 · 立项 1 项',
    desc: '厂韵城脉 / 煤宝：主设计师，负责设计、材料整理协助与终期答辩。',
    tags: ['大创', '主设计师', '终期答辩'],
    shots: [
      ['assets/wf/CCXVb5EUHoP3mgxgtTJcimoanhh.jpg', '大创结项答辩现场', 676, 1200]
    ]
  },
  {
    yr: '2025 夏 / 2026 夏', yBig: '2025–26', ySub: '2025 夏 · 2026 夏',
    role: '校级奖学金', org: '二等奖 · 三等奖', kind: 'certs2',
    title: '校级奖学金 · 二等奖 / 三等奖',
    desc: '2025 年夏获二等奖学金，2026 年夏获三等奖学金。',
    tags: ['奖学金', '二等奖', '三等奖'],
    shots: [
      ['assets/wf/S1gpbieUDoVqqAxg4KmcFxKCn7f.jpg', '2024—2025 学年二等奖学金', 750, 1000],
      ['assets/wf/Nalcbx3xtoUGgQxWbvucmwd4nLb.jpg', '2025—2026 学年三等奖学金', 750, 1000]
    ]
  },
  {
    yr: '2025 — 2026', yBig: '2025–26', ySub: '2025 — 2026',
    role: '设计竞赛奖', org: '12 项 · 国赛 / 省赛', kind: 'awards',
    title: '12 项设计类竞赛奖',
    desc: '中国好创意全国三等奖、东方设计奖省一等奖、东方创意之星省银奖、蓝桥杯 UI 省三等奖等。',
    tags: ['国赛', '省赛', '校级'],
    awards: [
      { name: '中国好创意 · 全国总决赛三等奖', proj: '云征纪', year: '2025', cap: '云征纪 · 中国好创意全国总决赛三等奖', img: 'assets/wf/VHbFbAaCFozEBEx6q0Jcok10nLh.jpg', w: 792, h: 1121 },
      { name: '数媒竞赛 · 全国总决赛三等奖', proj: '煤宝', year: '2025', cap: '煤宝 · 数媒竞赛全国总决赛三等奖', img: 'assets/wf/BfTxbOUyqotlFTxr0M0cXO7unNg.jpg', w: 1200, h: 848 },
      { name: '东方设计奖 · 山东赛区一等奖', proj: '红韵银章', year: '2025', cap: '红韵银章 · 东方设计奖山东赛区一等奖', img: 'assets/wf/E5EObe09LonfCDxKr5WcDse4n5d.jpg', w: 857, h: 1200 },
      { name: '东方创意之星 · 省赛银奖', proj: '云征纪', year: '2025', cap: '云征纪 · 东方创意之星省银奖', img: 'assets/wf/PtFeb12JQolpfmxo1bLcdBoKnCf.jpg', w: 793, h: 565 },
      { name: '数媒竞赛 · 山东赛区二等奖', proj: '煤宝', year: '2025', cap: '煤宝 · 数媒竞赛山东赛区二等奖', img: 'assets/wf/P1dYb6aZ1on4NQx8bLyc7HWNnKf.jpg', w: 1200, h: 848 },
      { name: '蓝桥杯 UI · 山东赛区三等奖', proj: '云征纪', year: '2026', cap: '云征纪 · 蓝桥杯 UI 山东赛区三等奖', img: 'assets/wf/XgJrbcZNAoTrM3xl7dtcsgTsnAg.jpg', w: 848, h: 1200 },
      { name: '未来设计师 · 山东赛区三等奖', proj: '三苏', year: '2025', cap: '三苏 · 未来设计师山东赛区三等奖', img: 'assets/wf/BifAbo3Tso0xwcxzEvtca6TvnWg.jpg', w: 849, h: 1200 },
      { name: '天津科技美术设计 · 三等奖', proj: '煤宝', year: '2025', cap: '煤宝 · 天津科技美术设计三等奖', img: 'assets/wf/RTeTbqWkXo8HEFxIRzLcVyEonse.jpg', w: 793, h: 560 },
      { name: '天津科技美术设计 · 三等奖', proj: '三苏', year: '2025', cap: '三苏 · 天津科技美术设计三等奖', img: 'assets/wf/Ug1RbWSjWosZ0WxRXxYcuAKFnKF.jpg', w: 793, h: 560 },
      { name: '东方创意之星 · 省赛铜奖', proj: '红韵银章', year: '2025', cap: '红韵银章 · 东方创意之星省铜奖', img: 'assets/wf/VJ9cb05lWomgdcx6Vb2clufCnRf.jpg', w: 793, h: 565 },
      { name: '东方创意之星 · 省赛铜奖', proj: '红韵银章', year: '2025', cap: '红韵银章 · 东方创意之星省铜奖', img: 'assets/wf/Lc6MbwgzEoZdcfxR4Cuc5cPQnee.jpg', w: 793, h: 565 },
      { name: '东方创意之星 · 省赛铜奖', proj: '菏泽新视界', year: '2025', cap: '菏泽新视界 · 东方创意之星省铜奖', img: 'assets/wf/WIjrbePIooQBVzxG4uGcpMn8nyf.jpg', w: 793, h: 565 }
    ]
  }
];


var AI_CARDS = [
  { id: 'ip', name: 'IP 创作流程', one: '把“做一套 IP 形象”拆成 0→7 八个阶段：先用 Profile 和 Factors 写清设定，再用首图和三视图锁住长相，最后按同一套角色锚点做延展与归档。', tag: '流程资产', img: 'assets/wf/DcZsbAIrRoiWrLxT5dccB1mWnRd.jpg', cover: 'IP skill\n流程图 / 封面占位' },
  { id: 'report', name: '产业调研', one: '7 份产业调研报告：从五家 AI 企业拆到设计行业。竞争已是「模型 + 入口 + 算力 + 商业化」的综合战，设计过程也随之变化。', tag: '行业认知', img: 'assets/wf/BsyHbCOhioB0T4xfmkXcjrbonve.jpg', cover: '产业调研报告' },
  { id: 'wechat', name: '公众号工作流', one: '在校做公众号攒下的排版与发布经验，被我写成 Skill 交给 AI：从素材、调研、成稿、配图到存进草稿箱，发布前仍然人工审核。', tag: '内容流水线', img: 'assets/wf/Ivxjbp76EoL3eqxR4hac2gHRnWb.jpg', cover: '公众号工作流\n流程图占位' },
  { id: 'paper', name: '论文研读', one: '12 篇 AI 技术、UI / HCI 与用户心理论文：每篇看原文、写中文笔记，再落回到自己的 skill、工作流和学习方式里。', tag: '阅读认知', img: 'assets/wf/LhgObrUOfogwUgx3aXOcLrIrnob.jpg', cover: '论文研读\n封面' }
];

var ENGINE_COVER = 'assets/wf/LD7vbJ77MovVr6xkAtmcyNXmn9e.jpg';

var ENGINE_LABS = [
  {
    no: '01', date: '2026-09-15', engine: 'Unity', cls: 'unity', label: 'Unity 2019',
    title: '三维场景构建与基础交互',
    desc: '搭出可行走的虚拟校园：胶囊体角色用 CharacterController 移动，靠近教学楼弹出信息面板，走到图书馆门口按 E 进入第二场景，再从出口返回。',
    tags: ['CharacterController', '触发区', '两场景切换'],
    video: 'assets/wf/AUSjb26SioEE4XxgSKEcRV1Wn5e.mp4',
    poster: 'assets/wf/ZcVQbZxzEoUuF3xOjGQcg8L2nDe.jpg'
  },
  {
    no: '02', date: '2026-09-17', engine: 'Unity', cls: 'unity', label: 'Unity',
    title: '虚拟现实基本交互：射线拾取与放置',
    desc: '操作台上摆着红方块、蓝球、绿圆柱：射线对准物体时放大并变黄高亮，按 E 拿起跟随，对准桌面再按 E 放下。',
    tags: ['Physics.Raycast', '拾取放置', '高亮反馈'],
    video: 'assets/wf/MgJ7bVWgOoQyYmxjFnEcGLlunph.mp4',
    poster: 'assets/wf/EumMb0znXo153WxfuZ6cgxtfnIf.jpg'
  },
  {
    no: '03', date: '2026-10-23', engine: 'Unity', cls: 'unity', label: 'Unity',
    title: '白模校园与 5 个交互区',
    desc: 'MainCampus 白模校园与 LibraryInterior 图书馆两场景互通：广场、教学楼、图书馆入口、阅览须知、出口 5 个交互区，按 E 弹出面板或切换场景，离开区域自动复位。',
    tags: ['InteractionZone', '统一 E 键分发', '双向切换'],
    video: 'assets/wf/BKCmbhguqolfmYxKMtZcWkF5nNh.mp4',
    poster: 'assets/wf/YlRHbUlbzoFiA6xxBMKcRYminAc.jpg'
  },
  {
    no: '04', date: '2026-10-22', engine: 'UE 5.5', cls: 'ue', label: 'UE 5.5',
    title: '虚拟文化展厅场景设计与展品自转',
    desc: 'UE 5.5 搭建 12m × 10m 展厅：4 件组合几何体展品（Exhibit_A1 / A2 / B1 / B2）匀速自转，第三人称角色可绕展台行走并验证碰撞。',
    tags: ['展厅白模', 'Rotating Movement', '碰撞验证'],
    video: 'assets/wf/TGOSbqS7coON7gxXHLJcrsDKnTe.mp4',
    poster: 'assets/wf/A0fYb4mBOoazXgxSiflc8Ip1naf.jpg'
  },
  {
    no: '05', date: '2026-10-29', engine: 'UE 5.5', cls: 'ue', label: 'UE 5.5',
    title: 'UE5 展厅搭建与靠近交互',
    desc: '给展厅换材质并布置 4 个展台；Actor 蓝图 BP_Exhibit 让展品以 90°/s 自转，角色靠近显示「靠近查看」，停留 2 秒弹出展品介绍，离开即隐藏。',
    tags: ['Actor 蓝图', 'Event Tick', '碰撞交互'],
    video: 'assets/wf/K36Qb4Ml8ohOMPxttBicibKMnqf.mp4',
    poster: 'assets/wf/GyECbaeAao5KokxwQzpcW3tnnhe.jpg'
  },
  {
    no: '06', date: '2026-11-05', engine: 'UE 5.5', cls: 'ue', label: 'UE 5.5.4',
    title: '展柜门开合：蓝图 + Timeline',
    desc: '六块木板拼成展柜，内放金色圆锥展品；角色进入触发区按 E，由 Timeline 驱动 DoorPivot 绕铰链旋转开合，用三个布尔变量管理可交互、开合与动画状态。',
    tags: ['Timeline', 'DoorPivot 铰链', '布尔状态机'],
    video: 'assets/wf/LRafbhLaOoLzCHxaufuc9l5Pnme.mp4',
    poster: 'assets/wf/JvuCbIKBeoXsvGxMXNHckwrdnrO.jpg'
  },
  {
    no: '07', date: '2026-11-12', engine: 'Unity', cls: 'unity', label: 'Unity + XR',
    title: 'Unity 射线交互：XR 展台',
    desc: '用 XR Interaction Toolkit 2.6.5 与 XR Device Simulator 搭出 XR 展台：手柄射线悬停展品时高亮变黄，选择后在右上角弹出信息面板，同一面板可复用切换。',
    tags: ['XR Interaction Toolkit', '悬停高亮', 'XR Device Simulator'],
    video: 'assets/wf/AkFnbVyOpojybSx8pwRcMGlInEf.mp4',
    poster: 'assets/wf/MWBkbOddAojeO3xu0Z3c34Iynsg.jpg'
  },
  {
    no: '08', date: '2026-11-26', engine: 'Unity', cls: 'unity', label: 'Unity + XR',
    title: 'XR 虚拟展厅：抓取、缩放与定点传送',
    desc: '在 15m × 15m 展厅里抓取三件展品，松手停驻不抛掷；滚轮调整抓取深度，J / K / R 缩放复位，握左手射线按 F 在两个传送锚点之间切换。',
    tags: ['XRGrabInteractable', '抓取缩放', 'TeleportationAnchor'],
    video: 'assets/wf/V42cbMeM0ogG8UxFpSCcKwuun1g.mp4',
    poster: 'assets/wf/Mco1bNNGvo4jevxXaDAc7tYOnmg.jpg'
  },
  {
    no: '09', date: '2026-12-03', engine: 'Vuforia / EasyAR', cls: 'unity', label: 'Vuforia + EasyAR',
    title: '多目标 AR 识别：Vuforia × EasyAR',
    desc: '大熊猫、万里长城、京剧脸谱三张识别图分别走 Vuforia 与 EasyAR；识别成功后在 16:9 面板播放对应介绍视频与文字，丢失目标自动停播淡出，键盘 1 / 2 / 3 可模拟识别。',
    tags: ['Vuforia', 'EasyAR', 'AR 图文展示'],
    video: 'assets/wf/FuzsbRpihoq9C1xA5uocMGY1nig.mp4',
    poster: 'assets/wf/T86cbsUe3oyQ5uxraLfct7NInch.jpg'
  }
];

/* AE 动效练习（2026-12-22）：与 Unity 九卡同一套展示形式——首页八张卡片进入视口自动播放，
   点卡直接进 #/detail/ai/ae/<no> 的单播放器 + 选集详情；date 字段存网页版时长。 */
var AE_LABS = [
  {
    no: '01', slug: 'yangdao', date: '3:28', engine: 'After Effects', label: '稻作文化长动画',
    feature: true, /* 完整 MG 长动画：首页 AE 模块里置顶做成通栏大卡，其余短练习排在下面 */
    title: '扬稻春秋',
    desc: '从田间稻穗与关键词字幕起笔，穿过「西周时期 ·《周礼》」「隋唐时期」等历史段落，走到「月光之城」的城楼月色，再落到宝应大米、江都大米、苏扬大米的包装与餐桌上的米饭。全片 3 分 28 秒，是 8 段里最长的一支。',
    tags: ['稻作文化', '长线叙事', '扁平插画'],
    video: 'assets/ae/01-yangdao.mp4', poster: 'assets/ae/01-yangdao.jpg', pw: 960, ph: 540
  },
  {
    no: '02', slug: 'rice-growth', date: '0:09', engine: 'After Effects', label: '稻穗图形生长',
    title: '水稻生长动画',
    desc: '白底上先画出方框与椭圆叶片，再一片片抽出稻叶、补齐顶部谷粒，最后长成一枚浅黄色的稻穗图标。',
    tags: ['图形生长', '极简白底', '稻穗'],
    video: 'assets/ae/02-rice-growth.mp4', poster: 'assets/ae/02-rice-growth.jpg', pw: 960, ph: 540
  },
  {
    no: '03', slug: 'heart-path', date: '0:07', engine: 'After Effects', label: '几何路径生长',
    title: '路径生长动画',
    desc: '白底上从一条直线起形，方框、相切圆与辅助线逐步长出来，最后收成一个粉色实心爱心：前面是几何作图，落幅是成形的爱心。',
    tags: ['路径动画', '几何作图', '爱心'],
    video: 'assets/ae/03-heart-path.mp4', poster: 'assets/ae/03-heart-path.jpg', pw: 960, ph: 540
  },
  {
    no: '04', slug: 'ripple', date: '0:30', engine: 'After Effects', label: '杯中液体循环',
    title: '波纹',
    desc: '黑底上一只粉色外带杯：橙色液体在杯底轻轻涌动，气泡从杯口上浮，杯盖与吸管保持静止，整段是可循环的液体小动效。',
    tags: ['液体质感', '循环动效', '黑底'],
    video: 'assets/ae/04-ripple.mp4', poster: 'assets/ae/04-ripple.jpg', pw: 960, ph: 540
  },
  {
    no: '05', slug: 'sea-reflection', date: '0:30', engine: 'After Effects', label: '星空海面倒影',
    title: '海浪倒影',
    desc: '深色星空下，一轮粉黄渐变的圆日悬在海平线上，倒影落在起伏的黑色海面，被波纹一点点揉碎。',
    tags: ['水面倒影', '星空氛围', '循环动效'],
    video: 'assets/ae/05-sea-reflection.mp4', poster: 'assets/ae/05-sea-reflection.jpg', pw: 960, ph: 524
  },
  {
    no: '06', slug: 'fireworks', date: '0:02', engine: 'After Effects', label: '点阵烟花迸发',
    title: '烟花迸发',
    desc: '五个光点从两侧向中间亮起，在半秒左右聚成五枚点阵烟花环，再向四周散成细屑淡出；网页版保留从起势到散尽的完整 1.7 秒。',
    tags: ['点阵粒子', '爆发节奏', '黑底'],
    video: 'assets/ae/06-fireworks.mp4', poster: 'assets/ae/06-fireworks.jpg', pw: 960, ph: 540
  },
  {
    no: '07', slug: 'battery', date: '0:30', engine: 'After Effects', label: '3D 胶囊电池',
    title: '电池动效',
    desc: '黑底电路板上，一枚粉色透明胶囊电池斜着充电：内部液体随电量晃动，黄色闪电标识发亮，底座泛出粉白高光。',
    tags: ['3D 质感', '充电循环', '黑底'],
    video: 'assets/ae/07-battery.mp4', poster: 'assets/ae/07-battery.jpg', pw: 960, ph: 524
  },
  {
    no: '08', slug: 'metaballs', date: '0:30', engine: 'After Effects', label: '融球液态动画',
    title: '融球',
    desc: '蓝、橙两组圆球在深灰底上漂浮、粘连、融成大片再分离，像液滴一样彼此拉扯。',
    tags: ['融球', '液态', '循环动效'],
    video: 'assets/ae/08-metaballs.mp4', poster: 'assets/ae/08-metaballs.jpg', pw: 960, ph: 540
  }
];

var WX_ARTICLES = [
  {"id": 1, "no": "01", "date": "2024.10.21", "account": "潍大传媒", "title": "喜报！我院“青鸟”志愿者服务队成功入选！", "roles": ["文字"], "thumb": "assets/wf/WZ2wbZfSToC36txCRLQcMiyfnCd.jpg", "url": "https://mp.weixin.qq.com/s?__biz=MzI5MjU2MDQ3NA==&mid=2247539648&idx=1&sn=cd193a4df3759f73718879c506307bd4&chksm=ed414dc475379710e5fad591f43b72180278d9fba3988b7618f41c0fc491bbe77ba5e539b09c&mpshare=1&scene=24&srcid=1219x7M4KM0HVx2Ceff1lYyP&sharer_shareinfo=30298741d86b5434751eb6d874fda9a7&sharer_shareinfo_first=30298741d86b5434751eb6d874fda9a7#rd", "credits": "文字 | 王雪媛｜编辑 | 徐陈晨｜审核 | 徐陈晨 刘奕佳｜总编 | 靳仕芳"},
  {"id": 2, "no": "02", "date": "2024.10.24", "account": "潍大传媒", "title": "理想信念宣讲团走进传媒学院开展新生入学教育理想信念宣讲活动", "roles": ["图片"], "thumb": "assets/wf/K5CnbO4FRonsLQxjFLtcuh1nnrY.jpg", "url": "https://mp.weixin.qq.com/s?__biz=MzI5MjU2MDQ3NA==&mid=2247539719&idx=3&sn=2e7b72abee08a4740165c6266537df8b&chksm=ed25ec5199df3bb82b711839f58208c3115dba3be28e8ce9eadd5afa99578c51deb258c3aec9&mpshare=1&scene=24&srcid=1219okGFqva1Fc1qu5J7YUD7&sharer_shareinfo=65ce0f1da4c5c234ff72c50d4dc6ca31&sharer_shareinfo_first=65ce0f1da4c5c234ff72c50d4dc6ca31#rd", "credits": "图片 | 王雪媛 许舒涵｜文字 | 赵雪 顿娟｜编辑 | 赵雪｜审核 | 徐陈晨 杨露｜总编 | 靳仕芳"},
  {"id": 3, "no": "03", "date": "2024.11.03", "account": "潍大传媒", "title": "传媒学院赴诸城市开展访企拓岗系列专项活动", "roles": ["参与制作"], "thumb": "assets/wf/HSsFbRUI0oFQhBxp2gdcHQMSnRh.jpg", "url": "https://mp.weixin.qq.com/s?__biz=MzI5MjU2MDQ3NA==&mid=2247540136&idx=1&sn=ef219ce919023a368bf8d7b0e5b2e51d&chksm=ed6a8b2bbc108a9bdcab61cbdc7f61eb25322ee61e875d2908dc6a18e39611cdebc3cf953764&mpshare=1&scene=24&srcid=1219oIA8M7AnMznKiFrdpGj6&sharer_shareinfo=004b8075a0e7ed22e87e6033eaabb92f&sharer_shareinfo_first=004b8075a0e7ed22e87e6033eaabb92f#rd", "credits": "图文 | 传媒学院｜编辑 | 李佳睿｜审核 | 徐陈晨 杨露｜总编 | 靳仕芳"},
  {"id": 4, "no": "04", "date": "2024.11.03", "account": "潍大传媒", "title": "我院举办2024年下半年入党积极分子培训班开班动员大会", "roles": ["编辑"], "thumb": "assets/wf/IkMubqcu0oJ75Mx7aFEcafJQnoc.jpg", "url": "https://mp.weixin.qq.com/s?__biz=MzI5MjU2MDQ3NA==&mid=2247540136&idx=2&sn=c721112bd99aeb660a8b28acf3f797c1&chksm=ed61cccbfd85f7da232d7a279a2277dafd8834884e01cafa949ef29c5041eb719170fa6f0227&mpshare=1&scene=24&srcid=12193ufsBbm5lRuk4uyjmtke&sharer_shareinfo=394e23453b841918b5935fc2421c03ef&sharer_shareinfo_first=394e23453b841918b5935fc2421c03ef#rd", "credits": "图片 | 李佳睿 赵雪｜文字 | 郑永明 艾迪娜·艾可拜尔｜编辑 | 王雪媛｜审核 | 徐陈晨 刘奕佳｜总编 | 靳仕芳"},
  {"id": 5, "no": "05", "date": "2024.11.08", "account": "潍大传媒", "title": "潍报教育考研专家刘建强应邀到潍坊学院传媒学院做报告", "roles": ["编辑"], "thumb": "assets/wf/DOKFbo4syot3XBxMmeycXDh1n1c.jpg", "url": "https://mp.weixin.qq.com/s?__biz=MzI5MjU2MDQ3NA==&mid=2247540381&idx=3&sn=1a1bccb41a58bfff0c58f24febce5467&chksm=ed83d50801cf946161c27f41e911b6f89fc7e0352944e7d378854a7bf1df74bda0ae0da7cba9&mpshare=1&scene=24&srcid=1219Q9gSwOWPF4XyKIPPwCxC&sharer_shareinfo=8319cc5deb18d9dc2313c6fc9ec99ad9&sharer_shareinfo_first=8319cc5deb18d9dc2313c6fc9ec99ad9#rd", "credits": "图片 | 刘安宁 杨坤悦｜文字 | 刘建强｜编辑 | 王雪媛｜审核 | 徐陈晨 杨露｜总编 | 靳仕芳"},
  {"id": 6, "no": "06", "date": "2024.11.18", "account": "潍大传媒", "title": "“职”引未来 护航就业", "roles": ["编辑"], "thumb": "assets/wf/Ju4obuVEnoU0fIxUKT0cy0kjn5b.jpg", "url": "https://mp.weixin.qq.com/s?__biz=MzI5MjU2MDQ3NA==&mid=2247541259&idx=2&sn=ec437eeeccca5c9f2c40efc1ae7f4478&chksm=ed30d1ff2f0c87d1993ae0ec14622401e56f0db9fc3e8a91af5f5187e503ab090880c34c212a&mpshare=1&scene=24&srcid=1219JrzhWOkthCNMEtup63Nd&sharer_shareinfo=89e06007a2bd2a22c2f76e6ae95b2f49&sharer_shareinfo_first=89e06007a2bd2a22c2f76e6ae95b2f49#rd", "credits": "图片 | 郑永明 时琰喻｜文字 | 艾迪娜·艾可拜尔｜编辑 | 王雪媛｜审核 | 徐陈晨 杨露｜总编 | 靳仕芳"},
  {"id": 7, "no": "07", "date": "2024.12.03", "account": "潍大传媒", "title": "传媒学院举行2024年下半年新发展团员入团仪式", "roles": ["图片"], "thumb": "assets/wf/A7tHbOz1voA7uExIkJbcJkRen8c.jpg", "url": "https://mp.weixin.qq.com/s?__biz=MzI5MjU2MDQ3NA==&mid=2247541926&idx=1&sn=2c37d52410736afd4b48793b1b0ab9e8&chksm=ed304fa2438e76464dd42668d31513a7e5fa4303572952d20106dae2948afe3bfa0cc18e5d8a&mpshare=1&scene=24&srcid=1219kP7n7bpw7If73kHZvj0W&sharer_shareinfo=407cccc2e42ad5d6807fd27b5b745344&sharer_shareinfo_first=407cccc2e42ad5d6807fd27b5b745344#rd", "credits": "图片 | 王雪媛 顿娟｜文字 | 杨晨曦｜编辑 | 郑永明｜审核 | 徐陈晨 杨露｜总编 | 靳仕芳"},
  {"id": 8, "no": "08", "date": "2024.12.03", "account": "潍大传媒", "title": "筑梦青春志在四方 规划启航职引未来——职业规划大赛正式启动", "roles": ["编辑"], "thumb": "assets/wf/QXwvbvvnrojfRoxnrxmcRxJknAe.jpg", "url": "https://mp.weixin.qq.com/s?__biz=MzI5MjU2MDQ3NA==&mid=2247541926&idx=2&sn=89c099deae157c0bacedea1194b32f92&chksm=edd699e0fa7e6cbe5861d09bad2accb1a5600d2bccb1085e1573b5ca440fc43eed936568cb89&mpshare=1&scene=24&srcid=1219zmQZqbqL3pe1663MQCTi&sharer_shareinfo=0b4cbb7c05e05520fdfbf0271ee6b7a4&sharer_shareinfo_first=0b4cbb7c05e05520fdfbf0271ee6b7a4#rd", "credits": "编辑 | 王雪媛｜审核 | 徐陈晨｜总编 | 靳仕芳"},
  {"id": 9, "no": "09", "date": "2024.12.16", "account": "潍大传媒", "title": "潍坊学院传媒学院校友会暨第一届理事会成立大会成功举行", "roles": ["文字"], "thumb": "assets/wf/Vv0Aby0DSodzAOxj2kzcKicOnsL.jpg", "url": "https://mp.weixin.qq.com/s?__biz=MzI5MjU2MDQ3NA==&mid=2247542661&idx=1&sn=249edf9f6336cc883485e8cebe0961a9&chksm=ed71416f163a87bc8320707d421f26936a9e077c83725667185c0cd1bac6acd2cc34b43c2bb6&mpshare=1&scene=24&srcid=1219Y0aNWp9ml3rUK9RlDNpd&sharer_shareinfo=99fa2d9a3d56ee3f5b0bc37c5da019cf&sharer_shareinfo_first=99fa2d9a3d56ee3f5b0bc37c5da019cf#rd", "credits": "图片 | 张翔宇 杨坤悦｜文字 | 王雪媛｜编辑 | 郑永明｜审核 | 徐陈晨 刘奕佳｜总编 | 靳仕芳"},
  {"id": 10, "no": "10", "date": "2024.12.16", "account": "潍大传媒", "title": "考研：在岁月长卷中挥毫梦想", "roles": ["图片"], "thumb": "assets/wf/JwW6brsuJo4mnwxX7JdcFAq7nWd.jpg", "url": "https://mp.weixin.qq.com/s?__biz=MzI5MjU2MDQ3NA==&mid=2247542661&idx=2&sn=8ec8b7f991cfe31e7dcba3d452339dbd&chksm=ed5de80e2f0e19f833531fcf3e52ae6bad40724aea82f0e80580a13fced6b75ec4336049cde8&mpshare=1&scene=24&srcid=1219YLVzJn8I5XQOFhWco9J3&sharer_shareinfo=d186b28b701dd75c7085bed7b3fb1922&sharer_shareinfo_first=d186b28b701dd75c7085bed7b3fb1922#rd", "credits": "图片 | 王雪媛 郑永明｜文字｜来源于网络｜编辑 | 许舒涵｜审核 | 徐陈晨｜总编 | 靳仕芳"},
  {"id": 11, "no": "11", "date": "2024.12.18", "account": "潍大传媒", "title": "韩国东西大学影像内容学院院长、韩国BK研究院主任崔元豪教授赴传媒学院交流考察", "roles": ["图片"], "thumb": "assets/wf/CGl4b8tGloAv6XxdaKWc9MUxnJe.jpg", "url": "https://mp.weixin.qq.com/s?__biz=MzI5MjU2MDQ3NA==&mid=2247542764&idx=1&sn=cec7f648c9b85ce18f334e0dcbb28e6c&chksm=ed53b9b4548210c0cca426c2989a5c76a21454f6faa62138ddf035812c0698542a2ccd9118ca&mpshare=1&scene=24&srcid=1219XWgszki5ULKYs36RmxmB&sharer_shareinfo=9ae94e3f07370cfdf8ce5cd98f27cbca&sharer_shareinfo_first=9ae94e3f07370cfdf8ce5cd98f27cbca#rd", "credits": "图片 | 王雪媛 孙素妍｜文字 | 张爽｜编辑 | 徐陈晨｜审核 | 徐陈晨 杨露｜总编 | 靳仕芳"},
  {"id": 12, "no": "12", "date": "2024.12.25", "account": "潍大传媒", "title": "传媒学院开展第十九届 “挑战杯”大学生课外学术科技作品竞赛初赛", "roles": ["图片"], "thumb": "assets/wf/Y5htbp0tQo8v6Sx34wyc8D0enCd.jpg", "url": "https://mp.weixin.qq.com/s?__biz=MzI5MjU2MDQ3NA==&mid=2247543161&idx=1&sn=0107f57ccaa7a3e7d22144d793f7b241&chksm=eda9738f0123e2610b854299093694fda269f1e6260790eb22b5d3888f0bde07ef731bb16ccd&mpshare=1&scene=24&srcid=12198PARaHBfoYVTjfV49lRk&sharer_shareinfo=94cfd3586dd8de7ca8615718d31365fd&sharer_shareinfo_first=94cfd3586dd8de7ca8615718d31365fd#rd", "credits": "图片 | 王雪媛 赵雪｜文字 | 李佳睿｜编辑 | 艾迪娜·艾可拜尔｜审核 | 徐陈晨 杨露｜总编 | 靳仕芳"},
  {"id": 13, "no": "13", "date": "2024.12.26", "account": "潍大传媒", "title": "传媒学院教师参观“清风育桃李 廉洁润初心”书画文创作品展", "roles": ["编辑"], "thumb": "assets/wf/JS3Wb4xqlolSZix6DpCcNMvXnif.jpg", "url": "https://mp.weixin.qq.com/s?__biz=MzI5MjU2MDQ3NA==&mid=2247543396&idx=1&sn=5b8474773a442a0f2cd8627827a55fcc&chksm=ed88a7b1442c073ec7bdc2b5a796043be55921e2a10316011ffc3fe6e0cfb9fa72475d9e3689&mpshare=1&scene=24&srcid=1219gxrZJXxjCKUJoPTAbFBR&sharer_shareinfo=b9ee65a82070353604e7ca9161bfe7c4&sharer_shareinfo_first=b9ee65a82070353604e7ca9161bfe7c4#rd", "credits": "图文 | 传媒学院｜编辑 | 王雪媛｜审核 | 徐陈晨｜总编 | 靳仕芳"},
  {"id": 14, "no": "14", "date": "2025.01.17", "account": "潍大传媒", "title": "“三下乡”社会实践｜情暖桑榆行 爱满敬老院", "roles": ["编辑"], "thumb": "assets/wf/J6W3bm4OmoHlyixwrVZcOn4YnAh.jpg", "url": "https://mp.weixin.qq.com/s?__biz=MzI5MjU2MDQ3NA==&mid=2247544353&idx=2&sn=3b2472f033994f82340f57c9e7811de7&chksm=ed29c59441e95ddaafb5eb9f8ca918e008ef7088431a6bc8fa0d928ffecc776aa8b1e0dc56c5&mpshare=1&scene=24&srcid=1219GWiKlOh0fLeYSoYjyMS7&sharer_shareinfo=94b982656d5fed4071d590ddbf41363b&sharer_shareinfo_first=94b982656d5fed4071d590ddbf41363b#rd", "credits": "视频 | 传媒学院｜图片 | 传媒学院｜文字 | 田梦雪｜编辑 | 王雪媛｜审核 | 徐陈晨 刘奕佳｜总编 | 靳仕芳"},
  {"id": 15, "no": "15", "date": "2025.01.28", "account": "潍大传媒", "title": "蛇舞新年 吉庆连年", "roles": ["编辑"], "thumb": "assets/wf/JsSRb5jr8o8wrKx3lyrcXowMnpc.jpg", "url": "https://mp.weixin.qq.com/s?__biz=MzI5MjU2MDQ3NA==&mid=2247544786&idx=1&sn=40c67231449590c1137491eef06f75d9&chksm=edbe2320f1e4c95893667212758b8500f81e9e23acac35bf886a9aa1aa7c50a0cdc837ff2b9d&mpshare=1&scene=24&srcid=1219fC738Kqpre6seOKB2pVg&sharer_shareinfo=3f2dff8545e690da21d07aa03b8994a1&sharer_shareinfo_first=3f2dff8545e690da21d07aa03b8994a1#rd", "credits": "编辑 | 王雪媛｜审核 | 徐陈晨｜总编 | 靳仕芳"},
  {"id": 16, "no": "16", "date": "2025.02.14", "account": "潍大传媒", "title": "开学科技礼！动捕大咖带你玩转未来！", "roles": ["编辑"], "thumb": "assets/wf/KncRbhXGPo97mpx1y9KcH8rqnfd.jpg", "url": "https://mp.weixin.qq.com/s?__biz=MzI5MjU2MDQ3NA==&mid=2247545525&idx=1&sn=19912a4206d3d7d88c0749cfffb57544&chksm=ed710ec223f57b78b7d5e8316143acd354a3ac6a29810451c306518bca4c0df5145e59c715b4&mpshare=1&scene=24&srcid=1219P7wBOEagXkvi0ZmW4JFL&sharer_shareinfo=9ef6b714ac1a9d81ffe895af6335d850&sharer_shareinfo_first=9ef6b714ac1a9d81ffe895af6335d850#rd", "credits": "编辑 | 王雪媛｜审核 | 徐陈晨｜总编 | 靳仕芳"},
  {"id": 17, "no": "17", "date": "2025.03.08", "account": "潍大传媒", "title": "巾帼绽芳华 健步启新程", "roles": ["视频"], "thumb": "assets/wf/A6jWbF37jo8Pt3x4kALcRxunnhe.jpg", "url": "https://mp.weixin.qq.com/s?__biz=MzI5MjU2MDQ3NA==&mid=2247546089&idx=3&sn=0e26f25923e75e79c044d0fdf7f62c7c&chksm=ed5419b7936823f3199e2e15907ae185e8015d300c0cc8b8e4d027dfbd157a62f45aee588035&mpshare=1&scene=24&srcid=1219QHsLr3wALy7DDa0Jvtp9&sharer_shareinfo=83eee001e47d142b8ab6c2262f76a16a&sharer_shareinfo_first=83eee001e47d142b8ab6c2262f76a16a#rd", "credits": "视频 | 郑永明 王雪媛｜图片 | 张翔宇｜文字 | 刘安宁｜编辑 | 孙素研｜审核 | 徐陈晨 杨露｜总编 | 靳仕芳"},
  {"id": 18, "no": "18", "date": "2025.03.12", "account": "潍大传媒", "title": "传媒学院开展2024年度团支部对标定级工作成果汇报展示活动", "roles": ["编辑"], "thumb": "assets/wf/AioRbU93woUIEaxAluOcZM26nEg.jpg", "url": "https://mp.weixin.qq.com/s?__biz=MzI5MjU2MDQ3NA==&mid=2247546439&idx=2&sn=3532c39f8df6a2064f1c0225aed79ba7&chksm=edcd301ac5e32bc393139580033d751dbc30cd04919cd90b0d3c3aa7c26b4a98a6f410f85f0c&mpshare=1&scene=24&srcid=12196LJNjSsO5H8J8mCfYTql&sharer_shareinfo=ad3b6bde0d876fea5af5dc8e564c4912&sharer_shareinfo_first=ad3b6bde0d876fea5af5dc8e564c4912#rd", "credits": "图片 | 赵硕 顿娟｜文字 | 李佳琳 李烁｜编辑 | 王雪媛｜审核 | 徐陈晨 刘奕佳｜总编 | 靳仕芳"},
  {"id": 19, "no": "19", "date": "2025.03.25", "account": "潍大传媒", "title": "我院召开学情分析暨学风建设推进会", "roles": ["编辑"], "thumb": "assets/wf/YEHbbowONo0O43xPGDrcRHWQn0c.jpg", "url": "https://mp.weixin.qq.com/s?__biz=MzI5MjU2MDQ3NA==&mid=2247548181&idx=1&sn=9f51dcbbdf3c3f7bcb1c84a17044cd74&chksm=edd3d4de48cd63653c627ddb68fee9c5bcf6a1a9152e11beb951738a7586cfb945bda1fc609e&mpshare=1&scene=24&srcid=1219aLE0iTkZWw9XvfXkQciU&sharer_shareinfo=68607263b9ee00299c324506197b8a72&sharer_shareinfo_first=68607263b9ee00299c324506197b8a72#rd", "credits": "传媒学院 新媒体工作室｜图片：传媒学院｜编辑：徐家兴 王雪媛｜责编：徐陈晨 杨露｜审编：靳仕芳"},
  {"id": 20, "no": "20", "date": "2025.05.01", "account": "潍大传媒", "title": "传媒学院开展团学组织学生骨干春季培训开班仪式", "roles": ["图片"], "thumb": "assets/wf/LVjDbHhtkoPolGxcHAfcWOcxnIf.jpg", "url": "https://mp.weixin.qq.com/s?__biz=MzI5MjU2MDQ3NA==&mid=2247551007&idx=1&sn=0115bcc5eebedf735eb4621dbcc3af0e&chksm=ed0d2d25743c04776826254b73eae3713afccec69564ec5f4024d9615783439071777ee7fedb&mpshare=1&scene=24&srcid=1219KOQfm1h5t6enRINxuVqd&sharer_shareinfo=8eb6883588c02a9eed49d2f298fd4754&sharer_shareinfo_first=8eb6883588c02a9eed49d2f298fd4754#rd", "credits": "传媒学院 新媒体工作室｜图片：艾迪娜·艾可拜尔 王雪媛｜编辑：杨坤悦 徐陈晨｜责编：徐陈晨 杨露｜审编：靳仕芳"},
  {"id": 21, "no": "21", "date": "2025.05.20", "account": "潍大传媒", "title": "西部计划｜我院报名2025年西部计划志愿者的学生热议习近平总书记给新疆谢依特小学戍边支教西部计划志愿者服务队队员回信精神", "roles": ["编辑"], "thumb": "assets/wf/RxOTbgDWXoPjmqxYyLScolUhned.jpg", "url": "https://mp.weixin.qq.com/s?__biz=MzI5MjU2MDQ3NA==&mid=2247551751&idx=2&sn=f3106aa861a3321046350d6ff1a4bc89&chksm=ed9c8ad04f2e7b1d7298a8a490a0fe79c55aba582fd1019797a168c0615daff18e9a703b6a60&mpshare=1&scene=24&srcid=1219Rjuo8bJHQqeoiKj7ClFv&sharer_shareinfo=25836167a000ac542db98cc72d6387e2&sharer_shareinfo_first=25836167a000ac542db98cc72d6387e2#rd", "credits": "传媒学院 新媒体工作室｜图片：传媒学院｜编辑：王雪媛｜责编：徐陈晨 杨露｜审编：靳仕芳"},
  {"id": 22, "no": "22", "date": "2025.05.22", "account": "潍大传媒", "title": "趣语传递暖意 乐行舒展心怀——传媒学院勾勒心理嘉年华温暖图景", "roles": ["图片"], "thumb": "assets/wf/ADatbcLJOoCKdMxAmFKcOa10nOc.jpg", "url": "https://mp.weixin.qq.com/s?__biz=MzI5MjU2MDQ3NA==&mid=2247551822&idx=1&sn=5d9392316bc6a0ed40c42d4763b82f12&chksm=ed96dbbd4a5384928c5d581863cd10e0a695683e27644b76fe07f928bb1965950cf8740f5091&mpshare=1&scene=24&srcid=1219HEn0l1kAGd9ArmMCpSsH&sharer_shareinfo=7a679ddfee13523637d2b4d0809c869f&sharer_shareinfo_first=7a679ddfee13523637d2b4d0809c869f#rd", "credits": "传媒学院 新媒体工作室｜视频：郑永明｜图片：赵硕 王雪瑗｜编辑：杨坤悦 徐陈晨｜责编：徐陈晨 刘奕佳｜审编：靳仕芳"},
  {"id": 23, "no": "23", "date": "2025.06.03", "account": "潍大传媒", "title": "榜样的力量｜李蕙孜——道阻且长 行则将至", "roles": ["编辑"], "thumb": "assets/wf/Wxnwb8Nemo1w08xWp9HcJbXMnBd.jpg", "url": "https://mp.weixin.qq.com/s?__biz=MzI5MjU2MDQ3NA==&mid=2247552299&idx=1&sn=087f4b9e566e841cb8bf362061557aa4&chksm=eda4f1278ad14d85526f53d886ab73cde1a94dd9a3962a85c7a1601fde0a716689665d68c45f&mpshare=1&scene=24&srcid=1219hx7U1kaASXjcMcXpuU6p&sharer_shareinfo=6d7345a7a55768bd8f4a7cfb2af3c131&sharer_shareinfo_first=6d7345a7a55768bd8f4a7cfb2af3c131#rd", "credits": "传媒学院 新媒体工作室｜图片：李蕙孜｜编辑：王雪媛 徐陈晨｜责编：徐陈晨 刘奕佳｜审编：靳仕芳"},
  {"id": 24, "no": "24", "date": "2025.06.05", "account": "潍大传媒", "title": "喜报！奖项＋5", "roles": ["编辑"], "thumb": "assets/wf/C90Zbch4joXLeFx1LhEcXjtcnmS.jpg", "url": "https://mp.weixin.qq.com/s?__biz=MzI5MjU2MDQ3NA==&mid=2247552318&idx=1&sn=c2b0a1553960de20f1b44739efff0e71&chksm=ed78a8469aabef7aff127a01fc0944b49089e6a47a9d1323e942c069ccaef9abddc8049c9c64&mpshare=1&scene=24&srcid=1219q2tSOmikyr7I3fwoOVlj&sharer_shareinfo=7119b8a539c146e05719b981179d5019&sharer_shareinfo_first=7119b8a539c146e05719b981179d5019#rd", "credits": "传媒学院 新媒体工作室｜图片：传媒学院｜编辑：刘安宁 王雪媛｜责编：徐陈晨 刘奕佳｜审编：靳仕芳"},
  {"id": 25, "no": "25", "date": "2025.06.13", "account": "潍大传媒", "title": "传媒学院积极开展毕业生离校前主题教育活动", "roles": ["编辑"], "thumb": "assets/wf/Dy5gb2tGLoyY6DxqC71cwKHpnOb.jpg", "url": "https://mp.weixin.qq.com/s?__biz=MzI5MjU2MDQ3NA==&mid=2247552766&idx=3&sn=d3e323653f748bdec74db1392b12645c&chksm=ed9c398613dafb9409defdeeb8b19f5dedb6b8e2b6c234ebe6ad508aca519c04dfa7ba92237d&mpshare=1&scene=24&srcid=1219A8mjU5JTJ58XNMXtvKa0&sharer_shareinfo=eeea5c4878c62deaff09f3c9f436833e&sharer_shareinfo_first=eeea5c4878c62deaff09f3c9f436833e#rd", "credits": "传媒学院 新媒体工作室｜图片：李姝桐｜编辑：张欣雨 王雪媛｜责编：徐陈晨 杨露｜审编：靳仕芳"},
  {"id": 26, "no": "26", "date": "2025.12.30", "account": "潍坊学院", "title": "潍院2025：十二个月的奋进刻度", "roles": ["海报设计"], "thumb": "assets/wf/WLtzbzrdpoJZzhxV86PccwKsntb.jpg", "url": "https://mp.weixin.qq.com/s?__biz=MzIxMTIzMjg3Nw==&mid=2652088073&idx=1&sn=39f9af75bc70bf8d2618fc96263ed01a&chksm=8dbc16115f17042a3d604c74211e6f7fca69a9266dcb9b70fc24b0784f73330da307bd90f47a&mpshare=1&scene=24&srcid=1219qYr167SrzUQg03wxZoWy&sharer_shareinfo=3fcfe02f89812b2c24e68dc5ee420eaa&sharer_shareinfo_first=3fcfe02f89812b2c24e68dc5ee420eaa#rd", "credits": "来源：党委宣传部（新闻中心）｜组稿：桑国粹｜海报设计：王雪媛｜设计排版：马睿彤｜责编：王慧婷 高贵忠｜审核：王珍｜终审：张晓静"},
  {"id": 27, "no": "27", "date": "2026.01.01", "account": "潍坊学院", "title": "元启新篇，潍院常伴｜2026专属日历上线", "roles": ["海报设计"], "thumb": "assets/wf/LTQEbKrUEopcXdxxSiycjPponze.jpg", "url": "https://mp.weixin.qq.com/s?__biz=MzIxMTIzMjg3Nw==&mid=2652088175&idx=1&sn=80b989b87dc0d4fc6d206bd1ff811cb5&chksm=8d30a47575ee7a1e52a642c44ea36a5527195a7d7fd582747aa3cda3864758643b60df7b8416&mpshare=1&scene=24&srcid=1219QxXBzIOtaZufLUaIoOjC&sharer_shareinfo=9d315f0e6bd69fe5aa4da1a277e4d643&sharer_shareinfo_first=9d315f0e6bd69fe5aa4da1a277e4d643#rd", "credits": "来源：党委宣传部（新闻中心）｜图片：张蒙蒙 年仁德 李长明 洪亮亮｜海报/日历设计：王雪媛/许笑雨 李博乐｜设计排版：许笑雨 杨茗越｜责编：王慧婷 高贵忠｜审核：王珍｜终审：张晓静"}
];
