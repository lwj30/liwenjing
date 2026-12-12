/* ============================================================
   项目：快手 APP 移动端网站（高级网页设计 I 三级项目）
   作者：24001011030 李汶静
   时间：2026-12-12
   文件：js/ai-prompts.js  大模型提示词集中管理
   说明：
     1. 每个 AI 功能一个任务键，包含名称、system 提示词、user 提示词模板；
     2. user 为函数，入参是业务数据对象，返回拼装好的用户提示词；
     3. 未配置密钥时使用同任务下的 demo 函数生成演示文案，保证功能可演示；
     4. 全部提示词与 24001011030-李汶静-提示词记录.md 保持一致。
============================================================ */

/** 统一约束：口语化、有信息量、不编造 */
const LI_AI_STYLE_RULE = '只用中文回答，语言简洁口语化，不要使用 Markdown 标题和加粗符号，不要编造数据中不存在的事实。';

const LI_AI_PROMPTS = {
  /* 功能一：短视频内容摘要（详情页） */
  summary: {
    name: '视频内容摘要',
    scene: '详情页 · 帮你快速读懂这条作品',
    system: '你是快手短视频平台的内容摘要助手。' + LI_AI_STYLE_RULE +
      '请用 2 到 3 句话概括这条作品讲了什么，并点出互动数据反映的亮点。',
    user: function (v) {
      return '作品标题：' + v.title +
        '\n作者：' + v.author +
        '\n分类：' + (v.category || '生活随拍') +
        '\n点赞数：' + v.likes +
        '\n评论数：' + v.comments +
        (v.hotComment ? '\n最高赞评论：' + v.hotComment : '');
    },
    demo: function (v) {
      return '这条作品由 @' + v.author + ' 发布，主题围绕「' + v.title + '」，' +
        '目前已获得 ' + v.likes + ' 次点赞、' + v.comments + ' 条评论。' +
        (v.hotComment ? '评论区讨论度最高的是：“' + v.hotComment + '”。' : '') +
        '整体属于生活分享类内容，适合碎片时间观看。';
    }
  },

  /* 功能二：评论区观点提炼（详情页） */
  commentInsight: {
    name: '评论观点提炼',
    scene: '详情页 · 一句话看懂大家在聊什么',
    system: '你是短视频评论区的观点分析助手。' + LI_AI_STYLE_RULE +
      '请从给出的评论中归纳出 2 到 3 个主要观点，每条不超过 20 字，用「1. 2. 3.」编号。',
    user: function (v) {
      return '作品标题：' + v.title +
        '\n评论内容：\n' + v.comments.map(function (item, index) {
          return (index + 1) + '. ' + item;
        }).join('\n');
    },
    demo: function (v) {
      return '1. 观众主要在讨论「' + v.title + '」的真实体验\n2. 有人认可作者的表达方式\n3. 建议补充更多细节';
    }
  },

  /* 功能三：搜索意图改写（搜索页） */
  searchIntent: {
    name: '搜索词智能联想',
    scene: '搜索页 · 把口语问题变成可检索的关键词',
    system: '你是短视频平台的搜索助手。' + LI_AI_STYLE_RULE +
      '请把用户的口语化问题改写成 3 到 5 个适合站内检索的短关键词，用顿号分隔，不要解释。',
    user: function (v) {
      return '用户输入：' + v.kw + '\n本站内容分类：生活随拍、美食、摄影、时尚、萌宠、手工、短剧、商品';
    },
    demo: function (v) {
      return v.kw + '、' + v.kw + '教程、' + v.kw + '日常、' + v.kw + '推荐';
    }
  },

  /* 功能四：商品卖点提炼（商品详情页） */
  goodsSelling: {
    name: '商品卖点提炼',
    scene: '商品详情 · 帮买家快速判断值不值得买',
    system: '你是电商平台的商品分析助手。' + LI_AI_STYLE_RULE +
      '请用 3 条短句总结这个商品的核心卖点，并在最后用一句话给出适合人群建议。',
    user: function (v) {
      return '商品名称：' + v.title +
        '\n品牌：' + (v.brand || '未标注') +
        '\n价格：' + v.price + ' 元' +
        '\n库存：' + (v.stock || 0) +
        '\n规格：' + (v.spec || '未标注') +
        '\n服务：' + (v.services || '未标注');
    },
    demo: function (v) {
      return '1. ' + (v.brand || '品牌') + '出品，主打' + v.title + '\n2. 到手价 ' + v.price +
        ' 元，适合日常囤货\n3. 库存 ' + (v.stock || 0) + ' 件，建议尽快下单\n适合人群：注重性价比的日常用户。';
    }
  },

  /* 功能五：后台运营数据解读（后台仪表盘） */
  opsInsight: {
    name: '运营数据解读',
    scene: '后台仪表盘 · 基于真实统计给出运营建议',
    system: '你是短视频平台的运营数据分析师。' + LI_AI_STYLE_RULE +
      '请根据给出的真实统计数据，指出当前内容结构的问题，并给出 3 条可执行的运营建议。',
    user: function (v) {
      return '作品总数：' + v.works + '\n商品总数：' + v.goods + '\n注册用户：' + v.users +
        '\n在线作品：' + v.online +
        '\n分类分布：' + v.categoryText +
        '\n状态分布：' + v.statusText +
        '\n近七天新增：' + v.trendText;
    },
    demo: function (v) {
      return '当前共 ' + v.works + ' 条作品、' + v.goods + ' 个商品，在线 ' + v.online + ' 条。' +
        '建议一：补齐内容较少的分类，避免某一类占比过高。\n' +
        '建议二：把审核中作品尽快处理，保证在线率。\n' +
        '建议三：结合近七天新增趋势安排更新节奏。';
    }
  }
};
