/* 大屏全栈踩坑修复对照表（写死）：
   DOC_LIST —— 列表页数据：大屏可视化全栈开发中真实会踩的问题，不分分类、单个列表平铺展示；
   DOC_DETAILS —— 详情页内容：key 与列表条目的 id 一一对照，每个问题按「问题现象 → 原因 → 修复方案」
   展开，代码为可直接落地的最小示例。
   新增问题：DOC_LIST 加条目（含 id / title / level / desc），DOC_DETAILS 加同 id 的条目即可。 */

export const DOC_LIST = [
  { id: 'screen-adapt', title: '分辨率不适配：布局整体错乱', level: '进阶', desc: '设计稿 1920×1080 切的页面，到 2K / 4K / 带鱼屏上图表错位、文字溢出。' },
  { id: 'scale-letterbox', title: '等比缩放留黑边，背景铺不满', level: '基础', desc: '16:9 的页面放到 21:9 超宽屏，左右两条黑边，观感直接垮掉。' },
  { id: 'canvas-blur', title: '缩放后图表文字模糊、锯齿', level: '进阶', desc: 'scale 之后 ECharts 文字发虚、线条毛边，投到现场大屏上更加明显。' },
  { id: 'min-font-size', title: '缩放后字号过小，远处看不清', level: '基础', desc: '0.8 倍缩放下 12px 正文只剩 9.6px，指挥中心后排完全看不见。' },
  { id: 'first-screen', title: '首屏几十个图表齐渲染，白屏时间长', level: '进阶', desc: '打开大屏先白 5 秒：所有图表同步 init，主线程被一次打满。' },
  { id: 'dispose', title: '定时器与图表实例未清理，越用越卡', level: '进阶', desc: '路由来回切换后内存一路上涨，FPS 下降，最后整页卡死。' },
  { id: 'polling', title: '轮询请求堆积与后台空转', level: '进阶', desc: '弱网下 5 秒轮询变成请求排队；页面挂后台一整晚还在空跑。' },
  { id: 'chart-flicker', title: '数据刷新时图表闪烁、跳动', level: '基础', desc: '每次轮询回来整图重绘闪一下，地图色块闪白，像断了电。' },
  { id: 'time-unit', title: '前后端时间单位与时区不一致', level: '基础', desc: '趋势图时间轴整体偏 8 小时，或日期飞回 1970 年。' },
  { id: 'slow-sql', title: '实时统计 SQL 全表扫描，接口超时', level: '进阶', desc: '大屏每刷一次，后端日志一片慢 SQL，接口 3 秒起步直接超时。' },
  { id: 'cache-trio', title: '缓存穿透、雪崩与击穿', level: '深入', desc: '缓存一挂全部请求砸进数据库，大屏接口集体超时雪崩。' },
  { id: 'batch-lock', title: '定时任务多实例重复执行（Redisson）', level: '进阶', desc: '后端部署两个实例，统计跑批就跑两次，数据翻倍互相覆盖。' },
  { id: 'batch-fallback', title: '跑批失败，大屏数据开天窗', level: '进阶', desc: '凌晨跑批挂掉，早上大屏所有指标归零，现场直接开天窗。' },
  { id: 'cors', title: '联调跨域，接口全部报 CORS 错', level: '基础', desc: '本地 5173 调后端 8080，控制台一片 CORS 红，页面拿不到数据。' },
  { id: 'error-boundary', title: '单接口挂掉，整块大屏白屏', level: '进阶', desc: '一个图表接口 500，数据处理裸奔抛错，整页跟着白屏崩掉。' },
  { id: 'retry', title: '现场网络抖动，接口偶发超时', level: '进阶', desc: '部署到现场机房后，偶发一两个请求超时，图表空一块才恢复。' },
  { id: 'legacy', title: '一体机浏览器内核老旧，ES 新语法白屏', level: '进阶', desc: '开发机一切正常，现场一体机打开直接白屏，控制台 SyntaxError。' }
]

/* 详情页内容对照表：id → 问题现象 / 原因 / 修复方案（写死） */
export const DOC_DETAILS = {
  'screen-adapt': {
    intro: '大屏的第一坑：开发用 1080p 显示器，现场是 2K、4K、超宽屏甚至异形拼接屏。页面按设计稿像素写死，一到现场就散架。',
    sections: [
      {
        h: '问题现象',
        p: '图表错位、文字溢出、组件互相重叠；低分辨率屏幕出现滚动条，高分辨率屏幕四周大片空白——总之「设计稿里好好的」在现场不复存在。',
        list: [
          '根因只有一个：布局用 px 写死，而 px 跟着屏幕物理像素走',
          '设计稿 1920×1080，现场可能是 2560×1080 带鱼屏、3840×2160 4K 屏，宽高比都不同',
          '媒体查询逐档适配适合常规网页；大屏组件多、绝对定位密，逐档写一遍不现实'
        ]
      },
      {
        h: '修复方案：整体 scale 等比缩放',
        p: ['两种主流方案：rem / vw 弹性布局（量纲跟随视口）与 transform: scale 整体缩放（容器固定设计稿尺寸，整体缩放）。大屏项目首选 scale：布局绝对稳定、设计稿还原度 100%、一套代码适配所有屏幕。', '做法：最外层容器固定 1920×1080，监听 resize，按视口与设计稿的比例取较小值等比缩放并居中。'],
        code: `function useScale(designW = 1920, designH = 1080) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    const fit = () => {
      const scale = Math.min(
        window.innerWidth / designW,
        window.innerHeight / designH
      )
      // 居中等比缩放：内容层永远保持设计稿比例
      el.style.transform = 'scale(' + scale + ')'
    }
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [designW, designH])
  return ref
}`
      },
      {
        h: '经验',
        list: [
          '取 Math.min 保证「装得下」，代价是可能留边——下一个问题专门处理',
          '内容流式排布的网页型大屏适合 vw / rem；图表绝对定位的指挥大屏用 scale 最稳',
          'scale 容器的外层记得 overflow: hidden，避免缩放后撑出滚动条'
        ]
      }
    ]
  },

  'scale-letterbox': {
    intro: '等比缩放保住了「不变形」，却保不住「铺满」：16:9 的页面放上 21:9 的带鱼屏，左右两条黑边，观感直接垮掉。',
    sections: [
      {
        h: '问题现象',
        p: '等比 scale 之后，视口比例与设计稿不一致的方向出现留白：超宽屏左右留边、竖屏上下留边；背景图只铺在内容层里，留白区域露出 body 底色。'
      },
      {
        h: '修复方案：背景与内容分层',
        p: '把「视觉铺满」与「内容等比」拆成两层处理：背景层直接铺满视口（cover），内容层等比缩放居中。留白被背景吸收，观感上整屏是满的。',
        code: `/* 背景层：铺满整个视口，不留边 */
.screen-bg {
  position: fixed; inset: 0;
  background: #030a1a url(bg.jpg) center / cover no-repeat;
}

/* 内容层：固定设计稿尺寸，等比缩放后居中 */
.screen-content {
  position: absolute; left: 50%; top: 50%;
  width: 1920px; height: 1080px;
  transform: translate(-50%, -50%) scale(var(--screen-scale));
}`
      },
      {
        h: '变形 vs 留白的取舍',
        list: [
          '方案 A（推荐）：背景铺满 + 内容等比居中，比例差异用背景吸收',
          '方案 B：scale(x, y) 分轴拉伸强行铺满——宽高比差异小（10% 以内）可接受，差异大图形会明显变形',
          '方案 C：提前锁定现场屏幕型号，按真实比例出设计稿，一劳永逸'
        ]
      }
    ]
  },

  'canvas-blur': {
    intro: 'scale 是把绘制好的位图整体拉伸：canvas 内部分辨率还是 1920 的逻辑像素，一缩放文字就发虚、线条出锯齿。',
    sections: [
      {
        h: '问题现象',
        p: '缩放后 ECharts 图表的轴文字、图例发虚，折线出现毛边；小字号比大字号更明显；投到现场大屏或投影上进一步放大，模糊加倍。'
      },
      {
        h: '原因',
        list: [
          'transform: scale 缩放的是合成后的位图，不是重绘——canvas 没有按新尺寸提高分辨率',
          '非整数倍缩放（如 0.777）触发浏览器插值，文字最吃亏',
          'devicePixelRatio 只处理了物理像素与逻辑像素的比，没算上我们自己的 scale'
        ]
      },
      {
        h: '修复方案：提高 canvas 物理分辨率',
        p: 'ECharts 在 init 时可以显式指定 devicePixelRatio：放大（scale > 1）时把它乘上缩放系数，让 canvas 按更高的物理分辨率绘制，再被 scale 缩回视觉尺寸——先画大再缩小，清晰度保住了。',
        code: `const scale = getScale()   // 当前整体缩放比
const chart = echarts.init(el, null, {
  // 放大（scale > 1）时按比例提高绘制分辨率，防止位图被拉糊
  devicePixelRatio: window.devicePixelRatio * Math.max(1, scale),
  renderer: 'canvas'
})`
      },
      {
        h: '补充手段',
        list: [
          '关键数字、标题等对清晰度敏感的文字用 DOM 渲染，别画进 canvas',
          '缩放比例尽量落在常用档位附近（0.5 / 1 / 1.5 / 2），插值损耗更小',
          'ResizeObserver 监听容器尺寸变化，防抖后 resize 图表'
        ]
      }
    ]
  },

  'min-font-size': {
    intro: 'scale 等比缩放无差别地缩小一切：12px 的辅助文字在 0.8 倍缩放下只剩 9.6px——设计稿里看得清，现场后排看不见。',
    sections: [
      {
        h: '问题现象',
        p: '小屏幕（缩放小于 1）上轴标签、图例、单位、时间戳这些小字糊成一片；指挥中心隔着三五米看，小字信息完全丢失。'
      },
      {
        h: '修复方案：给字号立规矩',
        list: [
          '设计稿内正文 / 轴标签不小于 14px——0.8 倍缩放后仍有 11.2px',
          '关键指标数字单独放大（48px 起），与辅助信息拉开 4 倍以上层级',
          '「看得清」的才算信息：小字要么放大，要么砍掉，别硬塞',
          '现场缩放比经常低于 0.75 的，推动按真实屏幕重新出设计稿'
        ]
      },
      {
        h: '落地检查',
        code: `/* 设计稿侧的最小字号约束，评审时直接查 */
.axis-label { font-size: 14px }   /* 轴标签下限 */
.kpi-value   { font-size: 56px }  /* 核心指标数字 */
.kpi-unit    { font-size: 18px }  /* 单位跟随主数字 */

/* 现场验收标准：站在屏幕对角线 2 倍距离处，正文仍可辨认 */`
      }
    ]
  },

  'first-screen': {
    intro: '打开大屏先白屏 5 秒：几十个图表组件同步 init、首屏接口串行请求，主线程一次被打满。',
    sections: [
      {
        h: '问题现象',
        p: '从打开到可交互 5 秒起步；期间页面纯白或布局塌陷；低配一体机上更久。Performance 面板里首帧之后是一条又长又密的脚本执行带。'
      },
      {
        h: '原因',
        list: [
          "整屏图表在挂载时全部同步 echarts.init，每个都要跑一遍布局与绘制",
          "import * as echarts from 'echarts' 全量引入，打包体积直接 1MB+",
          '首屏数据接口串行等待：图表等数据、数据等接口，层层排队'
        ]
      },
      {
        h: '修复方案',
        list: [
          'ECharts 按需引入：echarts/core + 只注册用到的图表与组件',
          '图表组件封装成异步组件（React.lazy），滚动区 / 边缘卡片延迟渲染',
          '先渲染骨架屏，接口回来再挂图表，可交互时间大幅提前',
          '接口用 Promise.all 并行，而不是依次 await'
        ],
        code: `import * as echarts from 'echarts/core'
import { LineChart, BarChart } from 'echarts/charts'
import { GridComponent, TooltipComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'

echarts.use([LineChart, BarChart, GridComponent, TooltipComponent, CanvasRenderer])
// 打包体积从全量 1MB 级降到按需 300KB 级`
      }
    ]
  },

  'dispose': {
    intro: '路由来回切、页面反复挂载卸载，内存曲线一路向上：定时器还在跑、监听器还挂着、图表实例一个没释放。',
    sections: [
      {
        h: '问题现象',
        p: 'DevTools Memory 里 Detached 节点与 canvas 上下文持续增长；Performance Monitor 的 JS Heap Size 只涨不回落；越用越卡，直到整页假死。'
      },
      {
        h: '原因',
        list: [
          'setInterval / addEventListener 没有在卸载时清理，回调还在 setState——组件没了，更新还在发生',
          'echarts 实例不 dispose，绑定的 DOM 与 canvas 上下文全部滞留',
          'React 18 StrictMode 开发态双挂载会把这类泄漏提前暴露——别关掉它，修掉它'
        ]
      },
      {
        h: '修复方案：useEffect 里登记、return 里归还',
        code: `useEffect(() => {
  const chart = echarts.init(elRef.current)
  const timer = setInterval(poll, 5000)
  const onResize = () => chart.resize()
  window.addEventListener('resize', onResize)

  return () => {                            // 卸载 = 归还所有资源
    clearInterval(timer)
    window.removeEventListener('resize', onResize)
    chart.dispose()                         // 释放 canvas 与 GPU 资源
  }
}, [])`
      },
      {
        h: '自检清单',
        list: [
          '每个 useEffect 的 return 都问一遍：我借了什么，还了什么',
          '轮询、WebSocket、监听器、图表实例、动画帧——五类资源逐个核对',
          '上线前挂 Memory 面板跑 10 分钟路由切换，Heap 不增长才算过'
        ]
      }
    ]
  },

  'polling': {
    intro: '5 秒一次的 setInterval 轮询，弱网下会变成请求排队：上一轮还没回来，下一轮已经发出去；页面挂后台一整晚还在空跑。',
    sections: [
      {
        h: '问题现象',
        list: [
          '弱网时 Network 面板里同接口请求越积越多，响应乱序回来，旧数据覆盖新数据',
          '大屏切到后台或别的窗口，轮询照跑一整夜，白白消耗接口与电量',
          '后端偶发抖动时，前端数据「跳回」几秒前的旧值'
        ]
      },
      {
        h: '修复方案：竞态守卫 + 可见性感知',
        p: '两个动作：一是上一轮请求没落地就跳过本轮（或直接取消旧请求）；二是监听 visibilitychange，页面隐藏即暂停、恢复可见立刻补刷一次。',
        code: `useEffect(() => {
  let inFlight = false
  const tick = async () => {
    if (inFlight || document.hidden) return   // 在途 / 后台：跳过
    inFlight = true
    try { setData(await fetchKpi()) } finally { inFlight = false }
  }
  const timer = setInterval(tick, 5000)
  const onVisible = () => { if (!document.hidden) tick() }  // 回前台立即补刷
  document.addEventListener('visibilitychange', onVisible)
  return () => {
    clearInterval(timer)
    document.removeEventListener('visibilitychange', onVisible)
  }
}, [])`
      },
      {
        h: '进一步',
        list: [
          '对时序敏感的接口加请求序号，只采纳最新一轮的结果',
          '有条件就升级成 WebSocket / SSE 推送，从「问」改成「听」',
          '组件卸载时用 AbortController 取消在途请求，防止卸载后 setState'
        ]
      }
    ]
  },

  'chart-flicker': {
    intro: '每次轮询回来整图闪一下、地图色块闪白：因为数据一到就重新 init 图表，或 setOption 时带着全套重载动画。',
    sections: [
      {
        h: '问题现象',
        p: '5 秒一次刷新，图表整体白一下再画回来；入场动画反复播放；数字滚动组件每次从头滚动——远看就是整屏在「抽搐」。'
      },
      {
        h: '原因',
        list: [
          '把 echarts.init 写在了数据回调里，每来一份数据就销毁重建实例',
          'setOption(option, true) 传了 notMerge，整图配置当全新重载，动画全部重放',
          '组件拿数据当 key 或在渲染函数里建图表，导致整棵子树重建'
        ]
      },
      {
        h: '修复方案：一次 init，增量 setOption',
        code: `useEffect(() => {
  chartRef.current = echarts.init(elRef.current)   // 实例只建一次
  return () => chartRef.current.dispose()
}, [])

useEffect(() => {
  chartRef.current?.setOption({                    // 默认 merge：只更新数据
    series: [{ data: kpi.trend }]
  })
}, [kpi.trend])

// 动画收敛：关掉重载动画，或只保留很短的过渡
const option = { animation: false }  // 也可细控 animationDurationUpdate: 300`
      },
      {
        h: '效果',
        list: [
          '刷新时只有数据系列平滑过渡，坐标轴与背景纹丝不动',
          '数字翻牌用差值插值过渡（requestAnimationFrame），而不是重置重滚'
        ]
      }
    ]
  },

  'time-unit': {
    intro: '趋势图时间轴整体偏 8 小时，或日期飞回 1970 年——前后端对「时间」的约定从第一天起就没对齐。',
    sections: [
      {
        h: '问题现象',
        list: [
          '后端传秒级时间戳，前端按毫秒 new Date(ts)，图表全部落在 1970 年 1 月',
          '后端传 "2026-12-06" 这类无时区日期串，new Date 按 UTC 零点解析，东八区显示成 08:00——所有点整体偏 8 小时',
          '同一份数据在开发机（本地时区）与服务器（UTC）画出来的图不一样'
        ]
      },
      {
        h: '修复方案：统一约定',
        list: [
          '接口一律传毫秒时间戳（13 位）——无时区歧义，前端直接 new Date()',
          '必须传字符串就带时区偏移："2026-12-06T10:00:00+08:00"',
          '后端存储统一 UTC / 毫秒时间戳，展示格式化全部交给前端',
          '联调第一天就把这条写进接口文档，别等图表画出来再吵'
        ],
        code: `// 前端防御：秒 / 毫秒自动归一
const ms = ts < 1e12 ? ts * 1000 : ts

// 日期字符串的时区陷阱：
new Date('2026-12-06')           // 按 UTC 00:00 解析 → 东八区显示 08:00
new Date('2026-12-06T00:00:00')  // 按本地时区解析 → 东八区 00:00 ✓`
      }
    ]
  },

  'slow-sql': {
    intro: '大屏每刷一次，后端日志一片慢 SQL：实时 count、实时 group by，每次都在全表扫描，接口 3 秒起步直接超时。',
    sections: [
      {
        h: '问题现象',
        list: [
          '接口耗时 3s+，大屏刷新一次后端就「咳」一次',
          'explain 出来 type: ALL、rows 是全表行数，根本没走索引',
          '上线初期没感觉，数据涨半年后彻底爆炸'
        ]
      },
      {
        h: '原因',
        list: [
          '「今日总量」「实时趋势」这类指标每次请求都实时聚合，天然是全表扫描',
          '索引失效写法：对索引列套函数 YEAR(create_time)、前模糊 LIKE、类型不匹配',
          '多表直接 JOIN 再 GROUP，明细行先翻倍再聚合'
        ]
      },
      {
        h: '修复方案：跑批预计算 + 覆盖索引',
        p: '大屏的「实时」通常是分钟级的伪实时——把聚合提前算好，查询就变成按主键点查：汇总表定时增量跑批，大屏直接查结果表；查询列全部落进联合索引，explain 出 Using index 免回表。',
        code: `-- 汇总表：预聚合，查询变点查
CREATE TABLE stat_minute (
  stat_time DATETIME NOT NULL,
  metric    VARCHAR(64) NOT NULL,
  total     BIGINT NOT NULL,
  PRIMARY KEY (stat_time, metric)     -- 覆盖点查
);

-- 跑批：增量汇总近 5 分钟数据（create_time 上有索引）
INSERT INTO stat_minute
SELECT DATE_FORMAT(create_time, '%Y-%m-%d %H:%i:00') stat_time,
       'order_count' metric, COUNT(*) total
FROM t_order
WHERE create_time >= NOW() - INTERVAL 5 MINUTE
GROUP BY stat_time
ON DUPLICATE KEY UPDATE total = VALUES(total);

-- 上线前逐条过 explain：type / key / rows 三件套，ALL 一律不许过`
      }
    ]
  },

  'cache-trio': {
    intro: '缓存一挂，全部请求同时砸进数据库，大屏接口集体超时——穿透、雪崩、击穿，三个问题三种药。',
    sections: [
      {
        h: '穿透：查不存在的数据',
        p: '请求一个根本不存在的 key（被恶意刷或参数错误），缓存永远不命中，每次都打到数据库。',
        code: `// 空值也写缓存，短过期兜底：同一个坑最多 60 秒掉一次
String v = redis.opsForValue().get(key);
if (v == null) {
    v = db.query(key);                       // 查库
    redis.opsForValue().set(key, v == null ? "" : v,
        v == null ? 60 : 600, TimeUnit.SECONDS);  // 空值 60s，真值 600s
}`
      },
      {
        h: '雪崩：大批 key 同时过期',
        p: '同一时刻写入的一批缓存同 TTL 一起失效，瞬时全部回源，数据库直接被冲垮。',
        code: `// 过期时间加随机数，把失效时间打散在窗口内
long ttl = 1800 + ThreadLocalRandom.current().nextLong(0, 300);
redis.opsForValue().set(key, value, ttl, TimeUnit.SECONDS);`
      },
      {
        h: '击穿：单个热点 key 过期瞬间',
        p: '首页 KPI 这种超级热点 key 过期的一瞬间，成百上千请求同时回源。互斥锁让一个人去查库回填，其他人稍后重读缓存。',
        code: `RLock lock = redisson.getLock("lock:" + key);
if (lock.tryLock(0, 10, TimeUnit.SECONDS)) {   // 只放一个进库
    try {
        String v = redis.opsForValue().get(key);
        if (v == null) {
            v = db.query(key);
            redis.opsForValue().set(key, v, 600, TimeUnit.SECONDS);
        }
    } finally {
        lock.unlock();
    }
} else {
    Thread.sleep(50);   // 没抢到锁：稍后重读缓存，别硬闯数据库
}`
      },
      {
        h: '总原则',
        list: [
          '所有缓存 key 必设过期时间，且加随机偏移',
          '多级缓存（本地 Caffeine + Redis）+ 接口限流降级，双重挡雪崩',
          '超级热点可「逻辑过期」：值里带过期时间，过期后异步刷新、先返回旧值'
        ]
      }
    ]
  },

  'batch-lock': {
    intro: '后端部署两个实例，@Scheduled 跑批就执行两次：统计翻倍、数据互相覆盖——JVM 之间互相看不见，必须靠 Redisson 分布式锁协调。',
    sections: [
      {
        h: '问题现象',
        list: [
          '汇总数据恰好是正确值的两倍（两个实例各跑一遍增量）',
          '日志里同一时刻两条相同的跑批记录，来自不同容器 / 不同 PID',
          '单实例测试一切正常，一上集群就出问题——典型的「多实例病」'
        ]
      },
      {
        h: '原因',
        p: '@Scheduled 是 JVM 内的内存调度，每个实例到点都会触发，实例之间没有任何感知。用单机思维写集群代码，这是大屏后端最常见的翻车点之一。'
      },
      {
        h: '修复方案：Redisson 分布式锁',
        p: '跑批入口先抢 Redisson 锁：抢到的执行，抢不到的直接跳过本轮。看门狗默认 30 秒锁期、每 10 秒自动续期——业务跑多久都行，实例宕机锁也自动过期，不会死锁。',
        code: `@Scheduled(cron = "0 */5 * * * ?")
public void refreshStat() {
    RLock lock = redissonClient.getLock("lock:stat:refresh");
    // tryLock()：不等待、拿不到立刻返回 false
    if (!lock.tryLock()) return;      // 别的实例在跑：本轮直接跳过
    try {
        statService.refreshAll();     // 真正的跑批逻辑
    } finally {
        lock.unlock();                // 释放，下轮大家公平再抢
    }
}`
      },
      {
        h: '要点',
        list: [
          '锁的粒度 = 任务维度：一个任务一把锁，别全局一把大锁',
          'unlock 必须放 finally，抛异常也要释放',
          '看门狗只在未指定 leaseTime 时生效；显式传了 leaseTime 就没有自动续期',
          '「错过不补」的统计任务用 tryLock 跳过；「必须执行」的任务改成锁 + 执行标记位'
        ]
      }
    ]
  },

  'batch-fallback': {
    intro: '凌晨跑批挂掉，早上大屏所有指标归零——领导看到的第一眼就是天窗。跑批可以失败，但大屏不能开天窗。',
    sections: [
      {
        h: '问题现象',
        list: [
          '当天汇总数据为空，大屏指标全部显示 0 或空白',
          '跑批失败只写了 error 日志，没人第一时间知道',
          '等现场报障才发现，数据已经缺了好几个小时'
        ]
      },
      {
        h: '修复方案：兜底旧值 + 立刻告警',
        p: '两层保险：一是失败时沿用上一轮旧数据并把它的过期时间延长，保证大屏有数可看；二是失败瞬间推送告警，让人比用户先知道。',
        code: `try {
    String fresh = statService.refreshAll();
    // 成功：写缓存，26 小时兜底过期
    redis.opsForValue().set("stat:today", fresh, Duration.ofHours(26));
} catch (Exception e) {
    // 失败：旧值延长兜底 + 立刻告警
    redis.expire("stat:today", Duration.ofHours(26));
    alertRobot.send("统计跑批失败，大屏沿用昨日数据：" + e.getMessage());
    throw e;    // 保留异常栈，方便事后排查
}`
      },
      {
        h: '前端配合',
        list: [
          '接口返回里带 dataTime（数据时间戳），页面角落标注「数据更新于 08:00」',
          '数据超过阈值没更新，前端主动切换降级样式，而不是默默展示旧值',
          '指标为 0 与「暂无数据」必须区分展示：0 是业务，空是故障'
        ]
      }
    ]
  },

  'cors': {
    intro: '本地 5173 调后端 8080，控制台一片 CORS 红：同源策略挡在中间，页面拿不到任何数据。',
    sections: [
      {
        h: '问题现象',
        p: '浏览器控制台报 Access-Control-Allow-Origin 缺失；请求其实发出去了、后端也执行了，但响应被浏览器拦截，前端只拿到网络错误。'
      },
      {
        h: '修复方案：开发代理 + 生产放行',
        p: '开发期用 Vite 代理把 /api 转发到后端，浏览器眼里全是同源请求，一劳永逸；生产环境由后端 / 网关显式放行来源。',
        code: `// vite.config.js —— 开发期代理
export default defineConfig({
  server: {
    proxy: {
      '/api': { target: 'http://localhost:8080', changeOrigin: true }
    }
  }
})`
      },
      {
        h: '后端放行（Spring Boot）',
        code: `@Bean
public CorsWebFilter corsFilter() {
    var config = new CorsConfiguration();
    // 带 cookie 时不能写 "*"，必须显式列出来源
    config.setAllowedOriginPatterns(List.of("http://screen.example.com"));
    config.setAllowCredentials(true);
    config.addAllowedMethod("*");
    config.addAllowedHeader("*");
    var source = new UrlBasedCorsConfigurationSource();
    source.registerCorsConfiguration("/**", config);
    return new CorsWebFilter(source);
}`
      },
      {
        h: '排查要点',
        list: [
          '先区分「跨域失败」与「接口本身挂了」：Network 里看响应状态码',
          'OPTIONS 预检被拦 = 方法 / 请求头没放行；正式请求被拦 = Origin 没放行',
          '带 Authorization 自定义头会触发预检，后端要放行对应 header'
        ]
      }
    ]
  },

  'error-boundary': {
    intro: '一个图表接口 500，数据处理裸奔抛错，整页跟着白屏——模块之间没有隔离，错误一路冒泡到根组件。',
    sections: [
      {
        h: '问题现象',
        p: 'Network 里只有一个接口报错，页面却整个白掉；控制台是 "Cannot read properties of undefined"——某个模块对空数据取了 .map，渲染层没兜住，React 直接卸载了整棵树。'
      },
      {
        h: '修复方案：模块级 ErrorBoundary',
        p: '每个图卡包一层错误边界：单个模块炸了只显示该卡片的兜底文案，其余区域照常运转。注意错误边界只捕获渲染期错误，接口层还要自己 try / catch。',
        code: `class CardBoundary extends React.Component {
  state = { err: false }
  static getDerivedStateFromError() { return { err: true } }   // 触发降级 UI
  componentDidCatch(e) { reportError(e) }                       // 上报，别吞
  render() {
    return this.state.err
      ? <div className="card-fallback">该模块暂时无法加载</div>
      : this.props.children
  }
}

// 使用：<CardBoundary><KpiCard id="sales" /></CardBoundary>`
      },
      {
        h: '数据层防御',
        list: [
          '别裸取嵌套字段：res.data?.list ?? []，后端改字段名也不至于崩',
          '接口请求单独 try / catch，失败给兜底数据或空态，不把异常抛进渲染',
          '错误上报带模块 id 与接口地址，白屏复现时定位快'
        ]
      }
    ]
  },

  'retry': {
    intro: '大屏部署到现场机房，偶发一两个请求超时，图表空一块，下一次轮询又自己恢复——查日志什么都没有，典型弱网病。',
    sections: [
      {
        h: '问题现象',
        list: [
          '现场偶发接口挂起 30 秒以上（浏览器默认超时很长），期间图表空数据',
          '办公室一切正常，一到现场就偶发——网络抖动，机房到服务链路不稳',
          'axios 默认没配 timeout，请求一直吊着，页面看起来像「卡死」'
        ]
      },
      {
        h: '修复方案：超时 + 有限重试 + 退避',
        code: `const http = axios.create({ timeout: 8000 })   // 8 秒必须给结果

http.interceptors.response.use(null, async (err) => {
  const cfg = err.config
  if (!cfg) return Promise.reject(err)                    // 无 config 不重试
  cfg.__retry = cfg.__retry ?? 0
  if (cfg.__retry >= 2) return Promise.reject(err)        // 最多重试 2 次
  await new Promise(r => setTimeout(r, 1000 * 2 ** cfg.__retry))  // 1s / 2s 退避
  cfg.__retry++
  return http(cfg)
})`
      },
      {
        h: '边界',
        list: [
          '只有幂等的 GET 轮询适合自动重试，POST 别盲目重试',
          '轮询场景重试次数收紧（1 次足够），反正下一轮马上又来',
          '失败期间展示上一轮数据 + 更新时间，别清空图表'
        ]
      }
    ]
  },

  'legacy': {
    intro: '开发机 Chrome 一切正常，现场大屏一体机打开直接白屏，控制台 SyntaxError——一体机内置浏览器内核太老，新 ES 语法根本不认识。',
    sections: [
      {
        h: '问题现象',
        list: [
          '现场白屏，控制台报 SyntaxError / Unexpected token',
          '开发机、测试机全部正常，唯独现场一体机不行',
          '查一体机浏览器版本：Chromium 6x 甚至 5x，而代码里全是可选链、空值合并这些新语法'
        ]
      },
      {
        h: '原因',
        p: '打包产物里的新语法（可选链 ?.、空值合并 ??、顶层 await 等）在老内核里是解析期错误——JS 文件整个失败，直接白屏，一行业务代码都跑不到。polyfill 救不了语法错误，必须产出老内核能解析的第二套包。'
      },
      {
        h: '修复方案：@vitejs/plugin-legacy 双构建',
        code: `// vite.config.js
import legacy from '@vitejs/plugin-legacy'

export default defineConfig({
  plugins: [
    react(),
    legacy({
      targets: ['chrome >= 64'],      // 覆盖一体机内核下限
      modernPolyfills: true           // 现代包也补齐新 API（如 Array.at）
    })
  ]
})

// 产出两套产物：新内核自动走现代包，老内核自动加载 legacy + core-js polyfill`
      },
      {
        h: '现场纪律',
        list: [
          '进场第一天先查内核版本：一体机浏览器地址栏输入 chrome://version',
          '验收清单加一条「最低内核机器实测」——开发机模拟不了真现场',
          '依赖库同样有内核下限：升级 three / echarts 前先对内核版本'
        ]
      }
    ]
  }
}