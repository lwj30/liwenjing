/* 本地 mock 数据备份（作者：24001011030 李汶静）
   用途：直接双击以 file:// 打开时，浏览器禁止 fetch 读取本地 JSON，
   此时 liFetchJSON 自动回退到本文件中的数据，保证页面照常渲染。
   通过 http 服务器访问时仍优先使用 fetch。 */
window.LI_MOCK = {
  "data/admin.json": {
    "stats": {
      "total": 128,
      "pending": 6,
      "plays": "52.6万",
      "fans": "2.3万"
    },
    "list": [
      {
        "id": 1,
        "cover": "img/cover-ally.jpg",
        "title": "「ally看自己恋综被气到了」姐妹我今天我看第三期",
        "author": "Ally(分享版)",
        "time": "2026-11-28 14:10",
        "status": "pass"
      },
      {
        "id": 2,
        "cover": "img/u-01.jpg",
        "title": "提车日记｜今天把新车开回家",
        "author": "静丫头",
        "time": "2026-11-29 18:22",
        "status": "wait"
      },
      {
        "id": 3,
        "cover": "img/cover-costume.jpg",
        "title": "那个占据我身体10年的穿越女",
        "author": "半包薯条娱乐站",
        "time": "2026-11-30 09:05",
        "status": "pass"
      },
      {
        "id": 4,
        "cover": "img/u-13.jpg",
        "title": "生活小妙招：橙子加蜡烛",
        "author": "阿汶",
        "time": "2026-12-01 10:40",
        "status": "wait"
      },
      {
        "id": 5,
        "cover": "img/u-11.jpg",
        "title": "猫猫：对不起我的事以后少干",
        "author": "密奥APP",
        "time": "2026-12-02 16:18",
        "status": "pass"
      },
      {
        "id": 6,
        "cover": "img/u-04.jpg",
        "title": "街拍｜路边的黑色轿跑",
        "author": "小鹿同学",
        "time": "2026-12-03 20:33",
        "status": "down"
      },
      {
        "id": 7,
        "cover": "img/u-15.jpg",
        "title": "手工木雕，细节太治愈了",
        "author": "半包薯条娱乐站",
        "time": "2026-12-04 07:12",
        "status": "pass"
      },
      {
        "id": 8,
        "cover": "img/u-03.jpg",
        "title": "商业街的傍晚，人间烟火气",
        "author": "小鹿同学",
        "time": "2026-12-05 11:26",
        "status": "wait"
      }
    ]
  },
  "data/category.json": {
    "city": "大连市",
    "subTabs": [
      "推荐",
      "美食",
      "风景",
      "生活"
    ],
    "items": [
      {
        "cover": "img/u-01.jpg",
        "tag": "甘井子",
        "name": "提车日记｜今天把新车开回家",
        "views": "1.8万"
      },
      {
        "cover": "img/u-03.jpg",
        "tag": "中山区",
        "name": "商业街的傍晚，人间烟火气",
        "views": "1.1万"
      },
      {
        "cover": "img/u-04.jpg",
        "tag": "沙河口",
        "name": "街拍｜路边的黑色轿跑",
        "views": "8620"
      },
      {
        "cover": "img/u-02.jpg",
        "tag": "家里厨房",
        "name": "直播切片：今天做红烧肉",
        "views": "7360"
      },
      {
        "cover": "img/u-08.jpg",
        "tag": "高新园",
        "name": "冬日里的人像，光刚刚好",
        "views": "5230"
      },
      {
        "cover": "img/u-13.jpg",
        "tag": "生活",
        "name": "生活小妙招：橙子加蜡烛",
        "views": "4310"
      }
    ]
  },
  "data/comments.json": {
    "total": 286,
    "list": [
      {
        "avatar": "img/avatar-2.svg",
        "name": "蓝花楹心有所问",
        "text": "第三期真的笑死我了，姐妹你的反应太真实了",
        "time": "2小时前",
        "like": 128,
        "liked": false
      },
      {
        "avatar": "img/avatar-3.svg",
        "name": "半包薯条娱乐站",
        "text": "这期剪辑确实有点问题，气得我想关电视",
        "time": "3小时前",
        "like": 96,
        "liked": false
      },
      {
        "avatar": "img/avatar-4.svg",
        "name": "小鹿同学",
        "text": "求一个完整版链接，蹲蹲蹲",
        "time": "5小时前",
        "like": 41,
        "liked": false
      },
      {
        "avatar": "img/avatar-me.svg",
        "name": "阿汶",
        "text": "我也在追这档，看到这里直接破防",
        "time": "6小时前",
        "like": 33,
        "liked": true
      },
      {
        "avatar": "img/avatar-1.svg",
        "name": "Ally(分享版)",
        "text": "谢谢大家的喜欢，下一期继续陪你们看",
        "time": "8小时前",
        "like": 512,
        "liked": false
      },
      {
        "avatar": "img/avatar-4.svg",
        "name": "路过的小透明",
        "text": "第一次刷到，关注了",
        "time": "昨天",
        "like": 12,
        "liked": false
      }
    ]
  },
  "data/detail.json": {
    "id": "v1001",
    "cover": "img/cover-ally.jpg",
    "title": "「ally看自己恋综被气到了」姐妹我今天我看第三期",
    "author": {
      "name": "Ally(分享版)",
      "avatar": "img/avatar-1.svg",
      "fans": "1.4万粉丝"
    },
    "music": "原声 - Ally(分享版)",
    "likes": 14000,
    "comments": 286,
    "favorites": 1024,
    "shares": 356,
    "following": false
  },
  "data/drama.json": {
    "title": "锦衣之下 · 第 1 集",
    "cover": "img/drama-01.jpg",
    "author": "小董老师",
    "avatar": "img/avatar-4.svg",
    "time": "21小时前",
    "desc": "点击左下角「观看全集」",
    "subtitle": "“上司设计要陷害沈炼等人”",
    "likes": 2,
    "comments": 0,
    "favorites": 1,
    "shares": 0,
    "episodes": 10,
    "episodeComments": [
      {
        "avatar": "img/avatar-2.svg",
        "name": "蓝花楹心有所问",
        "text": "这一集节奏好快，沈炼太惨了",
        "time": "1小时前",
        "like": 12
      },
      {
        "avatar": "img/avatar-3.svg",
        "name": "半包薯条娱乐站",
        "text": "蹲一个全集链接",
        "time": "3小时前",
        "like": 6
      },
      {
        "avatar": "img/avatar-me.svg",
        "name": "阿汶",
        "text": "画面质感不错，追了",
        "time": "5小时前",
        "like": 3
      }
    ]
  },
  "data/feed-follow.json": {
    "title": "关注",
    "watchers": [
      {
        "name": "Ally",
        "avatar": "img/avatar-1.svg",
        "dot": true
      },
      {
        "name": "薯条",
        "avatar": "img/avatar-3.svg",
        "dot": true
      },
      {
        "name": "蓝花楹",
        "avatar": "img/avatar-2.svg",
        "dot": false
      },
      {
        "name": "小鹿",
        "avatar": "img/avatar-4.svg",
        "dot": true
      },
      {
        "name": "阿汶",
        "avatar": "img/avatar-me.svg",
        "dot": false
      }
    ],
    "columns": [
      [
        {
          "type": "video",
          "cover": "img/cover-costume.jpg",
          "alt": "古装剧封面",
          "line1": "那个占据我身体10年的穿越女",
          "line2": "",
          "avatar": "img/avatar-3.svg",
          "name": "半包薯条娱乐...",
          "likes": "1.0万"
        },
        {
          "type": "quote",
          "text": "等更的差不多了再看吧，<mark class=\"li_mark_pink\">追剧</mark>也要有<mark class=\"li_mark_purple\">节奏感</mark>。"
        }
      ],
      [
        {
          "type": "video",
          "cover": "img/u-08.jpg",
          "alt": "冬日人像",
          "line1": "冬日里的人像，光刚刚好",
          "line2": "",
          "avatar": "img/avatar-4.svg",
          "name": "小鹿同学",
          "likes": "8624"
        },
        {
          "type": "video",
          "cover": "img/u-13.jpg",
          "alt": "生活小妙招",
          "line1": "生活小妙招：橙子加蜡烛",
          "line2": "",
          "avatar": "img/avatar-2.svg",
          "name": "蓝花楹心有所问",
          "likes": "3120"
        }
      ]
    ]
  },
  "data/feed.json": {
    "title": "发现",
    "columns": [
      [
        {
          "type": "video",
          "cover": "img/cover-ally.jpg",
          "alt": "视频封面：白衣长发女生",
          "line1": "「ally看自己恋综被气到了」",
          "line2": "姐妹我今天我看<em>第三期</em>",
          "avatar": "img/avatar-1.svg",
          "name": "Ally(分享版)",
          "likes": "1.4万"
        },
        {
          "type": "quote",
          "text": "一开始追的很起劲，喜欢飞雪，马萌，<mark class=\"li_mark_pink\">纯稚</mark>，但最近看到很多<mark class=\"li_mark_purple\">有争议的贴子</mark>，我就想停下来了，等更的差不多了再看吧。"
        },
        {
          "type": "text",
          "text": "一开始追的很起劲，喜欢飞雪，马萌，纯稚，但最近...",
          "avatar": "img/avatar-2.svg",
          "name": "蓝花楹心有所问",
          "likes": ""
        }
      ],
      [
        {
          "type": "video",
          "cover": "img/cover-costume.jpg",
          "alt": "视频封面：粉色古装女子",
          "line1": "那个占据我身体10年的穿越女",
          "line2": "",
          "avatar": "img/avatar-3.svg",
          "name": "半包薯条娱乐...",
          "likes": "1.0万"
        },
        {
          "type": "video",
          "cover": "img/cover-dance.jpg",
          "alt": "视频封面：灰蓝色连衣裙女生",
          "tall": true,
          "line1": "",
          "line2": "",
          "avatar": "",
          "name": "",
          "likes": ""
        }
      ]
    ]
  },
  "data/goods.json": {
    "list": [
      {
        "id": 1,
        "image": "img/goods-01.jpg",
        "title": "大师调香洗衣液 深层洁净持久留香 2KG 家庭装",
        "brand": "全净大师",
        "shop": "长林壹号",
        "price": "0.01",
        "origin": "6.2",
        "sold": "1.9万",
        "spec": "2KG / 瓶",
        "services": "先用后付 · 48小时内发货 · 极速退款",
        "stock": 268,
        "status": "上架",
        "date": "2026-12-05"
      },
      {
        "id": 2,
        "image": "img/goods-02.jpg",
        "title": "心相印茶语丝享系列 手帕纸 3层28抽 随身装",
        "brand": "心相印",
        "shop": "长林壹号",
        "price": "0.01",
        "origin": "3.0",
        "sold": "2.4万",
        "spec": "3层28抽 × 10包",
        "services": "官方授权 · 正品保证 · 极速退款",
        "stock": 512,
        "status": "上架",
        "date": "2026-12-04"
      },
      {
        "id": 3,
        "image": "img/goods-03.jpg",
        "title": "迷你镂空排骨梳 学生便携按摩梳 卷发梳",
        "brand": "望旧乡",
        "shop": "长林壹号",
        "price": "0.01",
        "origin": "3.0",
        "sold": "2.4万",
        "spec": "樱花粉 / 象牙白",
        "services": "七天无理由 · 破损包赔 · 极速退款",
        "stock": 186,
        "status": "上架",
        "date": "2026-12-03"
      },
      {
        "id": 4,
        "image": "img/goods-04.jpg",
        "title": "家用抽绳垃圾袋 加厚手提式 厨房一次性塑料袋",
        "brand": "优+家居",
        "shop": "长林壹号",
        "price": "0.01",
        "origin": "9.9",
        "sold": "8600",
        "spec": "45cm × 50cm / 30只",
        "services": "加厚承重 · 一拉即收 · 极速退款",
        "stock": 340,
        "status": "上架",
        "date": "2026-11-30"
      },
      {
        "id": 5,
        "image": "img/goods-05.jpg",
        "title": "无痕防滑衣架 家用晾衣架 10 个装",
        "brand": "欧润哲",
        "shop": "长林壹号",
        "price": "0.01",
        "origin": "10.8",
        "sold": "6200",
        "spec": "10 个装 / 随机色",
        "services": "立体防滑 · 100% 正品 · 极速退款",
        "stock": 0,
        "status": "下架",
        "date": "2026-11-28"
      },
      {
        "id": 6,
        "image": "img/goods-06.jpg",
        "title": "新人专享礼包 0.01 元购 福利随机发",
        "brand": "快手小店",
        "shop": "长林壹号",
        "price": "0.01",
        "origin": "20.0",
        "sold": "3200",
        "spec": "随机礼包 / 1 份",
        "services": "新人专享 · 数量有限 · 极速退款",
        "stock": 99,
        "status": "上架",
        "date": "2026-12-02"
      }
    ]
  },
  "data/hot.json": {
    "tabs": [
      "热门",
      "直播",
      "放映厅",
      "生活",
      "团购"
    ],
    "list": [
      {
        "title": "还有28天就2027年了",
        "heat": "3286.4万",
        "tag": "热"
      },
      {
        "title": "金正恩参访天津后启用新专列",
        "heat": "2871.2万",
        "tag": ""
      },
      {
        "title": "中国经济优势正被重新认识",
        "heat": "2410.8万",
        "tag": ""
      },
      {
        "title": "尼泊尔泥石流失踪39人",
        "heat": "1982.5万",
        "tag": "热"
      },
      {
        "title": "21岁男子遗体被打捞上岸",
        "heat": "1760.1万",
        "tag": "新"
      },
      {
        "title": "中办国办印发基础教育意见",
        "heat": "1523.7万",
        "tag": "新"
      },
      {
        "title": "长春动植物园惊现野生东北虎",
        "heat": "1388.0万",
        "tag": "新"
      },
      {
        "title": "友谊之歌见证中朝传统友谊",
        "heat": "1204.6万",
        "tag": ""
      }
    ],
    "columns": [
      [
        {
          "type": "video",
          "cover": "img/u-06.jpg",
          "alt": "热榜视频封面",
          "line1": "镜头下的一瞬间，光刚刚好",
          "line2": "",
          "avatar": "img/avatar-4.svg",
          "name": "小鹿同学",
          "likes": "1.2万"
        },
        {
          "type": "video",
          "cover": "img/u-11.jpg",
          "alt": "热榜视频封面",
          "line1": "猫猫：对不起我的事以后少干",
          "line2": "",
          "avatar": "img/avatar-2.svg",
          "name": "密奥APP",
          "likes": "9430"
        }
      ],
      [
        {
          "type": "video",
          "cover": "img/u-14.jpg",
          "alt": "热榜视频封面",
          "line1": "黑白滤镜下的一天",
          "line2": "",
          "avatar": "img/avatar-1.svg",
          "name": "Ally(分享版)",
          "likes": "8624"
        },
        {
          "type": "video",
          "cover": "img/u-15.jpg",
          "alt": "热榜视频封面",
          "line1": "手工木雕，细节太治愈了",
          "line2": "",
          "avatar": "img/avatar-3.svg",
          "name": "半包薯条娱乐...",
          "likes": "3.1万"
        }
      ]
    ]
  },
  "data/messages.json": {
    "types": [
      {
        "key": "like",
        "name": "赞",
        "badge": 12
      },
      {
        "key": "comment",
        "name": "评论",
        "badge": 5
      },
      {
        "key": "fans",
        "name": "粉丝",
        "badge": 3
      },
      {
        "key": "system",
        "name": "系统",
        "badge": 0
      }
    ],
    "list": [
      {
        "name": "半包薯条娱乐站",
        "avatar": "img/avatar-3.svg",
        "text": "哈哈哈哈哈姐妹你太可爱了",
        "time": "刚刚",
        "unread": true
      },
      {
        "name": "蓝花楹心有所问",
        "avatar": "img/avatar-2.svg",
        "text": "第三期在哪里看呀，求指路",
        "time": "10分钟前",
        "unread": true
      },
      {
        "name": "小鹿同学",
        "avatar": "img/avatar-4.svg",
        "text": "已关注，期待你的下一条作品",
        "time": "1小时前",
        "unread": false
      },
      {
        "name": "Ally(分享版)",
        "avatar": "img/avatar-1.svg",
        "text": "谢谢喜欢，新视频已经发啦",
        "time": "昨天",
        "unread": false
      },
      {
        "name": "快手小助手",
        "avatar": "img/avatar-me.svg",
        "text": "你的作品《大连的日落》已通过审核",
        "time": "昨天",
        "unread": false
      },
      {
        "name": "大连同城",
        "avatar": "img/avatar-4.svg",
        "text": "你关注的话题有新内容更新",
        "time": "2天前",
        "unread": false
      }
    ]
  },
  "data/search.json": {
    "hot": [
      "提车日记",
      "大连街拍",
      "猫猫日常",
      "生活小妙招",
      "手工木雕",
      "冬日人像"
    ],
    "history": [
      "恋综第三期",
      "商业街",
      "生活妙招"
    ],
    "list": [
      {
        "title": "「ally看自己恋综被气到了」姐妹我今天我看第三期",
        "author": "Ally(分享版)",
        "type": "视频",
        "cover": "img/cover-ally.jpg"
      },
      {
        "title": "那个占据我身体10年的穿越女",
        "author": "半包薯条娱乐站",
        "type": "视频",
        "cover": "img/cover-costume.jpg"
      },
      {
        "title": "提车日记｜今天把新车开回家",
        "author": "静丫头",
        "type": "图文",
        "cover": "img/u-01.jpg"
      },
      {
        "title": "商业街的傍晚，人间烟火气",
        "author": "小鹿同学",
        "type": "视频",
        "cover": "img/u-03.jpg"
      },
      {
        "title": "街拍｜路边的黑色轿跑",
        "author": "小鹿同学",
        "type": "视频",
        "cover": "img/u-04.jpg"
      },
      {
        "title": "手工木雕，细节太治愈了",
        "author": "半包薯条娱乐站",
        "type": "视频",
        "cover": "img/u-15.jpg"
      },
      {
        "title": "猫猫：对不起我的事以后少干",
        "author": "密奥APP",
        "type": "视频",
        "cover": "img/u-11.jpg"
      },
      {
        "title": "生活小妙招：橙子加蜡烛",
        "author": "阿汶",
        "type": "图文",
        "cover": "img/u-13.jpg"
      },
      {
        "title": "冬日里的人像，光刚刚好",
        "author": "蓝花楹心有所问",
        "type": "图文",
        "cover": "img/u-08.jpg"
      },
      {
        "title": "黑白滤镜下的一天",
        "author": "Ally(分享版)",
        "type": "视频",
        "cover": "img/u-14.jpg"
      }
    ]
  },
  "data/shop.json": {
    "categories": [
      "推荐",
      "直播精选",
      "女装",
      "百货",
      "食品",
      "生鲜"
    ],
    "list": [
      {
        "id": 1,
        "image": "img/goods-01.jpg",
        "brand": "全净大师",
        "benefit": "超级爆品",
        "cut": "直降6.1元",
        "price": "0.01",
        "origin": "6.2",
        "sold": "1.9万"
      },
      {
        "id": 2,
        "image": "img/goods-02.jpg",
        "brand": "心相印茶语丝享系列",
        "benefit": "官方授权",
        "cut": "到手共2包",
        "price": "0.01",
        "origin": "3.0",
        "sold": "2.4万"
      },
      {
        "id": 3,
        "image": "img/goods-03.jpg",
        "brand": "望旧乡",
        "benefit": "超级爆品",
        "cut": "直降2.9元",
        "price": "0.01",
        "origin": "3.0",
        "sold": "2.4万"
      },
      {
        "id": 4,
        "image": "img/goods-04.jpg",
        "brand": "优+家居",
        "benefit": "居家好物",
        "cut": "一拉即收",
        "price": "0.01",
        "origin": "9.9",
        "sold": "8600"
      },
      {
        "id": 5,
        "image": "img/goods-05.jpg",
        "brand": "欧润哲",
        "benefit": "立体防滑",
        "cut": "10个装",
        "price": "0.01",
        "origin": "10.8",
        "sold": "6200"
      },
      {
        "id": 6,
        "image": "img/goods-06.jpg",
        "brand": "快手小店",
        "benefit": "新人专享",
        "cut": "不撸白不撸",
        "price": "0.01",
        "origin": "20.0",
        "sold": "3200"
      },
      {
        "id": 7,
        "image": "img/u-13.jpg",
        "brand": "暖居手作",
        "benefit": "手工香薰",
        "cut": "买二送一",
        "price": "19.9",
        "origin": "39.9",
        "sold": "5300"
      },
      {
        "id": 8,
        "image": "img/u-15.jpg",
        "brand": "匠心木作",
        "benefit": "手工木雕",
        "cut": "限量发售",
        "price": "89",
        "origin": "168",
        "sold": "2100"
      }
    ]
  },
  "data/user.json": {
    "name": "李汶静",
    "kuaishouId": "liwenjing_11030",
    "studentNo": "24001011030",
    "avatar": "img/avatar-me.svg",
    "bio": "大连东软信息学院 · 高级网页设计 I",
    "follow": 128,
    "fans": "2368",
    "likes": "18.6万",
    "works": 9
  },
  "data/users.json": {
    "list": [
      {
        "id": 1,
        "phone": "13900000000",
        "name": "李汶静",
        "avatar": "img/avatar-me.svg",
        "role": "admin",
        "joined": "2026-09-01",
        "status": "正常"
      },
      {
        "id": 2,
        "phone": "13800000000",
        "name": "ally",
        "avatar": "img/avatar-study.svg",
        "role": "user",
        "joined": "2026-10-12",
        "status": "正常"
      },
      {
        "id": 3,
        "phone": "13700000000",
        "name": "蓝花楹",
        "avatar": "img/avatar-travel.svg",
        "role": "user",
        "joined": "2026-11-20",
        "status": "禁用"
      }
    ]
  },
  "data/works.json": {
    "list": [
      {
        "id": 1,
        "title": "提车日记 | 人生第一台车，开回家的路上手都在抖",
        "category": "生活随拍",
        "author": "阿禾",
        "cover": "img/u-01.jpg",
        "views": "1.8万",
        "likes": 1842,
        "status": "在线",
        "date": "2026-12-05"
      },
      {
        "id": 2,
        "title": "深夜厨房直播：一个人也要好好吃饭",
        "category": "美食",
        "author": "小林",
        "cover": "img/u-02.jpg",
        "views": "7360",
        "likes": 736,
        "status": "在线",
        "date": "2026-12-05"
      },
      {
        "id": 3,
        "title": "商业街夜景随手拍，霓虹灯下的人间烟火",
        "category": "摄影",
        "author": "木木",
        "cover": "img/u-03.jpg",
        "views": "1.1万",
        "likes": 1120,
        "status": "在线",
        "date": "2026-12-04"
      },
      {
        "id": 4,
        "title": "冬日街拍穿搭合集，保暖和好看我都要",
        "category": "时尚",
        "author": "小满",
        "cover": "img/u-04.jpg",
        "views": "8620",
        "likes": 862,
        "status": "审核中",
        "date": "2026-12-04"
      },
      {
        "id": 5,
        "title": "猫猫今天又把我的键盘当床了",
        "category": "萌宠",
        "author": "一只猫",
        "cover": "img/u-06.jpg",
        "views": "6520",
        "likes": 1290,
        "status": "在线",
        "date": "2026-12-03"
      },
      {
        "id": 6,
        "title": "冬日人像练习：午后四点的逆光刚刚好",
        "category": "摄影",
        "author": "阿禾",
        "cover": "img/u-08.jpg",
        "views": "5230",
        "likes": 523,
        "status": "在线",
        "date": "2026-12-02"
      },
      {
        "id": 7,
        "title": "十只猫里九只都爱纸箱，剩下那只爱我的显示器",
        "category": "萌宠",
        "author": "一只猫",
        "cover": "img/u-11.jpg",
        "views": "9430",
        "likes": 2048,
        "status": "在线",
        "date": "2026-12-01"
      },
      {
        "id": 8,
        "title": "三个生活小妙招，厨房油污十分钟搞定",
        "category": "生活随拍",
        "author": "小妙",
        "cover": "img/u-13.jpg",
        "views": "4310",
        "likes": 431,
        "status": "下架",
        "date": "2026-11-30"
      },
      {
        "id": 9,
        "title": "一块废木头变成小摆件，木雕手作全过程",
        "category": "手工",
        "author": "木作阿明",
        "cover": "img/u-14.jpg",
        "views": "3280",
        "likes": 638,
        "status": "审核中",
        "date": "2026-11-29"
      }
    ]
  }
};
