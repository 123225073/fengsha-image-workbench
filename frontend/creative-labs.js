/* ==========================================================================
   风沙生图工作台 · 创意玩法中心 3.0 (Creative Labs Pro)
   5 大前沿高端 AI + 3D 互动生图玩法，全部支持动态读秒动画与原生大图滚轮缩放查看：
   1. AI 全套 IP / 商业销售物料（18 款高频物料自由勾选批量棚拍）
   2. 3D 可动关节人偶 · 姿态与镜头导演台（拖拽 15 关节 + 360°机位 + AI 双图控姿生图）
   3. 角色一致性工坊（微信表情包九宫格自动切 9 张 / 三视图设定集 / 4 格电影分镜）
   4. 3D 商业空间搭景台（自由摆放 3D 道具构图 → AI 渲染高奢静物大片）
   5. 3D 样机影棚 Pro（6 款载体 + 构图微调 + 8 款展厅 + AI 实景背景 + MP4 录屏）
   ========================================================================== */

(() => {
  const ownerId = account?.id ?? "";
  const STORAGE_KEY = "fengsha.creativeLabs.v4:" + (ownerId || "guest");

  function roundRectPath(ctx, x, y, w, h, r) {
    const rr = Math.max(0, Math.min(r || 0, Math.abs(w) / 2, Math.abs(h) / 2));
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  const LAB_CATEGORIES = [
    {id: "all", label: "全部玩法"},
    {id: "magic", label: "时光 & 视觉魔术"},
    {id: "studio3d", label: "3D & 空间交互"},
    {id: "commercial", label: "商业 & 知识创作"}
  ];

  const LAB_ITEMS = [
    {
      id: "ip-kit",
      category: "commercial",
      badge: "18 款物料",
      title: "AI 全套 IP / 销售物料",
      desc: "涵盖潮玩、穿搭、线下广告与电商公域 18 种高频商业物料，自由勾选批量生成真实棚拍大片"
    },
    {
      id: "pose-director",
      category: "studio3d",
      badge: "3D 控姿",
      title: "3D 可动人偶 · 姿态导演台",
      desc: "自由拖拽全身关节与 360° 摄影机位，将 3D 骨架与角色图融合，精准控制 AI 拍照姿势与场景"
    },
    {
      id: "character-studio",
      category: "commercial",
      badge: "公域裂变",
      title: "角色工坊 · 表情包 / 三视图 / 分镜",
      desc: "一键生成微信表情包 9 宫格（自动切 9 张单图）、IP 标准三视图与 9 格不崩脸电影分镜"
    },
    {
      id: "stage-3d",
      category: "studio3d",
      badge: "空间布景",
      title: "3D 商业空间搭景台",
      desc: "在 3D 空间自由摆放展台、拱门、镜面球与主光构图，AI 严格按白模透视渲染成高奢商业大片"
    },
    {
      id: "mockup-pro",
      category: "studio3d",
      badge: "AI 实景",
      title: "3D 样机影棚 Pro",
      desc: "6 款 3D 载体支持图片缩放平移居中、8 种炫酷展厅光影、AI 生成实景背景与高清 MP4 录屏"
    }
  ];

  const EXTERNAL_MODULES = new Map();
  let cachedExtPersist = {};

  const BUILTIN_SAMPLES = [
    {id: "sample-hero", name: "风沙主视觉示例", url: "/frontend/fengsha-hero.webp"},
    {id: "sample-aurora", name: "极光棱镜示例", url: "/frontend/auth-aurora.webp"},
    {id: "sample-brand", name: "品牌徽标示例", url: "/frontend/brand.png"}
  ];

  const IP_CATEGORIES = ["全部", "潮玩文创", "穿搭日用", "线下广告", "电商公域"];

  const IP_STYLES = [
    {id: "luxury", name: "黑金高奢", text: "黑金轻奢、高级暗调质感与拉丝金属光泽"},
    {id: "trendy", name: "潮流先锋", text: "年轻潮玩、高饱和撞色先锋街头设计"},
    {id: "minimal", name: "极简画廊", text: "极简奶油白与高级灰、北欧当代画廊设计感"},
    {id: "guochao", name: "东方新中式", text: "当代新中式美学、温润雅致宣纸与墨玉质感"},
    {id: "cyber", name: "赛博霓虹未来", text: "赛博朋克未来科技感、青紫霓虹轮廓光与全息透明材质"},
    {id: "french", name: "法式复古胶片", text: "巴黎午后法式复古胶片摄影、温暖怀旧颗粒与柔和阳光"},
    {id: "japanese", name: "日系治愈原木", text: "日系森系治愈美学、温润原木与清透自然日光空气感"},
    {id: "pop", name: "多巴胺波普潮玩", text: "明快多巴胺波普艺术配色、高光糖果漆与活力潮玩质感"},
    {id: "morandi", name: "莫兰迪轻奢奶油", text: "低饱和莫兰迪高级灰粉色系、柔和奶油磨砂与轻奢高级感"},
    {id: "gothic", name: "暗黑哥特艺术", text: "暗黑哥特艺术殿堂风格、深邃天鹅绒与银饰冷冽光影"}
  ];

  const IP_SCENES = [
    // 潮玩文创
    {id: "blindbox", cat: "潮玩文创", title: "潮流盲盒手办棚拍", preset: "box", desc: "泡泡玛特级哑光潮玩手办 + 透明底座与包装盒棚拍",
      prompt: (b, s) => `以参考图中的 IP 形象/视觉元素为核心原型，创作一款高端潮流盲盒手办实物商业棚拍照片，${s}风格。手办材质为细腻哑光 PVC 与局部珠光漆，立在精致圆盘底座上，旁边摆放印有品牌名「${b}」的精致盲盒包装盒。专业影棚柔光箱布光，浅景深虚化背景，8K 真实产品摄影。`},
    {id: "acrylic", cat: "潮玩文创", title: "亚克力立牌 & 钥匙扣周边", preset: "frame", desc: "高透滴胶亚克力桌面立牌与金属扣钥匙挂件实拍",
      prompt: (b, s) => `精致二次元/潮玩文创周边棚拍，${s}风格。温润石材桌面上陈列着高透明加厚亚克力立牌与金属扣亚克力钥匙扣，立牌画面精准呈现参考图主体形象，底座印有「${b}」。通透边缘折射柔光，微距商业静物摄影质感。`},
    {id: "badge-magnet", cat: "潮玩文创", title: "烤漆金属徽章 & 冰箱贴", preset: "frame", desc: "珐琅烤漆金边徽章、纪念币与立体冰箱贴组合",
      prompt: (b, s) => `高端品牌文创衍生品静物棚拍，${s}风格。精致绒布与质感卡纸上陈列着一套根据参考图设计的珐琅烤漆金属胸针徽章与立体冰箱贴，金属镶边泛起细腻拉丝光泽，卡纸烫金印有「${b}」。柔和侧光，奢侈品微距摄影。`},
    {id: "mug", cat: "潮玩文创", title: "联名陶瓷马克杯 & 杯垫", preset: "frame", desc: "哑光釉面马克杯与皮质杯垫的午后桌面棚拍",
      prompt: (b, s) => `高端联名陶瓷马克杯商业静物摄影，${s}风格。一只质感哑光陶瓷马克杯放在皮质杯垫与木质桌面上，杯身自然印制参考图主视觉与品牌字标「${b}」，杯口微冒热气。温暖自然侧光，高级生活方式杂志大片。`},
    {id: "giftbox", cat: "潮玩文创", title: "高奢礼盒开箱静物大片", preset: "box", desc: "微开启烫金礼盒 + 丝带 + 周边卡片立体陈列",
      prompt: (b, s) => `高端定制品牌礼盒开箱商业棚拍，${s}风格。深邃质感特种纸精装礼盒呈微开启状态，盒盖烫金印有「${b}」与参考图视觉徽章，礼盒内精致摆放定制卡片、金属徽章与丝带。立体影棚布光，奢侈品静物摄影。`},

    // 穿搭日用
    {id: "cafe-tote", cat: "穿搭日用", title: "联名咖啡杯 & 高奢手提袋", preset: "box", desc: "大理石台面自然侧光，品牌视觉自然丝印袋身",
      prompt: (b, s) => `高端品牌联名周边商业静物摄影，${s}风格。一只高级哑光纸质手提袋和一只精致联名咖啡杯摆放在温润大理石台面上，参考图主视觉与品牌名「${b}」自然丝印在手提袋正面与杯套上，真实纸张折痕与光影。高级杂志静物大片。`},
    {id: "hoodie", cat: "穿搭日用", title: "潮牌联名卫衣 / T恤实拍", preset: "standee", desc: "重磅纯棉卫衣潮牌胶印，买手店 Lookbook 质感",
      prompt: (b, s) => `时尚潮流品牌 Lookbook 商业实拍，${s}风格。重磅纯棉连帽卫衣与廓形 T 恤精致陈列在极简潮流买手店内，参考图核心图案以高精度胶印工艺自然印在胸前与后背，贴合布料纹理褶皱，细节处点缀织标「${b}」。时尚杂志级摄影。`},
    {id: "canvas-bag", cat: "穿搭日用", title: "文创帆布托特包街拍", preset: "standee", desc: "厚实帆布托特包户外自然光挂拍与静物搭配",
      prompt: (b, s) => `高级生活方式品牌帆布托特包实拍大片，${s}风格。厚磅帆布托特包挂在极简建筑墙边或咖啡馆木椅上，包身清晰丝印参考图主视觉与「${b}」，布料肌理真实，阳光斑驳树影斜射，小红书爆款审美质感。`},
    {id: "phone-case", cat: "穿搭日用", title: "定制旗舰手机壳 & 耳机壳", preset: "phone", desc: "磨砂磁吸手机壳与无线耳机保护壳质感静物拍",
      prompt: (b, s) => `高端数码配件周边商业棚拍，${s}风格。一台旗舰手机佩戴印有参考图主视觉的磨砂磁吸保护壳，旁边搭配同系列定制无线耳机保护壳与挂绳，饰有精致字标「${b}」。极简石材背景，柔和轮廓光，苹果级产品摄影。`},
    {id: "pillow-rug", cat: "穿搭日用", title: "潮玩定制抱枕 & 簇绒地毯", preset: "frame", desc: "现代设计师客厅沙发上的联名抱枕与异形地毯",
      prompt: (b, s) => `现代设计师家居空间商业实拍，${s}风格。质感极简客厅沙发上摆放着印有参考图图案的定制天鹅绒抱枕，地面铺设同主题异形手工簇绒地毯，角落点缀「${b}」品牌标识。温暖自然日光，家居美学杂志大片。`},

    // 线下广告
    {id: "billboard", cat: "线下广告", title: "商圈裸眼 3D 户外巨幕", preset: "billboard", desc: "繁华都市核心商圈夜景转角 LED 大屏震撼实拍",
      prompt: (b, s) => `繁华国际都市核心商圈夜景街拍，高楼转角处一块巨大的高清 LED 户外广告大屏正在展示参考图主视觉作品，画面一角优雅呈现品牌名「${b}」，${s}氛围。屏幕光线照亮周围玻璃幕墙与夜空，车流光轨虚化，震撼商业实拍。`},
    {id: "subway-box", cat: "线下广告", title: "地铁站 / 电梯框架灯箱广告", preset: "standee", desc: "高端地铁通道巨幅背光灯箱，真实透视与路人虚化",
      prompt: (b, s) => `现代都市高端地铁站通道商业广告实拍，${s}风格。墙面一整排明亮的超清背光灯箱展示着以参考图为主视觉的商业宣传海报，醒目排版品牌名「${b}」，地面反光倒映灯箱光芒，前景有轻微动态虚化的都市行人。`},
    {id: "popup-store", cat: "线下广告", title: "线下快闪店门头 & 橱窗", preset: "billboard", desc: "高奢潮流商圈快闪店建筑外观与发光品牌门头",
      prompt: (b, s) => `潮流商业街区高端品牌快闪店建筑实拍，${s}风格。极具设计感的落地玻璃橱窗内陈列着参考图主题艺术装置与周边，门头上方安装立体发光品牌字标「${b}」，傍晚蓝调时刻温暖室内灯光溢出，建筑摄影大片。`},
    {id: "expo-booth", cat: "线下广告", title: "展会易拉宝 & 签名墙展位", preset: "standee", desc: "大型设计展/漫展现场的立体展位与签名打卡墙",
      prompt: (b, s) => `高端行业峰会与潮玩艺术展现场实拍，${s}风格。精致设计的品牌独立展位，包含巨幅主视觉背景墙、落地铝合金易拉宝展板与展示台，统一延展参考图核心视觉与「${b}」标识，专业展馆顶光，真实空间透视。`},
    {id: "desk-flatlay", cat: "线下广告", title: "VIP 工牌 & 办公文创平铺", preset: "frame", desc: "Behance 级俯拍：工牌、笔记本、名片、封套全套",
      prompt: (b, s) => `高端品牌 VI 视觉落地全套办公文创俯拍静物（Flat Lay），${s}风格。精致排列在暗色石材桌面上：带挂绳 VIP 品牌工牌、精装硬壳笔记本、双面商务名片、定制签字笔与封套，统一延展参考图视觉并印有「${b}」。Behance 顶级展示级摄影。`},

    // 电商公域
    {id: "xhs-cover", cat: "电商公域", title: "小红书爆款种草封面大图", preset: "phone", desc: "高点击率氛围感竖版种草封面，自然留白构图",
      prompt: (b, s) => `小红书高赞爆款生活方式种草封面摄影，${s}风格。以参考图为核心主角，营造极强氛围感的高级实景画面，顶部预留干净高级的视觉留白区，角落精致点缀品牌印记「${b}」。电影级自然光色，一眼心动的公域封面大片。`},
    {id: "sticker-pack", cat: "电商公域", title: "IP 微信表情包九宫格预览", preset: "frame", desc: "3×3 九宫格 Q 版萌趣表情包合集，高情绪张力",
      prompt: (b, s) => `以参考图角色为绝对一致原型，绘制一套 3x3 整齐排列的 9 宫格微信表情包合集，纯白干净背景，${s}美学。9 个格子分别展现：开心大笑、点赞比心、努力搬砖、发财暴富、委屈流泪、震惊呆住、摸鱼喝茶、加油冲鸭、晚安睡觉，线条清晰萌趣，可直接裁切做表情包。`},
    {id: "turnaround", cat: "电商公域", title: "IP 角色标准三视图设定集", preset: "laptop", desc: "正/侧/背标准三视图，锁定角色一致性不崩脸",
      prompt: (b, s) => `专业游戏与盲盒工业级角色设计三视图设定集（Character Turnaround Sheet），${s}风格。干净中性浅灰摄影背景上横向并排展示参考图角色的：正面全身视图、正侧面全身视图、背面全身视图，比例、服饰、发型与配色 100% 严格一致，角落标注「${b} CONCEPT」。`}
  ];

  /* -------------------- 玩法 2：3D 可动关节人偶数据 -------------------- */
  const BONES = [
    ["hips", "spine"], ["spine", "chest"], ["chest", "neck"], ["neck", "head"],
    ["chest", "lShoulder"], ["lShoulder", "lElbow"], ["lElbow", "lHand"],
    ["chest", "rShoulder"], ["rShoulder", "rElbow"], ["rElbow", "rHand"],
    ["hips", "lHip"], ["lHip", "lKnee"], ["lKnee", "lFoot"],
    ["hips", "rHip"], ["rHip", "rKnee"], ["rKnee", "rFoot"]
  ];

  const POSE_PRESETS = {
    stand: {
      name: "超模叉腰",
      joints: {
        head: [0, 1.62, 0.02], neck: [0, 1.38, 0], chest: [0, 1.15, 0], spine: [0, 0.85, 0], hips: [0, 0.56, 0],
        lShoulder: [-0.30, 1.24, 0], lElbow: [-0.52, 0.94, 0.06], lHand: [-0.26, 0.62, 0.08],
        rShoulder: [0.30, 1.24, 0], rElbow: [0.46, 0.88, -0.04], rHand: [0.48, 0.48, 0.05],
        lHip: [-0.16, 0.52, 0], lKnee: [-0.22, 0.04, 0.08], lFoot: [-0.24, -0.48, 0.04],
        rHip: [0.16, 0.52, 0], rKnee: [0.18, 0.02, -0.02], rFoot: [0.16, -0.48, -0.04]
      }
    },
    jump: {
      name: "跃动抓拍",
      joints: {
        head: [0.06, 1.70, 0.05], neck: [0.04, 1.46, 0.02], chest: [0.02, 1.22, 0], spine: [0, 0.92, -0.02], hips: [-0.02, 0.66, -0.02],
        lShoulder: [-0.28, 1.30, 0], lElbow: [-0.58, 1.54, 0.10], lHand: [-0.74, 1.84, 0.16],
        rShoulder: [0.30, 1.28, 0], rElbow: [0.58, 1.12, -0.10], rHand: [0.78, 1.36, -0.08],
        lHip: [-0.18, 0.62, 0], lKnee: [-0.38, 0.26, 0.34], lFoot: [-0.20, -0.16, 0.14],
        rHip: [0.16, 0.62, 0], rKnee: [0.36, 0.20, -0.18], rFoot: [0.54, -0.22, -0.34]
      }
    },
    cool: {
      name: "酷飒街拍",
      joints: {
        head: [-0.05, 1.60, 0.06], neck: [-0.02, 1.36, 0.02], chest: [0, 1.14, 0], spine: [0.02, 0.84, 0], hips: [0.04, 0.56, 0],
        lShoulder: [-0.28, 1.22, 0.04], lElbow: [-0.42, 0.88, -0.06], lHand: [-0.20, 0.56, 0.06],
        rShoulder: [0.28, 1.22, -0.04], rElbow: [0.44, 0.90, 0.08], rHand: [0.22, 0.58, 0.12],
        lHip: [-0.14, 0.52, 0], lKnee: [-0.22, 0.04, 0.14], lFoot: [-0.26, -0.46, 0.18],
        rHip: [0.18, 0.52, 0], rKnee: [0.24, 0.02, -0.06], rFoot: [0.28, -0.48, -0.10]
      }
    },
    sit: {
      name: "时尚坐姿",
      joints: {
        head: [0.04, 1.42, 0.10], neck: [0.02, 1.18, 0.06], chest: [0, 0.96, 0.02], spine: [0, 0.68, -0.04], hips: [0, 0.40, -0.08],
        lShoulder: [-0.28, 1.04, 0.02], lElbow: [-0.46, 0.72, 0.18], lHand: [-0.20, 0.50, 0.36],
        rShoulder: [0.28, 1.04, 0.02], rElbow: [0.48, 0.74, 0.12], rHand: [0.34, 0.42, 0.24],
        lHip: [-0.16, 0.38, -0.04], lKnee: [-0.22, 0.34, 0.44], lFoot: [-0.18, -0.20, 0.46],
        rHip: [0.16, 0.38, -0.04], rKnee: [0.24, 0.30, 0.42], rFoot: [0.30, -0.22, 0.34]
      }
    },
    sword: {
      name: "国风拔剑",
      joints: {
        head: [-0.08, 1.56, 0.08], neck: [-0.04, 1.32, 0.04], chest: [0, 1.10, 0], spine: [0.02, 0.82, -0.04], hips: [0.02, 0.54, -0.04],
        lShoulder: [-0.30, 1.18, 0.06], lElbow: [-0.62, 1.24, 0.22], lHand: [-0.88, 1.34, 0.36],
        rShoulder: [0.30, 1.18, -0.06], rElbow: [0.54, 1.38, -0.18], rHand: [0.42, 1.66, -0.08],
        lHip: [-0.20, 0.50, 0], lKnee: [-0.42, 0.08, 0.20], lFoot: [-0.56, -0.44, 0.24],
        rHip: [0.20, 0.50, 0], rKnee: [0.38, 0.04, -0.16], rFoot: [0.52, -0.46, -0.24]
      }
    },
    cyber: {
      name: "赛博持械",
      joints: {
        head: [0.04, 1.54, 0.10], neck: [0.02, 1.30, 0.06], chest: [0, 1.08, 0.02], spine: [0, 0.80, -0.02], hips: [0, 0.54, -0.02],
        lShoulder: [-0.28, 1.16, 0.04], lElbow: [-0.32, 1.02, 0.38], lHand: [-0.06, 1.12, 0.66],
        rShoulder: [0.28, 1.16, 0.04], rElbow: [0.34, 1.02, 0.36], rHand: [0.06, 1.12, 0.66],
        lHip: [-0.18, 0.50, 0], lKnee: [-0.30, 0.04, 0.16], lFoot: [-0.34, -0.46, 0.14],
        rHip: [0.18, 0.50, 0], rKnee: [0.28, 0.04, -0.12], rFoot: [0.34, -0.46, -0.18]
      }
    },
    open: {
      name: "张臂拥抱",
      joints: {
        head: [0, 1.64, 0], neck: [0, 1.40, 0], chest: [0, 1.16, 0.02], spine: [0, 0.86, 0], hips: [0, 0.56, 0],
        lShoulder: [-0.30, 1.24, 0], lElbow: [-0.64, 1.34, 0.06], lHand: [-0.94, 1.48, 0.12],
        rShoulder: [0.30, 1.24, 0], rElbow: [0.64, 1.34, 0.06], rHand: [0.94, 1.48, 0.12],
        lHip: [-0.16, 0.52, 0], lKnee: [-0.20, 0.04, 0.04], lFoot: [-0.22, -0.48, 0.04],
        rHip: [0.16, 0.52, 0], rKnee: [0.20, 0.04, 0.04], rFoot: [0.22, -0.48, 0.04]
      }
    },
    think: {
      name: "托腮思考",
      joints: {
        head: [0.06, 1.58, 0.04], neck: [0.02, 1.34, 0.02], chest: [0, 1.12, 0], spine: [0, 0.84, 0], hips: [0, 0.56, 0],
        lShoulder: [-0.28, 1.20, 0], lElbow: [-0.38, 0.88, 0.24], lHand: [0.04, 0.92, 0.26],
        rShoulder: [0.28, 1.20, 0], rElbow: [0.34, 0.98, 0.30], rHand: [0.10, 1.44, 0.18],
        lHip: [-0.16, 0.52, 0], lKnee: [-0.18, 0.04, 0.04], lFoot: [-0.18, -0.48, 0.04],
        rHip: [0.16, 0.52, 0], rKnee: [0.22, 0.04, 0.08], rFoot: [0.24, -0.48, 0.06]
      }
    }
  };

  const POSE_SCENES = [
    {id: "studio", name: "高奢时尚影棚", text: "高级极简暗曜石时尚摄影棚，电影级轮廓光与柔和地面反光"},
    {id: "cyber", name: "赛博雨夜街头", text: "赛博朋克霓虹雨夜都市街头，青紫霓虹散景与湿润反光路面"},
    {id: "cafe", name: "巴黎午后街角", text: "巴黎午后阳光洒落的复古露天咖啡馆街头，法式电影胶片氛围"},
    {id: "bamboo", name: "东方水墨竹林", text: "晨雾缭绕的东方意境竹林与金色丁达尔光束，国风电影质感"}
  ];

  const DEFAULT_STICKER_CELLS = [
    {caption: "收到收到", action: "敬礼比OK，元气满满微笑"},
    {caption: "努力搬砖", action: "敲键盘冒火星，眼神坚定"},
    {caption: "灵魂出窍", action: "瘫在椅子上，半透明灵魂飘出"},
    {caption: "发财暴富", action: "抱着元宝金币堆两眼放光"},
    {caption: "摸鱼喝茶", action: "悠闲捧着奶茶眨眼偷笑"},
    {caption: "委屈巴巴", action: "抱膝蹲地眼泪汪汪"},
    {caption: "震惊呆住", action: "下巴掉地满头问号"},
    {caption: "加油冲鸭", action: "举拳跳跃斗志昂扬"},
    {caption: "下班狂奔", action: "背起书包光速飞奔笑开花"}
  ];

  const DEFAULT_STORY_FRAMES_9 = [
    {shot: "远景建立", desc: "夜色微雨的未来都市街角，主角站在散发金色微光的神秘书店门前"},
    {shot: "中景推入", desc: "主角轻轻推开厚重雕花木门，门缝中涌出温暖流动的金色书页星尘"},
    {shot: "仰拍全景", desc: "书店内部高耸入云的悬浮书架与旋转阶梯，光束从穹顶洒下"},
    {shot: "近景特写", desc: "主角伸手触碰展台上一本悬浮半空、封面闪烁符文的古老典籍"},
    {shot: "面部特写", desc: "金光映照在主角惊叹闪亮的眼眸中，发丝随魔力微风轻扬"},
    {shot: "环绕中景", desc: "古书骤然展开，无数发光文字与星河粒子环绕主角螺旋升腾"},
    {shot: "俯拍广角", desc: "书店地板化作透明星图，通往云端之城的传送光桥在脚下展开"},
    {shot: "动态跟拍", desc: "主角跃步奔向星光大道，衣角飞扬，身后是璀璨流光尾迹"},
    {shot: "史诗大远景", desc: "主角立于云端观景台远眺宏伟的星海浮空都市，晨曦破晓震撼收尾"}
  ];

  const STAGE_STYLES = [
    {id: "luxury", name: "黑金高奢棚拍", text: "顶级奢侈品商业静物摄影，黑曜石与拉丝香槟金材质，电影级精准高光与柔和倒影"},
    {id: "minimal", name: "极简建筑奶油风", text: "极简主义现代建筑美学静物棚拍，温润米白洞石与柔光几何投影，高级杂志广告大片"},
    {id: "cyber", name: "未来科技赛博", text: "未来主义科技新品发布会视觉，半透明磨砂玻璃、霓虹冷光与镜面金属质感"},
    {id: "nature", name: "自然森系晨光", text: "高端自然有机美学摄影，天然苔藓石块、水珠与温暖清晨斜射日光，通透高级"},
    {id: "glacier", name: "琉璃极光冰川", text: "高奢冰川琉璃美学，通透冰晶折射、极光青蓝散射与冷冽钻石高光大片"},
    {id: "lava", name: "熔岩赤金暗夜", text: "史诗暗夜奢华风格，哑光黑曜火山岩搭配炽热熔岩赤金轮廓光，极具视觉冲击力"},
    {id: "paris", name: "巴黎午后胶片", text: "法式复古电影胶片摄影，温暖午后斜阳百叶窗影、细腻胶片颗粒与温柔高光"},
    {id: "zen", name: "东方水墨禅意", text: "当代新中式东方美学展陈，温润青石、竹影斜光与留白意境，博物馆级静物大片"},
    {id: "chrome", name: "全息液态金属", text: "Y2K 前卫液态铬银与彩虹镭射全息材质，镜面反射流光，潮流高定视觉大片"},
    {id: "wood", name: "日系原木治愈", text: "日系无印治愈生活美学，温润浅橡木肌理、亚麻布艺与白纱窗透进的通透空气感日光"},
    {id: "morandi", name: "莫兰迪艺术雕塑", text: "低饱和莫兰迪高级灰粉与陶土雕塑质感，柔和美术馆天窗漫射光，优雅艺术大片"},
    {id: "cosmos", name: "太空失重星海", text: "深邃宇宙星云微光与零重力悬浮光环，电影科幻感体积光束，宏大史诗质感"}
  ];

  const STAGE_PROP_CATS = ["全部", "设计展览", "生活家居", "咖啡餐饮", "建筑结构", "自然绿植", "光影氛围"];

  const STAGE_PROP_LIBRARY = [
    // 设计展览 (8)
    {type: "cylinder", cat: "设计展览", icon: "柱", label: "圆柱展台", color: "#4e6268", tags: "展台 圆柱 底座 托台 展览"},
    {type: "boxpedestal", cat: "设计展览", icon: "台", label: "大理石方台", color: "#cfd6d3", tags: "方台 大理石 立方 底座 展览"},
    {type: "showcase", cat: "设计展览", icon: "柜", label: "透明玻璃展柜", color: "#8be0f0", tags: "展柜 玻璃 博物馆 橱窗 展览"},
    {type: "galleryframe", cat: "设计展览", icon: "画", label: "美术馆画框", color: "#d4b782", tags: "画框 挂画 展板 美术馆 展览"},
    {type: "lightbox", cat: "设计展览", icon: "牌", label: "展会灯箱牌", color: "#76e8c8", tags: "灯箱 导视牌 广告牌 易拉宝 展览"},
    {type: "stanchion", cat: "设计展览", icon: "栏", label: "丝带隔离柱", color: "#e6c37a", tags: "隔离柱 围栏 红毯 展厅 展览"},
    {type: "sphere", cat: "设计展览", icon: "球", label: "镜面金属球", color: "#6ce8c6", tags: "球 金属球 镜面 装饰 展览"},
    {type: "pyramid", cat: "设计展览", icon: "锥", label: "水晶棱锥", color: "#b698ff", tags: "水晶 棱锥 三角 透明 展览"},

    // 生活家居 (8)
    {type: "sofa", cat: "生活家居", icon: "沙", label: "设计师沙发", color: "#c99b7c", tags: "沙发 客厅 家具 椅子 生活"},
    {type: "table", cat: "生活家居", icon: "桌", label: "极简圆茶几", color: "#d6c8b6", tags: "茶几 桌子 圆桌 家具 生活"},
    {type: "chair", cat: "生活家居", icon: "椅", label: "高脚休闲椅", color: "#8fa89e", tags: "椅子 凳子 吧台椅 家具 生活"},
    {type: "bookshelf", cat: "生活家居", icon: "架", label: "原木书架柜", color: "#a67c58", tags: "书架 置物架 柜子 家具 生活"},
    {type: "mirror", cat: "生活家居", icon: "镜", label: "落地全身镜", color: "#a8d8e6", tags: "镜子 全身镜 穿衣镜 网红 生活"},
    {type: "rug", cat: "生活家居", icon: "毯", label: "编织几何地毯", color: "#b89f88", tags: "地毯 绒毯 客厅 地面 生活"},
    {type: "pillow", cat: "生活家居", icon: "枕", label: "绒面抱枕堆", color: "#d8a69e", tags: "抱枕 靠垫 软装 沙发 生活"},
    {type: "vinyl", cat: "生活家居", icon: "碟", label: "复古黑胶唱机", color: "#444c54", tags: "唱片机 音响 复古 音乐 生活"},

    // 咖啡餐饮 (6)
    {type: "coffee", cat: "咖啡餐饮", icon: "咖", label: "精品咖啡杯", color: "#d4b08c", tags: "咖啡 杯子 下午茶 饮品 餐饮"},
    {type: "wine", cat: "咖啡餐饮", icon: "酒", label: "红酒高脚杯", color: "#c85268", tags: "红酒 高脚杯 香槟 晚宴 餐饮"},
    {type: "cakestand", cat: "咖啡餐饮", icon: "甜", label: "法式甜品台", color: "#f0d4c4", tags: "蛋糕 甜品台 下午茶 托盘 餐饮"},
    {type: "plate", cat: "咖啡餐饮", icon: "盘", label: "复古陶瓷餐盘", color: "#e6e2da", tags: "餐盘 盘子 餐具 桌面 餐饮"},
    {type: "tray", cat: "咖啡餐饮", icon: "托", label: "胡桃木托盘", color: "#8c6244", tags: "托盘 木盘 桌面 陈列 餐饮"},
    {type: "bottle", cat: "咖啡餐饮", icon: "瓶", label: "磨砂玻璃水瓶", color: "#88d4c8", tags: "水瓶 瓶子 香水瓶 玻璃 餐饮"},

    // 建筑结构 (6)
    {type: "arch", cat: "建筑结构", icon: "拱", label: "艺术拱门", color: "#c9b38c", tags: "拱门 建筑 洞石 门"},
    {type: "pillar", cat: "建筑结构", icon: "柱", label: "罗马立柱", color: "#d4cec3", tags: "柱子 罗马柱 古典 建筑"},
    {type: "stairs", cat: "建筑结构", icon: "梯", label: "阶梯步道", color: "#a8b4b8", tags: "楼梯 台阶 阶梯 建筑"},
    {type: "window", cat: "建筑结构", icon: "窗", label: "百叶光窗", color: "#f1cc7e", tags: "窗户 百叶窗 光影 建筑"},
    {type: "wall", cat: "建筑结构", icon: "墙", label: "背景立墙", color: "#3b4c52", tags: "墙 背景板 屏风 建筑"},
    {type: "framegate", cat: "建筑结构", icon: "门", label: "极简门框", color: "#9eb8b0", tags: "门框 方框 极简 建筑"},

    // 自然绿植 (4)
    {type: "plant", cat: "自然绿植", icon: "叶", label: "热带龟背竹", color: "#58b878", tags: "绿植 植物 树叶 龟背竹 盆栽"},
    {type: "rock", cat: "自然绿植", icon: "石", label: "枯山水奇石", color: "#6d7578", tags: "石头 岩石 苔藓 自然"},
    {type: "water", cat: "自然绿植", icon: "水", label: "水波镜面池", color: "#4ec6e0", tags: "水 水面 倒影 池塘"},
    {type: "vase", cat: "自然绿植", icon: "花", label: "艺术干花瓶", color: "#d8a882", tags: "花瓶 干花 陶瓷 装饰"},

    // 光影氛围 (4)
    {type: "lamp", cat: "光影氛围", icon: "灯", label: "复古落地灯", color: "#ffd27d", tags: "灯 台灯 落地灯 暖光"},
    {type: "neon", cat: "光影氛围", icon: "霓", label: "霓虹灯管牌", color: "#ff5ec4", tags: "霓虹 赛博 发光 灯牌"},
    {type: "cloud", cat: "光影氛围", icon: "云", label: "悬浮云朵台", color: "#e8f2f6", tags: "云 云朵 梦幻 悬浮"},
    {type: "spotlight", cat: "光影氛围", icon: "光", label: "聚光射灯柱", color: "#d8f2a2", tags: "射灯 聚光灯 光束 舞台"}
  ];

  function cloneJoints(src) {
    return Object.fromEntries(Object.entries(src).map(([k, v]) => [k, [...v]]));
  }

  const state = {
    activeLab: "ip-kit",
    labCategory: "all",
    headerCollapsed: true,
    sourceUrl: BUILTIN_SAMPLES[0].url,
    sourceName: BUILTIN_SAMPLES[0].name,
    sourceAssetId: "",
    localObjectUrl: "",
    img: null,
    models: [],
    selectedModelId: "",

    // 1. 全套 IP 销售物料
    ipBrand: "风沙工作室",
    ipStyle: "luxury",
    ipCategory: "全部",
    ipExtraPrompt: "",
    ipSelected: ["blindbox", "cafe-tote", "hoodie", "giftbox", "billboard", "desk-flatlay"],
    ipResults: {}, // sceneId -> {status, startAt, url, error, elapsed}
    ipBusy: false,
    ipStatus: "",

    // 2. 3D 可动关节人偶导演台
    poseJoints: cloneJoints(POSE_PRESETS.stand.joints),
    posePreset: "stand",
    poseCamYaw: 18,
    poseCamPitch: 8,
    poseCamZoom: 1.0,
    poseScene: "studio",
    poseCustomBg: "",
    poseExtraPrompt: "",
    poseBusy: false,
    poseStartAt: 0,
    poseResultUrl: "",
    poseStatus: "",

    // 3. 角色一致性工坊（内置表情包 Skill 多轮策划 + 9 格可编辑电影分镜）
    charMode: "sticker", // sticker | turnaround | storyboard
    charStickerChat: [
      {role: "ai", text: "你好！我是内置「微信表情包设计 Skill」的专属策划师。告诉我你想做什么主题、给谁用、喜欢什么风格或口头禅，我来帮你规划 9 格高传播力表情方案！"}
    ],
    charStickerInput: "",
    charStickerSuggestions: ["打工人日常吐槽", "甜酷高情商社交", "暴富好运锦鲤", "程序员修 Bug 日常"],
    charStickerStyleNote: "Q版潮玩萌趣，纯白干净背景，线条清晰生动",
    charStickerCells: DEFAULT_STICKER_CELLS.map(c => ({...c})),
    charStickerPlanning: false,

    charStoryCount: 9,
    charStoryPrompt: "主角推开神秘的未来书店大门，发现一本发光的悬浮古书，随后被金色粒子带入星海都市。",
    charStoryFrames: DEFAULT_STORY_FRAMES_9.map(f => ({...f})),
    charStoryPlanning: false,

    charBusy: false,
    charStartAt: 0,
    charResultUrl: "",
    charSlices: [],
    charStatus: "",

    // 4. 3D 商业空间搭景台
    stageObjects: [
      {id: "pedestal", type: "cylinder", label: "主展台柱", x: 0, y: -0.65, z: 0, s: 1.0, rot: 0, color: "#2d3b40"},
      {id: "subject", type: "subject", label: "主视觉作品", x: 0, y: 0.25, z: 0, s: 1.0, rot: 0, color: "#d8f2a2"},
      {id: "arch", type: "arch", label: "艺术拱门", x: -0.95, y: 0.10, z: -0.65, s: 1.1, rot: 0, color: "#c9b38c"},
      {id: "sphere", type: "sphere", label: "镜面金属球", x: 0.92, y: -0.35, z: 0.25, s: 0.85, rot: 0, color: "#6ce8c6"}
    ],
    stageSelectedId: "subject",
    stageYaw: -22,
    stagePitch: 14,
    stageView: "persp", // persp | front | top | side
    stageGizmoMode: "move", // move | rotate | scale
    stageShowRulers: true,
    stageSnapGrid: false,
    stageFullscreen: false,
    stageHoverPart: "", // x | y | z | rot | scale | center
    stageActivePart: "",
    stageStyle: "luxury",
    stagePropCat: "全部",
    stagePropSearch: "",
    stageCustomPrompt: "",
    stageBusy: false,
    stageStartAt: 0,
    stageResultUrl: "",
    stageDraftUrl: "",
    stageStatus: ""
  };

  let assetsProvider = () => [];
  let mountedRoot = null;
  let globalTickTimer = 0;
  let stageKeyBound = false;

  /* -------------------- 本地持久化：防抖写入，零卡顿保留作品与布局 -------------------- */
  let persistTimer = 0;
  const draftSections = ["navigation", "source", "ip", "char", "pose", "stage",
    "era-morph", "city-diorama", "qr-illusion", "explode-view", "magic-stage", "visual-infographic"];
  const loadedSections = new Map();
  let localSections;
  const conflictingSections = new Set();
  function snapshotSections() {
    const savedIp = {};
    for (const [k, v] of Object.entries(state.ipResults || {})) {
      if (v && v.url) savedIp[k] = {status: "succeeded", url: v.url};
    }
    const sections = Object.create(null);
    for (const [id, mod] of EXTERNAL_MODULES.entries()) {
      if (typeof mod.getPersistData === "function") {
        sections[id] = JSON.stringify(mod.getPersistData());
      }
    }
    const snapshot = {
      activeLab: state.activeLab,
      labCategory: state.labCategory,
      headerCollapsed: state.headerCollapsed,
      sourceUrl: state.sourceUrl && !state.sourceUrl.startsWith("blob:") ? state.sourceUrl : "",
      sourceName: state.sourceName,
      sourceAssetId: state.sourceAssetId,
      ipBrand: state.ipBrand,
      ipStyle: state.ipStyle,
      ipSelected: state.ipSelected,
      ipExtraPrompt: state.ipExtraPrompt,
      ipResults: savedIp,
      poseJoints: state.poseJoints,
      posePreset: state.posePreset,
      poseScene: state.poseScene,
      poseCustomBg: state.poseCustomBg,
      poseCamYaw: state.poseCamYaw,
      poseCamPitch: state.poseCamPitch,
      poseCamZoom: state.poseCamZoom,
      poseExtraPrompt: state.poseExtraPrompt,
      poseResultUrl: state.poseResultUrl || "",
      charMode: state.charMode,
      charResultUrl: state.charResultUrl || "",
      charStickerStyleNote: state.charStickerStyleNote,
      charStickerChat: (state.charStickerPlanning ? state.charStickerChat.slice(0, -1) : state.charStickerChat).slice(-50),
      charStickerInput: state.charStickerInput || (state.charStickerPlanning ? state.charStickerChat.at(-1)?.text : ""),
      charStickerCells: state.charStickerCells,
      charStoryCount: state.charStoryCount,
      charStoryPrompt: state.charStoryPrompt,
      charStoryFrames: state.charStoryFrames,
      stageObjects: state.stageObjects,
      stageCustomPrompt: state.stageCustomPrompt,
      stageResultUrl: state.stageResultUrl || ""
    };
    const groups = {};
    for (const [field, value] of Object.entries(snapshot)) {
      const section = field.match(/^(source|ip|char|pose|stage)/)?.[0] || "navigation";
      (groups[section] ||= {})[field] = value;
    }
    for (const [id, value] of Object.entries(groups)) sections[id] = JSON.stringify(value);
    return sections;
  }

  function flushPersistLabsState() {
    clearTimeout(persistTimer);
    persistTimer = 0;
    if (!localSections) return;
    try {
      const storage = ownerId ? localStorage : sessionStorage;
      for (const [id, value] of Object.entries(snapshotSections())) {
        if (localSections[id] === value) continue;
        const key = STORAGE_KEY + ":" + id;
        const latest = storage.getItem(key);
        if (conflictingSections.has(id) || (ownerId && latest !== loadedSections.get(id) && latest !== value)) {
          sessionStorage.setItem(key + ":tab", value);
          conflictingSections.add(id);
          const notice = mountedRoot?.querySelector("[data-labs-conflict]");
          if (notice) notice.hidden = false;
        } else {
          storage.setItem(key, value);
          loadedSections.set(id, value);
        }
        localSections[id] = value;
      }
    } catch { showQuickToast("浏览器未能保存创意草稿，请先下载需要保留的作品。"); }
  }

  function persistLabsState(immediate = false) {
    if (immediate) {
      flushPersistLabsState();
      return;
    }
    if (persistTimer) clearTimeout(persistTimer);
    persistTimer = setTimeout(flushPersistLabsState, 180);
  }
  if (typeof window !== "undefined") {
    window.addEventListener("beforeunload", () => {
      if (persistTimer) flushPersistLabsState();
    });
  }

  function hydrateLabsState() {
    try {
      const storage = ownerId ? localStorage : sessionStorage;
      const data = {ext: {}};
      for (const id of draftSections) {
        const key = STORAGE_KEY + ":" + id;
        const raw = storage.getItem(key);
        loadedSections.set(id, raw);
        const tabCopy = ownerId ? sessionStorage.getItem(key + ":tab") : null;
        if (tabCopy) conflictingSections.add(id);
        if (!raw && !tabCopy) continue;
        let values;
        try { values = JSON.parse(tabCopy || raw); } catch { continue; }
        if (id.includes("-")) data.ext[id] = values;
        else Object.assign(data, values);
      }
      if (data.activeLab) state.activeLab = data.activeLab;
      if (data.labCategory) state.labCategory = data.labCategory;
      if (typeof data.headerCollapsed === "boolean") state.headerCollapsed = data.headerCollapsed;
      if (data.ext && typeof data.ext === "object") cachedExtPersist = data.ext;
      if (data.sourceUrl) { state.sourceUrl = data.sourceUrl; state.sourceName = data.sourceName || "已保存源图"; }
      if (data.sourceAssetId) state.sourceAssetId = data.sourceAssetId;
      if (typeof data.ipBrand === "string") state.ipBrand = data.ipBrand;
      for (const field of ["ipExtraPrompt", "poseExtraPrompt", "poseCustomBg", "stageCustomPrompt", "charStickerInput", "charStoryPrompt"]) {
        if (typeof data[field] === "string") state[field] = data[field];
      }
      if (Object.hasOwn(POSE_PRESETS, data.posePreset)) state.posePreset = data.posePreset;
      if (POSE_SCENES.some(scene => scene.id === data.poseScene)) state.poseScene = data.poseScene;
      for (const field of ["poseCamYaw", "poseCamPitch", "poseCamZoom"]) {
        if (Number.isFinite(data[field])) state[field] = data[field];
      }
      if (Array.isArray(data.ipSelected)) state.ipSelected = IP_SCENES.filter(sc => data.ipSelected.includes(sc.id)).map(sc => sc.id);
      if (Array.isArray(data.charStickerChat)) state.charStickerChat = data.charStickerChat.filter(turn =>
        turn && ["ai", "user"].includes(turn.role) && typeof turn.text === "string").slice(-50);
      if (data.poseJoints && Object.keys(state.poseJoints).every(key => Array.isArray(data.poseJoints[key])
          && data.poseJoints[key].length === 3 && data.poseJoints[key].every(Number.isFinite))) state.poseJoints = data.poseJoints;
      if (data.ipStyle) state.ipStyle = data.ipStyle;
      if (data.ipResults && typeof data.ipResults === "object") state.ipResults = data.ipResults;
      if (data.poseResultUrl) state.poseResultUrl = data.poseResultUrl;
      if (data.charMode) state.charMode = data.charMode;
      if (data.charResultUrl) state.charResultUrl = data.charResultUrl;
      if (data.charStickerStyleNote) state.charStickerStyleNote = data.charStickerStyleNote;
      if (Array.isArray(data.charStickerCells) && data.charStickerCells.length === 9) state.charStickerCells = data.charStickerCells;
      if (data.charStoryCount === 4 || data.charStoryCount === 9) state.charStoryCount = data.charStoryCount;
      if (Array.isArray(data.charStoryFrames) && data.charStoryFrames.length === 9) state.charStoryFrames = data.charStoryFrames;
      if (Array.isArray(data.stageObjects) && data.stageObjects.length) {
        state.stageObjects = data.stageObjects.map(o => ({...o, rot: Number(o.rot || 0)}));
      }
      if (data.stageResultUrl) state.stageResultUrl = data.stageResultUrl;
    } catch {}
  }

  function clearGeneratedOutputs(scope = "all") {
    if (scope === "all" || scope === "ip-kit") { state.ipResults = {}; state.ipStatus = ""; }
    if (scope === "all" || scope === "pose-director") { state.poseResultUrl = ""; state.poseStatus = ""; }
    if (scope === "all" || scope === "character-studio") { state.charResultUrl = ""; state.charSlices = []; state.charStatus = ""; }
    if (scope === "all" || scope === "stage-3d") { state.stageResultUrl = ""; state.stageStatus = ""; }
    for (const [id, mod] of EXTERNAL_MODULES.entries()) {
      if ((scope === "all" || scope === id) && typeof mod.clearOutputs === "function") {
        try { mod.clearOutputs(); } catch {}
      }
    }
    persistLabsState();
    renderStage();
  }

  hydrateLabsState();

  /* -------------------- 通用工具 -------------------- */
  function escapeHtml(v) {
    return String(v ?? "").replace(/[&<>"']/g, ch => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[ch]);
  }

  function formatPoints(units) {
    return points(units);
  }

  function sanitizeName(name, fallback = "creative-lab") {
    return String(name || "")
      .replace(/\.[^.\/\\]+$/, "")
      .replace(/[\\/:*?"<>|]+/g, "-")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40) || fallback;
  }

  function openLightbox(url, name = "生成作品") {
    if (!url) return;
    if (window.workspaceMedia?.open) {
      window.workspaceMedia.open({url, name});
    } else {
      window.open(url, "_blank", "noopener");
    }
  }

  function loadImg(url) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      if (!url.startsWith("blob:") && !url.startsWith("data:")) img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("图片加载失败"));
      img.src = url;
    });
  }

  function downloadDataUrl(dataUrl, filename) {
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  /* -------------------- 纯前端标准 ZIP 打包引擎（零依赖，CRC32 + STORE） -------------------- */
  const CRC32_TABLE = (() => {
    const tbl = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let j = 0; j < 8; j++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      tbl[i] = c >>> 0;
    }
    return tbl;
  })();

  function crc32(bytes) {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) c = CRC32_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }

  function buildZipBlob(files) {
    const encoder = new TextEncoder();
    const localParts = [];
    const centralParts = [];
    let offset = 0;
    const now = new Date();
    const dosTime = ((now.getHours() & 0x1f) << 11) | ((now.getMinutes() & 0x3f) << 5) | ((now.getSeconds() >> 1) & 0x1f);
    const dosDate = (((Math.max(1980, now.getFullYear()) - 1980) & 0x7f) << 9) | (((now.getMonth() + 1) & 0x0f) << 5) | (now.getDate() & 0x1f);

    const usedNames = new Set();
    for (const file of files) {
      const parts = String(file.name).split(/[\\/]/).map(part => part.replace(/[<>:"|?*\u0000-\u001f]/g, "-")
        .replace(/^[. ]+|[. ]+$/g, "").replace(/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?=\.|$)/i, "_$1")).filter(Boolean);
      const original = parts.join("/") || "image.png";
      let name = original;
      for (let suffix = 2; usedNames.has(name.toLowerCase()); suffix++) {
        name = original.replace(/(\.[^./]+)?$/, (_, ext) => ` (${suffix})${ext || ""}`);
      }
      usedNames.add(name.toLowerCase());
      const nameBytes = encoder.encode(name);
      const data = file.bytes;
      const sum = crc32(data);

      const lh = new Uint8Array(30 + nameBytes.length);
      const lv = new DataView(lh.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true); // UTF-8 filename flag
      lv.setUint16(8, 0, true);      // STORE
      lv.setUint16(10, dosTime, true);
      lv.setUint16(12, dosDate, true);
      lv.setUint32(14, sum, true);
      lv.setUint32(18, data.length, true);
      lv.setUint32(22, data.length, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      lh.set(nameBytes, 30);
      localParts.push(lh, data);

      const ch = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(ch.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, dosTime, true);
      cv.setUint16(14, dosDate, true);
      cv.setUint32(16, sum, true);
      cv.setUint32(20, data.length, true);
      cv.setUint32(24, data.length, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      ch.set(nameBytes, 46);
      centralParts.push(ch);

      offset += lh.length + data.length;
    }

    const centralSize = centralParts.reduce((acc, p) => acc + p.length, 0);
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, files.length, true);
    ev.setUint16(10, files.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    return new Blob([...localParts, ...centralParts, eocd], {type: "application/zip"});
  }

  async function downloadUrlsAsZip(entries, zipFilename, onProgress) {
    const packed = [];
    for (let i = 0; i < entries.length; i++) {
      const item = entries[i];
      onProgress?.(`正在打包第 ${i + 1} / ${entries.length} 张图片…`);
      try {
        const resp = await fetch(item.url);
        if (!resp.ok) throw new Error();
        const buf = await resp.arrayBuffer();
        const ct = resp.headers.get("content-type") || "";
        const ext = ct.includes("jpeg") ? "jpg" : ct.includes("webp") ? "webp" : "png";
        const fname = item.name.endsWith(".png") || item.name.endsWith(".jpg") || item.name.endsWith(".webp")
          ? item.name
          : `${item.name}.${ext}`;
        packed.push({name: fname, bytes: new Uint8Array(buf)});
      } catch { throw new Error(`无法读取第 ${i + 1} 张「${item.name}」，请检查图片后重新打包。`); }
    }
    if (!packed.length) throw new Error("没有可打包的有效图片。");
    const zipBlob = buildZipBlob(packed);
    const dlUrl = URL.createObjectURL(zipBlob);
    const a = document.createElement("a");
    a.href = dlUrl;
    a.download = zipFilename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(dlUrl), 3000);
    return packed.length;
  }

  function collectAllPageGeneratedImages() {
    const list = [];
    IP_SCENES.forEach((sc, idx) => {
      const url = state.ipResults[sc.id]?.url;
      if (url) list.push({url, name: `IP物料/${String(idx + 1).padStart(2, "0")}-${sanitizeName(state.ipBrand)}-${sc.title}`});
    });
    if (state.poseResultUrl) list.push({url: state.poseResultUrl, name: "3D人偶控姿大片"});
    if (state.charResultUrl) list.push({url: state.charResultUrl, name: "角色工坊-整图"});
    state.charSlices.forEach((src, i) => {
      list.push({url: src, name: `角色工坊切图/${String(i + 1).padStart(2, "0")}-${state.charMode === "sticker" ? "表情" : "分镜"}`});
    });
    if (state.stageResultUrl) list.push({url: state.stageResultUrl, name: "3D空间搭景商业大片"});
    for (const mod of EXTERNAL_MODULES.values()) {
      if (typeof mod.collectImages === "function") {
        try {
          const items = mod.collectImages() || [];
          items.forEach(it => { if (it && it.url) list.push(it); });
        } catch {}
      }
    }
    return list;
  }

  /* -------------------- 共享画布 MP4/WebM 视频录制器 -------------------- */
  function pickRecorderFormat() {
    if (typeof MediaRecorder === "undefined" || typeof MediaRecorder.isTypeSupported !== "function") {
      return null;
    }
    const candidates = [
      {mimeType: "video/mp4;codecs=avc1.42E01E", ext: "mp4"},
      {mimeType: "video/webm;codecs=vp9", ext: "webm"},
      {mimeType: "", ext: "webm"}
    ];
    for (const item of candidates) {
      if (!item.mimeType || MediaRecorder.isTypeSupported(item.mimeType)) return item;
    }
    return {mimeType: "", ext: "webm"};
  }

  function triggerBlobDownload(blob, filename) {
    const dlUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = dlUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(dlUrl), 3500);
  }

  async function recordCanvasAnimation({canvas, durationMs = 6000, fps = 30, drawFrame, onProgress}) {
    const fmt = pickRecorderFormat();
    if (!fmt || !canvas || typeof canvas.captureStream !== "function") {
      throw new Error("当前浏览器暂不支持画布视频录制，请使用新版 Chrome 或 Edge。");
    }
    // H.264 / MP4 YUV420 要求偶数宽高
    canvas.width = Math.max(320, canvas.width & ~1);
    canvas.height = Math.max(240, canvas.height & ~1);
    const stream = canvas.captureStream(fps);
    const chunks = [];
    const options = fmt.mimeType ? {mimeType: fmt.mimeType, videoBitsPerSecond: 6_500_000} : {videoBitsPerSecond: 6_500_000};
    let recorder;
    try {
      recorder = new MediaRecorder(stream, options);
    } catch {
      try { recorder = new MediaRecorder(stream); }
      catch (error) { stream.getTracks().forEach(track => track.stop()); throw error; }
    }
    recorder.ondataavailable = e => { if (e.data && e.data.size > 0) chunks.push(e.data); };

    return new Promise((resolve, reject) => {
      let stopped = false;
      const cleanup = () => {
        try { stream.getTracks().forEach(t => t.stop()); } catch {}
      };
      const fail = error => {
        if (stopped) return;
        stopped = true;
        if (recorder.state !== "inactive") recorder.stop();
        cleanup();
        reject(error);
      };
      recorder.onerror = () => fail(new Error("视频编码过程发生异常，请重试。"));
      recorder.onstop = () => {
        cleanup();
        if (stopped) return;
        stopped = true;
        const mime = recorder.mimeType || chunks[0]?.type || fmt.mimeType || "video/webm";
        const blob = new Blob(chunks, {type: mime});
        if (!blob.size) {
          reject(new Error("录制结果为空，请重试。"));
          return;
        }
        resolve({blob, url: URL.createObjectURL(blob), ext: mime.includes("mp4") ? "mp4" : "webm"});
      };

      const startAt = performance.now();
      try { drawFrame(0, 0); recorder.start(180); }
      catch (error) { fail(error); return; }

      const step = now => {
        if (stopped) return;
        const elapsed = now - startAt;
        const progress = Math.min(1, elapsed / Math.max(500, durationMs));
        try {
          drawFrame(progress, elapsed);
          onProgress?.(progress, elapsed);
        } catch (err) {
          fail(err);
          return;
        }
        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          setTimeout(() => {
            if (recorder.state !== "inactive") recorder.stop();
          }, 120);
        }
      };
      requestAnimationFrame(step);
    });
  }

  /* -------------------- 全局动态读秒时钟 -------------------- */
  function startTickLoop() {
    stopTickLoop();
    globalTickTimer = setInterval(() => {
      if (!mountedRoot || document.hidden) return;
      const now = performance.now();
      document.querySelectorAll("[data-live-timer]").forEach(el => {
        const start = Number(el.dataset.liveTimer || 0);
        if (start > 0) {
          el.textContent = `${((now - start) / 1000).toFixed(1)}s`;
        }
      });
    }, 250);
  }

  function stopTickLoop() {
    if (globalTickTimer) { clearInterval(globalTickTimer); globalTickTimer = 0; }
  }

  /* -------------------- 平台原生 API 桥接 -------------------- */
  function syncLabsWallet(result) {
    if (ownerId && ownerId === account?.id && Number.isSafeInteger(result?.points) && Array.isArray(result.ledger)) {
      updateWallet(result);
      document.getElementById("balance").textContent = points(result.points);
    }
    return result;
  }

  const pendingPlans = new Map();
  async function sendPlan(payload, send) {
    if (!ownerId || ownerId !== account?.id) throw new Error("请先登录当前账号后再提交策划。");
    const key = await imageReceiptKey(ownerId, "labs-plan", payload.mode, {...payload,
      imageId: guideHashes.get(payload.imageId) || payload.imageId,
      imageIds: payload.imageIds?.map(id => guideHashes.get(id) || id)});
    if (pendingPlans.has(key)) return pendingPlans.get(key);
    const receipt = readImageReceipt(key) || {id: crypto.randomUUID()};
    rememberImageReceipt(key, receipt);
    const run = (async () => {
      try {
        const chat = modelFor("chat", payload.imageId || payload.imageIds?.length ? "vision" : "text", payload.modelId);
        const res = await send({...payload, modelId: payload.modelId || chat.selected?.id, ownerId, requestId: receipt.id});
        if (!res?.plan) throw new Error("策划回执不完整，请用相同参数核对原提交。");
        rememberImageReceipt(key, null);
        return syncLabsWallet(res);
      } catch (err) {
        if (err.status >= 400 && err.status < 500 && ![408, 409, 429, 401, 403].includes(err.status)) {
          rememberImageReceipt(key, null);
        }
        throw err;
      } finally { pendingPlans.delete(key); }
    })();
    pendingPlans.set(key, run);
    return run;
  }

  async function fetchJson(path, method = "GET", body = undefined, headers = {}) {
    if (path === "labs/plan") return sendPlan(body, payload => api(path, method, payload));
    if (!(body instanceof Blob)) return api(path, method, body);
    const req = {method, headers: {...headers}};
    req.headers["X-Workspace-Owner"] = String(ownerId);
    req.body = body;
    const resp = await fetch("/api/" + path, req);
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) throw new Error(data?.error || `请求失败（HTTP ${resp.status}）`);
    return data;
  }

  async function ensureCatalog() {
    const {options, selected} = modelFor("image", null, state.selectedModelId);
    state.models = options;
    state.selectedModelId = selected?.id || "";
    return state.models;
  }

  function getSelectedModel() {
    return modelFor("image", null, state.selectedModelId).selected || null;
  }

  // A canvas guide can be uploaded under a fresh asset ID on retry.
  const guideHashes = new Map();
  const guideKey = STORAGE_KEY + ":guides";
  try {
    for (const [id, hash] of JSON.parse(sessionStorage.getItem(guideKey) || "[]")) guideHashes.set(id, hash);
  } catch {}

  async function uploadCanvasToAsset(canvas, filename) {
    const rawName = String(filename || "labs-canvas.jpg");
    const needAlpha = /cutout|mask|alpha|layer/i.test(rawName);
    const mime = needAlpha ? "image/png" : "image/jpeg";
    const finalName = needAlpha
      ? rawName.replace(/\.(jpe?g|webp)$/i, ".png")
      : rawName.replace(/\.png$/i, ".jpg");
    const blob = await new Promise(resolve => canvas.toBlob(resolve, mime, needAlpha ? undefined : 0.88));
    if (!blob) throw new Error("画布导出失败");
    const res = await fetchJson("assets", "POST", blob, {"X-File-Name": encodeURIComponent(finalName)});
    const id = res?.asset?.id || res?.id || "";
    if (!id) throw new Error("上传参考图失败，请先登录账号。");
    const asset = res.asset || res;
    if (ownerId === account?.id && asset.mime && !ui.files.some(file => file.id === id)) ui.files.unshift(asset);
    const digest = await crypto.subtle.digest("SHA-256", await blob.arrayBuffer());
    guideHashes.set(id, Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join(""));
    if (guideHashes.size > 128) guideHashes.delete(guideHashes.keys().next().value);
    try { sessionStorage.setItem(guideKey, JSON.stringify([...guideHashes])); } catch {}
    return id;
  }

  async function ensureImageUploadedToAsset(url, name, existingId = "") {
    if (existingId && /^[a-f0-9]{32}$/.test(existingId)) return existingId;
    const match = String(url || "").match(/\/api\/assets\/([a-f0-9]{32})/);
    if (match) return match[1];
    const img = await loadImg(url);
    const c = document.createElement("canvas");
    const maxEdge = 1536;
    const scale = Math.min(1, maxEdge / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
    c.width = Math.max(64, Math.round((img.naturalWidth || 1024) * scale));
    c.height = Math.max(64, Math.round((img.naturalHeight || 1024) * scale));
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    return uploadCanvasToAsset(c, `${sanitizeName(name, "labs-ref")}.png`);
  }

  async function submitAiImageJobs(items, {model = getSelectedModel(), tool = "image"} = {}) {
    if (!ownerId || ownerId !== account?.id) throw new Error("请先登录当前账号后再生成图片。");
    if (!model) throw new Error("请先在模型中心上架图片模型。");
    const requests = items.map(it => ({
      scope: "image",
      label: it.label.slice(0, 80),
      prompt: it.prompt,
      size: it.size || "1024x1024",
      imageIds: it.imageIds || [],
      modelId: model.id,
      unitPrice: Number(model.price) || 0,
      context: {documentId: "creative-labs", operation: "generate", tool}
    }));
    const parameters = requests.map(({unitPrice, ...item}) => ({...item,
      imageIds: item.imageIds.map(id => guideHashes.get(id) || id)}));
    const key = await imageReceiptKey(ownerId, "creative-labs", model.id, parameters);
    const previous = readImageReceipt(key);
    if (!previous) {
      for (const {imageIds} of requests) {
        const capability = imageCapability(imageIds.length ? "image" : "text", imageIds.length);
        if (!model.capabilities.includes(capability) || imageIds.length > model.maxReferences) {
          throw new Error(`当前模型不支持本次输入（${imageIds.length} 张参考图），请在生图模型列表中切换。`);
        }
      }
    }
    const receipt = previous || {ids: items.map(() => crypto.randomUUID()), unitPrice: model.price};
    const res = await submitImageWithReceipt(key, receipt, async () => {
      const result = await api("jobs", "POST", {ownerId, requests: requests.map((r, i) =>
        ({...r, unitPrice: receipt.unitPrice, requestId: receipt.ids[i]}))});
      if (result?.jobs?.length !== items.length) throw new Error("任务回执不完整。");
      return result;
    });
    syncLabsWallet(res);
    scheduleJobs(0);
    return res.jobs;
  }

  async function pollJobUntilDone(jobId) {
    const start = Date.now();
    let lastRead = start;
    while (Date.now() - start < 180_000) {
      await new Promise(r => setTimeout(r, 1800));
      let job = live.allJobs.find(item => item.id === jobId);
      if (!job || (activeJob(job) && (!live.jobStream || Date.now() - lastRead >= 15000))) {
        lastRead = Date.now();
        try {
          const res = await fetchJson(`jobs/${jobId}`);
          job = res?.job || res;
        } catch (err) {
          if (err.status >= 400 && err.status < 500 && ![408, 429].includes(err.status)) return {ok: false, error: err.message};
          continue;
        }
      }
      if (!job) continue;
      if (job.status === "succeeded") {
        const assetId = job.assetId || job.outputAssetId || job.result?.assetId || "";
        return assetId ? {ok: true, job, assetId, url: `/api/assets/${assetId}`} : {ok: false, job, error: "任务已结束，缺少成品，请在生成任务中核对。"};
      }
      if (["failed", "cancelled", "canceled", "unknown"].includes(job.status)) {
        return {ok: false, job, error: job.error || jobLabels[job.status] || "生成未完成"};
      }
    }
    return {ok: false, error: "等待超时，可在「生成任务」中查看。"};
  }

  /* -------------------- 3D 投影数学工具（供 3D 人偶与 3D 搭景台共用） -------------------- */
  function project3D(pt, yawDeg, pitchDeg, W, H, zoom = 1, yOffset = 0.52) {
    const yaw = (yawDeg * Math.PI) / 180;
    const pitch = (pitchDeg * Math.PI) / 180;
    const x0 = pt[0], y0 = pt[1] - yOffset, z0 = pt[2];
    const x1 = x0 * Math.cos(yaw) - z0 * Math.sin(yaw);
    const z1 = x0 * Math.sin(yaw) + z0 * Math.cos(yaw);
    const y2 = y0 * Math.cos(pitch) - z1 * Math.sin(pitch);
    const z2 = y0 * Math.sin(pitch) + z1 * Math.cos(pitch);
    const camDist = 4.3 / Math.max(0.55, Math.min(1.8, zoom));
    const focal = Math.min(W, H) * 0.92;
    const depth = Math.max(0.6, camDist - z2);
    const scale = focal / depth;
    return {
      x: W / 2 + x1 * scale,
      y: H / 2 - y2 * scale,
      z: z2,
      scale
    };
  }

  /* ========================================================================
     玩法 2：3D 可动关节人偶渲染器
     ======================================================================== */
  function drawPoseMannequin(canvas, forAiExport = false) {
    const W = 760, H = 760;
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }
    const ctx = canvas.getContext("2d");

    // 背景
    const bg = ctx.createRadialGradient(W / 2, H * 0.32, 20, W / 2, H / 2, W * 0.72);
    bg.addColorStop(0, forAiExport ? "#161d22" : "#112026");
    bg.addColorStop(1, "#070b0e");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // 地面透视网格
    ctx.save();
    ctx.strokeStyle = "rgba(108, 232, 198, 0.14)";
    ctx.lineWidth = 1;
    for (let g = -2; g <= 2; g += 0.5) {
      const a = project3D([g, -0.52, -2], state.poseCamYaw, state.poseCamPitch, W, H, state.poseCamZoom);
      const b = project3D([g, -0.52, 2], state.poseCamYaw, state.poseCamPitch, W, H, state.poseCamZoom);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      const c = project3D([-2, -0.52, g], state.poseCamYaw, state.poseCamPitch, W, H, state.poseCamZoom);
      const d = project3D([2, -0.52, g], state.poseCamYaw, state.poseCamPitch, W, H, state.poseCamZoom);
      ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.stroke();
    }
    ctx.restore();

    // 投影所有关节
    const proj = {};
    for (const [name, pt] of Object.entries(state.poseJoints)) {
      proj[name] = project3D(pt, state.poseCamYaw, state.poseCamPitch, W, H, state.poseCamZoom);
    }

    // 绘制立体胶囊骨骼段（按深度排序）
    const boneColors = {
      lShoulder: "#6ce8c6", lElbow: "#6ce8c6", lHip: "#6ce8c6", lKnee: "#6ce8c6",
      rShoulder: "#f1cc7e", rElbow: "#f1cc7e", rHip: "#f1cc7e", rKnee: "#f1cc7e",
      chest: "#d8f2a2", spine: "#d8f2a2", hips: "#d8f2a2", neck: "#ffffff"
    };
    const sortedBones = BONES.map(([a, b]) => ({
      a, b, pa: proj[a], pb: proj[b], z: (proj[a].z + proj[b].z) / 2
    })).sort((u, v) => u.z - v.z);

    for (const bone of sortedBones) {
      const width = bone.a === "chest" || bone.a === "spine" ? 26 : 16;
      const grad = ctx.createLinearGradient(bone.pa.x, bone.pa.y, bone.pb.x, bone.pb.y);
      grad.addColorStop(0, boneColors[bone.a] || "#d8f2a2");
      grad.addColorStop(1, boneColors[bone.b] || "#9ed8c4");
      ctx.save();
      ctx.strokeStyle = grad;
      ctx.lineWidth = Math.max(6, (width * bone.pa.scale) / 210);
      ctx.lineCap = "round";
      ctx.shadowColor = "rgba(0,0,0,0.5)";
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(bone.pa.x, bone.pa.y);
      ctx.lineTo(bone.pb.x, bone.pb.y);
      ctx.stroke();
      ctx.restore();
    }

    // 绘制头部立体球体（带面朝方向标识）
    const hp = proj.head;
    const headR = Math.max(18, (0.16 * hp.scale));
    const headGrad = ctx.createRadialGradient(hp.x - headR * 0.3, hp.y - headR * 0.3, 4, hp.x, hp.y, headR);
    headGrad.addColorStop(0, "#f5fae6");
    headGrad.addColorStop(0.7, "#a6c99b");
    headGrad.addColorStop(1, "#394d48");
    ctx.beginPath();
    ctx.fillStyle = headGrad;
    ctx.arc(hp.x, hp.y, headR, 0, Math.PI * 2);
    ctx.fill();

    // 绘制可拖拽发光关节点
    const sortedJoints = Object.entries(proj).sort((a, b) => a[1].z - b[1].z);
    for (const [name, p] of sortedJoints) {
      if (name === "head") continue;
      const r = name === "chest" || name === "hips" ? 11 : 9;
      ctx.save();
      ctx.fillStyle = "#0e171a";
      ctx.strokeStyle = name.startsWith("l") ? "#6ce8c6" : name.startsWith("r") ? "#f1cc7e" : "#d8f2a2";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    if (!forAiExport) {
      ctx.fillStyle = "rgba(255,255,255,0.65)";
      ctx.font = "600 13px monospace";
      ctx.fillText(`CAMERA YAW ${Math.round(state.poseCamYaw)}° · PITCH ${Math.round(state.poseCamPitch)}° · ZOOM ${state.poseCamZoom.toFixed(1)}x`, 18, 30);
    }
    return proj;
  }

  /* ========================================================================
     玩法 4：3D 商业空间搭景台渲染器
     ======================================================================== */
  function drawStage3D(canvas, forAiExport = false) {
    const W = state.stageFullscreen && !forAiExport ? 1040 : 820;
    const H = state.stageFullscreen && !forAiExport ? 680 : 620;
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }
    const ctx = canvas.getContext("2d");

    const bg = ctx.createRadialGradient(W * 0.5, H * 0.25, 20, W * 0.5, H * 0.55, W * 0.75);
    bg.addColorStop(0, "#1c282e");
    bg.addColorStop(1, "#080d10");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // 地面网格 + 主坐标参考轴线
    ctx.save();
    for (let g = -2.4; g <= 2.41; g += 0.4) {
      const isCenter = Math.abs(g) < 0.01;
      ctx.strokeStyle = isCenter ? "rgba(216, 242, 162, 0.26)" : "rgba(216, 242, 162, 0.09)";
      ctx.lineWidth = isCenter ? 1.5 : 1;
      const a = project3D([g, -0.95, -2.4], state.stageYaw, state.stagePitch, W, H, 1.0, 0);
      const b = project3D([g, -0.95, 2.4], state.stageYaw, state.stagePitch, W, H, 1.0, 0);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      const c = project3D([-2.4, -0.95, g], state.stageYaw, state.stagePitch, W, H, 1.0, 0);
      const d = project3D([2.4, -0.95, g], state.stageYaw, state.stagePitch, W, H, 1.0, 0);
      ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.stroke();
    }
    ctx.restore();

    // 顶部 & 左侧专业标尺（开启标尺参考线且非 AI 导出时显示）
    if (!forAiExport && state.stageShowRulers) {
      ctx.save();
      ctx.fillStyle = "rgba(8, 13, 16, 0.78)";
      ctx.fillRect(0, 0, W, 22);
      ctx.fillRect(0, 0, 24, H);
      ctx.strokeStyle = "rgba(164, 198, 184, 0.25)";
      ctx.fillStyle = "rgba(182, 212, 200, 0.62)";
      ctx.font = "600 9px monospace";
      for (let x = 40; x < W; x += 40) {
        const major = x % 120 === 0;
        ctx.beginPath(); ctx.moveTo(x, major ? 6 : 13); ctx.lineTo(x, 22); ctx.stroke();
        if (major) ctx.fillText(String(x), x + 3, 12);
      }
      for (let y = 40; y < H; y += 40) {
        const major = y % 120 === 0;
        ctx.beginPath(); ctx.moveTo(major ? 6 : 14, y); ctx.lineTo(24, y); ctx.stroke();
        if (major) {
          ctx.save(); ctx.translate(10, y + 3); ctx.rotate(-Math.PI / 2); ctx.fillText(String(y), 0, 0); ctx.restore();
        }
      }
      ctx.restore();
    }

    // 选中物体的地面垂直投影线 + 十字落点靶心 + 智能对齐参考线
    const selObj = state.stageObjects.find(o => o.id === state.stageSelectedId);
    if (!forAiExport && selObj) {
      const topP = project3D([selObj.x, selObj.y, selObj.z], state.stageYaw, state.stagePitch, W, H, 1.0, 0);
      const floorP = project3D([selObj.x, -0.95, selObj.z], state.stageYaw, state.stagePitch, W, H, 1.0, 0);
      ctx.save();
      // 垂直落点虚线
      ctx.strokeStyle = "rgba(216, 242, 162, 0.52)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(topP.x, topP.y); ctx.lineTo(floorP.x, floorP.y); ctx.stroke();
      ctx.setLineDash([]);
      // 地面靶心圆与十字
      ctx.strokeStyle = "rgba(108, 232, 198, 0.72)";
      ctx.beginPath(); ctx.ellipse(floorP.x, floorP.y, 16, 7, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(floorP.x - 10, floorP.y); ctx.lineTo(floorP.x + 10, floorP.y);
      ctx.moveTo(floorP.x, floorP.y - 5); ctx.lineTo(floorP.x, floorP.y + 5);
      ctx.stroke();

      // 智能对齐参考线（开启标尺参考线时，与其他道具 X/Z 接近自动亮起青色对齐虚线）
      if (state.stageShowRulers) {
        for (const other of state.stageObjects) {
          if (other.id === selObj.id) continue;
          const op = project3D([other.x, other.y, other.z], state.stageYaw, state.stagePitch, W, H, 1.0, 0);
          if (Math.abs(other.x - selObj.x) < 0.08 || Math.abs(other.z - selObj.z) < 0.08) {
            ctx.strokeStyle = "rgba(0, 240, 255, 0.75)";
            ctx.lineWidth = 1.5;
            ctx.setLineDash([6, 4]);
            ctx.beginPath(); ctx.moveTo(topP.x, topP.y); ctx.lineTo(op.x, op.y); ctx.stroke();
            ctx.setLineDash([]);
          }
        }
      }
      ctx.restore();
    }

    // 按深度从远到近绘制 3D 道具
    const items = state.stageObjects.map(obj => ({
      obj,
      p: project3D([obj.x, obj.y, obj.z], state.stageYaw, state.stagePitch, W, H, 1.0, 0)
    })).sort((a, b) => a.p.z - b.p.z);

    for (const {obj, p} of items) {
      const r = (obj.s || 1) * (p.scale * 0.34);
      const selected = !forAiExport && obj.id === state.stageSelectedId;
      ctx.save();
      const rotRad = ((Number(obj.rot || 0)) * Math.PI) / 180;
      if (rotRad !== 0) {
        ctx.translate(p.x, p.y);
        ctx.rotate(rotRad);
        ctx.translate(-p.x, -p.y);
      }
      if (obj.type === "cylinder") {
        // 3D 圆柱展台
        const bw = r * 1.45, bh = r * 1.15;
        const grad = ctx.createLinearGradient(p.x - bw / 2, 0, p.x + bw / 2, 0);
        grad.addColorStop(0, "#192226");
        grad.addColorStop(0.35, "#42545b");
        grad.addColorStop(1, "#12191c");
        ctx.fillStyle = grad;
        ctx.fillRect(p.x - bw / 2, p.y - bh / 2, bw, bh);
        ctx.beginPath();
        ctx.ellipse(p.x, p.y - bh / 2, bw / 2, bh * 0.24, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#5b7178";
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + bh / 2, bw / 2, bh * 0.24, 0, 0, Math.PI);
        ctx.fillStyle = "#151d20";
        ctx.fill();
      } else if (obj.type === "arch") {
        // 艺术拱门
        const aw = r * 1.55, ah = r * 2.15;
        ctx.strokeStyle = obj.color || "#c9b38c";
        ctx.lineWidth = Math.max(14, r * 0.26);
        ctx.beginPath();
        ctx.moveTo(p.x - aw / 2, p.y + ah / 2);
        ctx.lineTo(p.x - aw / 2, p.y - ah * 0.08);
        ctx.arc(p.x, p.y - ah * 0.08, aw / 2, Math.PI, 0);
        ctx.lineTo(p.x + aw / 2, p.y + ah / 2);
        ctx.stroke();
      } else if (obj.type === "sphere") {
        // 镜面金属球
        const sg = ctx.createRadialGradient(p.x - r * 0.32, p.y - r * 0.35, 3, p.x, p.y, r * 0.65);
        sg.addColorStop(0, "#ffffff");
        sg.addColorStop(0.35, obj.color || "#6ce8c6");
        sg.addColorStop(1, "#0d1a1c");
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r * 0.65, 0, Math.PI * 2);
        ctx.fill();
      } else if (obj.type === "wall") {
        // 背景立墙
        const ww = r * 2.2, wh = r * 1.8;
        const wg = ctx.createLinearGradient(p.x - ww / 2, p.y - wh / 2, p.x + ww / 2, p.y + wh / 2);
        wg.addColorStop(0, "#35464d");
        wg.addColorStop(1, "#141d20");
        ctx.fillStyle = wg;
        ctx.fillRect(p.x - ww / 2, p.y - wh / 2, ww, wh);
      } else if (obj.type === "pillar") {
        // 罗马立柱
        const pw = r * 0.62, ph = r * 2.2;
        const pg = ctx.createLinearGradient(p.x - pw / 2, 0, p.x + pw / 2, 0);
        pg.addColorStop(0, "#75726a"); pg.addColorStop(0.4, "#e6e0d5"); pg.addColorStop(1, "#5c5952");
        ctx.fillStyle = pg;
        ctx.fillRect(p.x - pw / 2, p.y - ph / 2, pw, ph);
        ctx.fillStyle = "#c8c2b6";
        ctx.fillRect(p.x - pw * 0.72, p.y - ph / 2 - 10, pw * 1.44, 14);
        ctx.fillRect(p.x - pw * 0.72, p.y + ph / 2 - 4, pw * 1.44, 14);
      } else if (obj.type === "stairs") {
        // 阶梯步道
        for (let s = 0; s < 4; s++) {
          const sw = r * (1.7 - s * 0.22), sh = r * 0.30;
          ctx.fillStyle = s % 2 ? "#7a888e" : "#96a5ab";
          ctx.fillRect(p.x - sw / 2, p.y + r * 0.5 - s * sh, sw, sh);
        }
      } else if (obj.type === "window" || obj.type === "framegate") {
        const fw = r * 1.45, fh = r * 1.95;
        ctx.strokeStyle = obj.color || "#f1cc7e";
        ctx.lineWidth = Math.max(8, r * 0.14);
        ctx.strokeRect(p.x - fw / 2, p.y - fh / 2, fw, fh);
        if (obj.type === "window") {
          ctx.fillStyle = "rgba(255, 224, 152, 0.24)";
          ctx.fillRect(p.x - fw / 2 + 6, p.y - fh / 2 + 6, fw - 12, fh - 12);
          ctx.strokeStyle = "rgba(255, 232, 178, 0.65)";
          ctx.lineWidth = 3;
          for (let k = -2; k <= 2; k++) {
            const ly = p.y + k * (fh / 6);
            ctx.beginPath(); ctx.moveTo(p.x - fw / 2 + 8, ly); ctx.lineTo(p.x + fw / 2 - 8, ly); ctx.stroke();
          }
        }
      } else if (obj.type === "boxpedestal" || obj.type === "cube") {
        const bw = r * 1.35, bh = obj.type === "cube" ? r * 1.25 : r * 0.92;
        ctx.fillStyle = obj.color || "#cfd6d3";
        ctx.fillRect(p.x - bw / 2, p.y - bh / 2, bw, bh);
        ctx.fillStyle = "rgba(255,255,255,0.28)";
        ctx.beginPath();
        ctx.moveTo(p.x - bw / 2, p.y - bh / 2);
        ctx.lineTo(p.x - bw / 2 + 16, p.y - bh / 2 - 14);
        ctx.lineTo(p.x + bw / 2 + 16, p.y - bh / 2 - 14);
        ctx.lineTo(p.x + bw / 2, p.y - bh / 2);
        ctx.closePath(); ctx.fill();
      } else if (obj.type === "pyramid") {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - r * 1.05);
        ctx.lineTo(p.x - r * 0.85, p.y + r * 0.65);
        ctx.lineTo(p.x + r * 0.85, p.y + r * 0.65);
        ctx.closePath();
        const pg = ctx.createLinearGradient(p.x - r, p.y - r, p.x + r, p.y + r);
        pg.addColorStop(0, "#e2d4ff"); pg.addColorStop(0.5, obj.color || "#b698ff"); pg.addColorStop(1, "#332258");
        ctx.fillStyle = pg; ctx.fill();
      } else if (obj.type === "ring") {
        ctx.strokeStyle = obj.color || "#f6d67a";
        ctx.lineWidth = Math.max(8, r * 0.14);
        ctx.shadowColor = obj.color || "#f6d67a";
        ctx.shadowBlur = 18;
        ctx.beginPath(); ctx.arc(p.x, p.y, r * 0.78, 0, Math.PI * 2); ctx.stroke();
      } else if (obj.type === "plant") {
        ctx.fillStyle = "#5a4638";
        ctx.fillRect(p.x - r * 0.28, p.y + r * 0.2, r * 0.56, r * 0.52);
        ctx.fillStyle = obj.color || "#58b878";
        for (let a = -2; a <= 2; a++) {
          ctx.beginPath();
          ctx.ellipse(p.x + a * r * 0.24, p.y - r * 0.22 - Math.abs(a) * 6, r * 0.22, r * 0.45, a * 0.35, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (obj.type === "rock") {
        ctx.fillStyle = obj.color || "#6d7578";
        ctx.beginPath();
        ctx.moveTo(p.x - r * 0.85, p.y + r * 0.45);
        ctx.lineTo(p.x - r * 0.55, p.y - r * 0.45);
        ctx.lineTo(p.x + r * 0.15, p.y - r * 0.62);
        ctx.lineTo(p.x + r * 0.82, p.y - r * 0.08);
        ctx.lineTo(p.x + r * 0.72, p.y + r * 0.45);
        ctx.closePath(); ctx.fill();
      } else if (obj.type === "water") {
        const wg = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, r * 1.15);
        wg.addColorStop(0, "rgba(126, 232, 255, 0.75)");
        wg.addColorStop(1, "rgba(28, 92, 128, 0.25)");
        ctx.fillStyle = wg;
        ctx.beginPath(); ctx.ellipse(p.x, p.y + r * 0.2, r * 1.15, r * 0.42, 0, 0, Math.PI * 2); ctx.fill();
      } else if (obj.type === "vase") {
        ctx.fillStyle = obj.color || "#d8a882";
        ctx.beginPath(); ctx.ellipse(p.x, p.y + r * 0.12, r * 0.38, r * 0.58, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#f1cc7e"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(p.x, p.y - r * 0.42); ctx.lineTo(p.x - r * 0.25, p.y - r * 0.95);
        ctx.moveTo(p.x, p.y - r * 0.42); ctx.lineTo(p.x + r * 0.22, p.y - r * 0.98); ctx.stroke();
      } else if (obj.type === "lamp" || obj.type === "spotlight") {
        ctx.strokeStyle = "#8a989e"; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(p.x, p.y + r * 0.85); ctx.lineTo(p.x, p.y - r * 0.45); ctx.stroke();
        const lg = ctx.createRadialGradient(p.x, p.y - r * 0.55, 4, p.x, p.y - r * 0.55, r * 0.72);
        lg.addColorStop(0, obj.color || "#ffd27d"); lg.addColorStop(1, "rgba(255,210,125,0)");
        ctx.fillStyle = lg;
        ctx.beginPath(); ctx.arc(p.x, p.y - r * 0.55, r * 0.72, 0, Math.PI * 2); ctx.fill();
      } else if (obj.type === "neon") {
        ctx.strokeStyle = obj.color || "#ff5ec4"; ctx.lineWidth = 6;
        ctx.shadowColor = obj.color || "#ff5ec4"; ctx.shadowBlur = 18;
        ctx.strokeRect(p.x - r * 0.8, p.y - r * 0.36, r * 1.6, r * 0.72);
      } else if (obj.type === "cloud") {
        ctx.fillStyle = "rgba(232, 242, 246, 0.86)";
        ctx.beginPath();
        ctx.arc(p.x - r * 0.38, p.y, r * 0.36, 0, Math.PI * 2);
        ctx.arc(p.x, p.y - r * 0.16, r * 0.44, 0, Math.PI * 2);
        ctx.arc(p.x + r * 0.38, p.y, r * 0.34, 0, Math.PI * 2);
        ctx.fill();
      } else if (obj.type === "showcase") {
        // 透明玻璃展柜
        ctx.fillStyle = "rgba(139, 224, 240, 0.16)";
        ctx.strokeStyle = "rgba(160, 236, 250, 0.78)";
        ctx.lineWidth = 2.5;
        ctx.fillRect(p.x - r * 0.72, p.y - r * 0.95, r * 1.44, r * 1.5);
        ctx.strokeRect(p.x - r * 0.72, p.y - r * 0.95, r * 1.44, r * 1.5);
        ctx.fillStyle = "#2b373c";
        ctx.fillRect(p.x - r * 0.76, p.y + r * 0.55, r * 1.52, r * 0.42);
      } else if (obj.type === "galleryframe" || obj.type === "lightbox" || obj.type === "mirror") {
        const fw = r * 1.15, fh = r * 1.65;
        ctx.fillStyle = obj.type === "mirror" ? "rgba(182, 228, 244, 0.35)" : obj.type === "lightbox" ? "rgba(118, 232, 200, 0.25)" : "#1f272b";
        ctx.strokeStyle = obj.color || "#d4b782";
        ctx.lineWidth = 5;
        ctx.fillRect(p.x - fw / 2, p.y - fh / 2, fw, fh);
        ctx.strokeRect(p.x - fw / 2, p.y - fh / 2, fw, fh);
      } else if (obj.type === "stanchion") {
        ctx.fillStyle = "#e6c37a";
        ctx.fillRect(p.x - r * 0.68, p.y - r * 0.5, 8, r * 1.15);
        ctx.fillRect(p.x + r * 0.60, p.y - r * 0.5, 8, r * 1.15);
        ctx.strokeStyle = "#d94e5a"; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(p.x - r * 0.64, p.y - r * 0.32);
        ctx.quadraticCurveTo(p.x, p.y + r * 0.15, p.x + r * 0.64, p.y - r * 0.32); ctx.stroke();
      } else if (obj.type === "sofa") {
        ctx.fillStyle = obj.color || "#c99b7c";
        roundRectPath(ctx, p.x - r * 0.95, p.y - r * 0.48, r * 1.9, r * 0.92, 16); ctx.fill();
        ctx.fillStyle = "rgba(0,0,0,0.22)";
        roundRectPath(ctx, p.x - r * 0.82, p.y - r * 0.05, r * 1.64, r * 0.52, 10); ctx.fill();
      } else if (obj.type === "table" || obj.type === "cakestand") {
        ctx.fillStyle = obj.color || "#d6c8b6";
        ctx.beginPath(); ctx.ellipse(p.x, p.y - r * 0.22, r * 0.95, r * 0.28, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(p.x - r * 0.12, p.y - r * 0.12, r * 0.24, r * 0.78);
        ctx.beginPath(); ctx.ellipse(p.x, p.y + r * 0.64, r * 0.48, r * 0.14, 0, 0, Math.PI * 2); ctx.fill();
      } else if (obj.type === "chair") {
        ctx.fillStyle = obj.color || "#8fa89e";
        roundRectPath(ctx, p.x - r * 0.42, p.y - r * 0.72, r * 0.84, r * 0.55, 8); ctx.fill();
        ctx.fillRect(p.x - r * 0.45, p.y - r * 0.15, r * 0.9, r * 0.16);
        ctx.strokeStyle = "#627278"; ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(p.x - r * 0.32, p.y); ctx.lineTo(p.x - r * 0.38, p.y + r * 0.75);
        ctx.moveTo(p.x + r * 0.32, p.y); ctx.lineTo(p.x + r * 0.38, p.y + r * 0.75); ctx.stroke();
      } else if (obj.type === "bookshelf") {
        ctx.fillStyle = obj.color || "#a67c58";
        ctx.strokeStyle = "#6a4c34"; ctx.lineWidth = 4;
        ctx.fillRect(p.x - r * 0.78, p.y - r * 0.95, r * 1.56, r * 1.85);
        ctx.strokeRect(p.x - r * 0.78, p.y - r * 0.95, r * 1.56, r * 1.85);
        for (let k = -1; k <= 1; k++) {
          ctx.beginPath(); ctx.moveTo(p.x - r * 0.78, p.y + k * r * 0.45); ctx.lineTo(p.x + r * 0.78, p.y + k * r * 0.45); ctx.stroke();
        }
      } else if (obj.type === "rug" || obj.type === "tray" || obj.type === "plate") {
        ctx.fillStyle = obj.color || "#b89f88";
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + r * 0.15, r * 1.05, r * 0.36, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.28)"; ctx.lineWidth = 2; ctx.stroke();
      } else if (obj.type === "pillow") {
        ctx.fillStyle = obj.color || "#d8a69e";
        roundRectPath(ctx, p.x - r * 0.58, p.y - r * 0.42, r * 0.95, r * 0.82, 18); ctx.fill();
        ctx.fillStyle = "#e6c9a8";
        roundRectPath(ctx, p.x - r * 0.12, p.y - r * 0.28, r * 0.85, r * 0.72, 16); ctx.fill();
      } else if (obj.type === "vinyl") {
        ctx.fillStyle = "#363e44";
        roundRectPath(ctx, p.x - r * 0.78, p.y - r * 0.48, r * 1.56, r * 0.96, 10); ctx.fill();
        ctx.fillStyle = "#121619";
        ctx.beginPath(); ctx.arc(p.x - r * 0.12, p.y, r * 0.36, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#d8f2a2";
        ctx.beginPath(); ctx.arc(p.x - r * 0.12, p.y, r * 0.10, 0, Math.PI * 2); ctx.fill();
      } else if (obj.type === "coffee" || obj.type === "bottle") {
        ctx.fillStyle = obj.color || "#d4b08c";
        roundRectPath(ctx, p.x - r * 0.36, p.y - r * 0.52, r * 0.72, r * 0.98, 12); ctx.fill();
        if (obj.type === "coffee") {
          ctx.strokeStyle = obj.color || "#d4b08c"; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(p.x + r * 0.38, p.y - r * 0.04, r * 0.22, -Math.PI / 2, Math.PI / 2); ctx.stroke();
        }
      } else if (obj.type === "wine") {
        ctx.fillStyle = "rgba(220, 240, 245, 0.38)";
        ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(p.x, p.y - r * 0.35, r * 0.32, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(p.x, p.y - r * 0.03); ctx.lineTo(p.x, p.y + r * 0.55); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(p.x, p.y + r * 0.58, r * 0.28, r * 0.08, 0, 0, Math.PI * 2); ctx.stroke();
      } else if (obj.type === "subject") {
        // 核心商品/角色展板
        const sw = r * 1.45, sh = r * 1.45;
        ctx.shadowColor = "rgba(0,0,0,0.55)";
        ctx.shadowBlur = 24;
        if (state.img) {
          ctx.drawImage(state.img, p.x - sw / 2, p.y - sh / 2, sw, sh);
        } else {
          ctx.fillStyle = "#d8f2a2";
          ctx.fillRect(p.x - sw / 2, p.y - sh / 2, sw, sh);
        }
        ctx.strokeStyle = "rgba(216,242,162,0.85)";
        ctx.lineWidth = 2;
        ctx.strokeRect(p.x - sw / 2, p.y - sh / 2, sw, sh);
      }

      if (selected) {
        ctx.strokeStyle = "#d8f2a2";
        ctx.setLineDash([6, 4]);
        ctx.lineWidth = 2;
        ctx.strokeRect(p.x - r * 0.9, p.y - r * 0.9, r * 1.8, r * 1.8);
      }
      ctx.restore();
    }

    // 3D 软件同款 W/E/R 分模式操控手柄（悬停高亮 + 拖动全屏轴向导轨 + 浮动坐标读数）
    let gizmo = null;
    if (!forAiExport) {
      const selItem = items.find(it => it.obj.id === state.stageSelectedId);
      if (selItem) {
        const o = selItem.obj;
        const origin = project3D([o.x, o.y, o.z], state.stageYaw, state.stagePitch, W, H, 1.0, 0);
        const mode = state.stageGizmoMode || "move";
        const hi = state.stageActivePart || state.stageHoverPart;

        const buildAxis = (vec, color, label, key) => {
          const to = project3D([o.x + vec[0], o.y + vec[1], o.z + vec[2]], state.stageYaw, state.stagePitch, W, H, 1.0, 0);
          let dx = to.x - origin.x;
          let dy = to.y - origin.y;
          let dist = Math.hypot(dx, dy);
          // 防止俯视/侧视下某轴在屏幕上塌缩成一个点无法抓取
          if (dist < 4) {
            dx = key === "x" ? 1 : 0;
            dy = key === "y" ? -1 : 0.7;
            dist = Math.hypot(dx, dy);
          }
          const ux = dx / dist, uy = dy / dist;
          const isHot = hi === key;
          const isDim = Boolean(hi) && !isHot;
          const len = isHot ? 96 : 80;
          const ex = origin.x + ux * len;
          const ey = origin.y + uy * len;

          ctx.save();
          // 正在拖动或悬停时，亮起贯穿画布的无限延伸彩色导轨线
          if (state.stageActivePart === key || (state.stageShowRulers && isHot)) {
            ctx.strokeStyle = color;
            ctx.globalAlpha = state.stageActivePart === key ? 0.65 : 0.35;
            ctx.lineWidth = 1.6;
            ctx.setLineDash([8, 6]);
            ctx.beginPath();
            ctx.moveTo(origin.x - ux * 1400, origin.y - uy * 1400);
            ctx.lineTo(origin.x + ux * 1400, origin.y + uy * 1400);
            ctx.stroke();
            ctx.setLineDash([]);
          }

          ctx.globalAlpha = isDim ? 0.32 : 1.0;
          ctx.strokeStyle = color;
          ctx.fillStyle = color;
          ctx.lineWidth = isHot ? 5.2 : 3.6;
          if (isHot) { ctx.shadowColor = color; ctx.shadowBlur = 14; }
          ctx.beginPath();
          ctx.moveTo(origin.x, origin.y);
          ctx.lineTo(ex, ey);
          ctx.stroke();

          if (mode === "scale") {
            // 缩放模式：方块手柄
            ctx.fillRect(ex - 7, ey - 7, 14, 14);
          } else {
            // 移动模式：清晰大箭头
            const head = isHot ? 14 : 12;
            ctx.beginPath();
            ctx.moveTo(ex + ux * 5, ey + uy * 5);
            ctx.lineTo(ex - ux * head - uy * 7, ey - uy * head + ux * 7);
            ctx.lineTo(ex - ux * head + uy * 7, ey - uy * head - ux * 7);
            ctx.closePath();
            ctx.fill();
          }

          // 轴标签圆徽章
          const bx = ex + ux * 18, by = ey + uy * 18;
          ctx.beginPath();
          ctx.arc(bx, by, isHot ? 12 : 10.5, 0, Math.PI * 2);
          ctx.fillStyle = isHot ? color : "rgba(8,13,16,0.90)";
          ctx.fill();
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.8;
          ctx.stroke();
          ctx.fillStyle = isHot ? "#091012" : color;
          ctx.font = "800 11px monospace";
          ctx.textAlign = "center";
          ctx.fillText(label, bx, by + 4);
          ctx.restore();
          return {x: ex, y: ey, bx, by, ux, uy, len};
        };

        let axX = null, axY = null, axZ = null, rotHandle = null;

        if (mode === "move" || mode === "scale") {
          axX = buildAxis([0.7, 0, 0], "#ff5f6d", "X", "x");
          axY = buildAxis([0, 0.7, 0], "#52e596", "Y", "y");
          axZ = buildAxis([0, 0, 0.7], "#4ea8ff", "Z", "z");
        }

        if (mode === "rotate") {
          const ringR = 72;
          const rotRad = ((Number(o.rot || 0)) * Math.PI) / 180;
          rotHandle = {
            x: origin.x + Math.sin(rotRad) * ringR,
            y: origin.y - Math.cos(rotRad) * ringR,
            r: ringR
          };
          const isHot = hi === "rot";
          ctx.save();
          // 旋转刻度盘
          ctx.strokeStyle = isHot ? "#ffd97d" : "rgba(241, 204, 126, 0.72)";
          ctx.lineWidth = isHot ? 4 : 2.6;
          if (isHot) { ctx.shadowColor = "#f1cc7e"; ctx.shadowBlur = 14; }
          ctx.beginPath();
          ctx.arc(origin.x, origin.y, ringR, 0, Math.PI * 2);
          ctx.stroke();
          // 12 个 30° 刻度线
          for (let a = 0; a < 360; a += 30) {
            const rad = (a * Math.PI) / 180;
            ctx.beginPath();
            ctx.moveTo(origin.x + Math.sin(rad) * (ringR - 6), origin.y - Math.cos(rad) * (ringR - 6));
            ctx.lineTo(origin.x + Math.sin(rad) * (ringR + 4), origin.y - Math.cos(rad) * (ringR + 4));
            ctx.stroke();
          }
          // 角度指针线与黄色大把手
          ctx.beginPath(); ctx.moveTo(origin.x, origin.y); ctx.lineTo(rotHandle.x, rotHandle.y); ctx.stroke();
          ctx.fillStyle = "#f1cc7e";
          ctx.beginPath(); ctx.arc(rotHandle.x, rotHandle.y, isHot ? 11 : 9, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "#0f1518"; ctx.lineWidth = 2.2; ctx.stroke();
          ctx.restore();
        }

        // 中心白色原点（自由拖动）
        const cHot = hi === "center";
        ctx.save();
        ctx.fillStyle = cHot ? "#d8f2a2" : "#ffffff";
        ctx.strokeStyle = "#091013";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(origin.x, origin.y, cHot ? 10 : 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // 拖动时在物体上方显示实时浮动数值胶囊
        if (state.stageActivePart) {
          const readText = state.stageActivePart === "rot"
            ? `ROT ${Math.round(o.rot || 0)}°`
            : mode === "scale"
              ? `SCALE ${o.s.toFixed(2)}x`
              : `X ${o.x.toFixed(2)} · Y ${o.y.toFixed(2)} · Z ${o.z.toFixed(2)}`;
          ctx.save();
          ctx.font = "700 12px monospace";
          const tw = ctx.measureText(readText).width + 20;
          const tx = Math.max(30, Math.min(W - tw - 12, origin.x - tw / 2));
          const ty = Math.max(30, origin.y - 98);
          ctx.fillStyle = "rgba(8, 15, 18, 0.92)";
          roundRectPath(ctx, tx, ty, tw, 26, 13);
          ctx.fill();
          ctx.strokeStyle = "#d8f2a2";
          ctx.lineWidth = 1.2;
          ctx.stroke();
          ctx.fillStyle = "#d8f2a2";
          ctx.textAlign = "center";
          ctx.fillText(readText, tx + tw / 2, ty + 17);
          ctx.restore();
        }

        gizmo = {obj: o, mode, origin, x: axX, y: axY, z: axZ, rotHandle};
      }
    }
    return {items, gizmo};
  }

  /* -------------------- 自动切分 9 宫格表情包 -------------------- */
  async function sliceGrid3x3(url) {
    const img = await loadImg(url);
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    const cw = Math.floor(iw / 3);
    const ch = Math.floor(ih / 3);
    const out = [];
    const pad = Math.round(Math.min(cw, ch) * 0.03);
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const can = document.createElement("canvas");
        can.width = 512;
        can.height = 512;
        const ctx = can.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, 512, 512);
        ctx.drawImage(img, c * cw + pad, r * ch + pad, cw - pad * 2, ch - pad * 2, 0, 0, 512, 512);
        out.push(can.toDataURL("image/png"));
      }
    }
    return out;
  }

  /* ========================================================================
     主视图与交互装配
     ======================================================================== */
  function renderModelSelectHtml() {
    if (!state.models.length) {
      return '<span class="meta">暂无已上架的图片模型，请在后台模型中心配置。</span>';
    }
    const cur = getSelectedModel();
    return `<label class="labs-model-pick">
      <span>生图模型</span>
      <select class="input" data-lab-model>
        ${state.models.map(m => `<option value="${escapeHtml(m.id)}" ${m.id === cur?.id ? "selected" : ""}>${escapeHtml(m.name)}（${formatPoints(m.price)} 积分/张）</option>`).join("")}
      </select>
    </label>`;
  }

  function renderGeneratingOverlay(startAt, label = "AI 正在棚拍渲染") {
    return `
      <div class="labs-gen-loader">
        <div class="labs-scan-line" aria-hidden="true"></div>
        <div class="labs-gen-ring" aria-hidden="true"></div>
        <strong>${escapeHtml(label)}</strong>
        <span class="labs-live-clock" data-live-timer="${startAt}">${((performance.now() - startAt) / 1000).toFixed(1)}s</span>
      </div>`;
  }

  function view() {
    if (!LAB_ITEMS.some(x => x.id === state.activeLab) && LAB_ITEMS[0]) {
      state.activeLab = LAB_ITEMS[0].id;
    }
    const assets = (assetsProvider() || []).filter(f => f && String(f.mime || "").startsWith("image/")).slice(0, 14);
    const visibleLabs = state.labCategory === "all"
      ? LAB_ITEMS
      : LAB_ITEMS.filter(item => (item.category || "commercial") === state.labCategory);
    const activeItem = LAB_ITEMS.find(x => x.id === state.activeLab) || LAB_ITEMS[0];
    return `
      <section class="labs-page stack">
        <div role="status" data-labs-conflict ${conflictingSections.size ? "" : "hidden"}>
          另一个标签页也编辑了同一玩法。本页的冲突草稿单独保存在此标签页中，刷新可恢复。
          <button type="button" class="btn btn-secondary" data-labs-use-draft>用本页冲突项覆盖账号草稿</button>
        </div>
        <!-- 极简沉浸顶栏：一键切玩法 + 一键折叠/展开抬头与 11 卡片总览 -->
        <div class="labs-compact-bar">
          <div class="labs-compact-left">
            <span class="labs-badge" data-lab-compact-badge>${escapeHtml(activeItem?.badge || "创意玩法")}</span>
            <select class="labs-compact-select" data-lab-compact-select aria-label="快速切换创意玩法">
              ${LAB_ITEMS.map(item => `<option value="${escapeHtml(item.id)}" ${item.id === state.activeLab ? "selected" : ""}>${escapeHtml(item.title)} · ${escapeHtml(item.badge)}</option>`).join("")}
            </select>
            <button type="button" class="btn btn-secondary labs-mini-btn" data-lab-toggle-header aria-expanded="${!state.headerCollapsed}">
              ${state.headerCollapsed ? `📋 展开全部 ${LAB_ITEMS.length} 玩法与源图栏` : "🔼 收起抬头（专注工作台）"}
            </button>
          </div>
          <div class="labs-compact-right">
            <img src="${escapeHtml(state.sourceUrl)}" alt="" class="labs-compact-thumb labs-zoomable" data-lab-source-thumb-mini data-zoom-url="${escapeHtml(state.sourceUrl)}" data-zoom-name="${escapeHtml(state.sourceName)}" title="当前主源图：${escapeHtml(state.sourceName)}">
            <button type="button" class="btn btn-secondary labs-mini-btn" data-open-asset-picker>📂 素材库</button>
            <label class="btn btn-primary labs-mini-btn labs-upload-btn">
              上传源图
              <input type="file" accept="image/*" hidden data-lab-upload>
            </label>
            <button type="button" class="btn btn-ghost labs-mini-btn" data-zip-all-page title="打包下载本页全部成品">📦 打包全页图</button>
          </div>
        </div>

        <div class="labs-collapsible-header stack${state.headerCollapsed ? " is-collapsed" : ""}" style="gap:14px" data-lab-header-wrap>
        <header class="card labs-hero">
          <div class="labs-hero-copy">
            <span class="hero-kicker"><span class="hero-kicker-dot" aria-hidden="true"></span>CREATIVE LABS 4.0 · 顶级 AI + 3D + 时光交互创意工坊</span>
            <h1>年代变迁视频 × 隐形二维码/视错觉 × 万物拆解 × 3D 魔术画板</h1>
            <p class="meta">全站 11 大前沿特色玩法，支持本地拖拽/自由生图、交互式视错觉与拆层重绘、高定信息图及一键融合 MP4 视频导出。</p>
          </div>
          <div class="labs-source-panel" data-lab-dropzone>
            <div class="labs-source-preview">
              <img src="${escapeHtml(state.sourceUrl)}" alt="${escapeHtml(state.sourceName)}" data-lab-source-thumb class="labs-zoomable" data-zoom-url="${escapeHtml(state.sourceUrl)}" data-zoom-name="${escapeHtml(state.sourceName)}" title="点击放大查看源图">
              <div class="labs-source-meta">
                <strong>当前主视觉 / 源图（拖入 · 上传 · Ctrl+V 粘贴）</strong>
                <span class="meta" data-lab-source-name>${escapeHtml(state.sourceName)}</span>
              </div>
              <div class="row" style="gap:6px;flex-wrap:wrap">
                <button type="button" class="btn btn-secondary labs-mini-btn" data-open-asset-picker title="从我的素材库与本页成品中搜索选图">📂 素材库</button>
                <label class="btn btn-primary labs-upload-btn">
                  上传图片
                  <input type="file" accept="image/*" hidden data-lab-upload>
                </label>
                <button type="button" class="btn btn-ghost labs-mini-btn" data-zip-all-page title="将当前创意玩法页面已生成的全部图片打包成 ZIP 下载">📦 打包全页图</button>
              </div>
            </div>
            <div class="labs-source-picks">
              ${BUILTIN_SAMPLES.map(s => `
                <button type="button" class="labs-pick-chip${state.sourceUrl === s.url ? " is-active" : ""}" data-lab-pick-url="${escapeHtml(s.url)}" data-lab-pick-name="${escapeHtml(s.name)}" data-lab-pick-id="">
                  <img src="${escapeHtml(s.url)}" alt=""><span>${escapeHtml(s.name)}</span>
                </button>`).join("")}
              ${assets.map(file => {
                const url = `/api/assets/${encodeURIComponent(file.id)}`;
                return `<button type="button" class="labs-pick-chip${state.sourceUrl === url ? " is-active" : ""}" data-lab-pick-url="${escapeHtml(url)}" data-lab-pick-name="${escapeHtml(file.name || "我的素材")}" data-lab-pick-id="${escapeHtml(file.id)}">
                  <img src="${escapeHtml(url)}" alt=""><span>${escapeHtml((file.name || "素材").slice(0, 10))}</span>
                </button>`;
              }).join("")}
            </div>
          </div>
        </header>

        <div class="labs-cat-bar row-between">
          <div class="labs-pill-row" role="tablist" aria-label="玩法分类筛选">
            ${LAB_CATEGORIES.map(cat => {
              const count = cat.id === "all" ? LAB_ITEMS.length : LAB_ITEMS.filter(x => (x.category || "commercial") === cat.id).length;
              return `<button type="button" class="btn btn-secondary labs-cat-pill" data-lab-cat="${cat.id}" aria-pressed="${state.labCategory === cat.id}">${escapeHtml(cat.label)} <span>${count}</span></button>`;
            }).join("")}
          </div>
          <span class="meta">共 ${LAB_ITEMS.length} 个独立创意实验室 · 支持图片拖入、高清缩放与 MP4 视频直出</span>
        </div>

        <nav class="labs-switcher" aria-label="选择特色玩法">
          ${visibleLabs.map(item => `
            <button type="button" class="card labs-tab${state.activeLab === item.id ? " is-active" : ""}" data-lab-switch="${item.id}" aria-pressed="${state.activeLab === item.id}">
              <div class="row-between"><span class="labs-badge">${escapeHtml(item.badge)}</span><span class="labs-tab-arrow" aria-hidden="true">→</span></div>
              <strong>${escapeHtml(item.title)}</strong>
              <p class="meta">${escapeHtml(item.desc)}</p>
            </button>`).join("")}
        </nav>
        </div>

        <div id="labs-stage-host" class="labs-stage-host"></div>
      </section>
    `;
  }

  let activeExternalUnmount = null;

  function renderStage() {
    if (!mountedRoot) return;
    const host = mountedRoot.querySelector("#labs-stage-host");
    if (!host) return;
    if (typeof activeExternalUnmount === "function") {
      try { activeExternalUnmount(); } catch {}
      activeExternalUnmount = null;
    }

    const extMod = EXTERNAL_MODULES.get(state.activeLab);
    if (extMod && typeof extMod.render === "function") {
      extMod.render(host, coreApi);
      if (typeof extMod.unmount === "function") activeExternalUnmount = extMod.unmount;
      return;
    }

    /* -------------------- 玩法 1：18 款 AI 全套 IP / 销售物料 -------------------- */
    if (state.activeLab === "ip-kit") {
      const model = getSelectedModel();
      const totalUnits = Number(model?.price || 0) * state.ipSelected.length;
      const visibleScenes = state.ipCategory === "全部"
        ? IP_SCENES
        : IP_SCENES.filter(s => s.cat === state.ipCategory);

      host.innerHTML = `
        <section class="card labs-workspace labs-ip-layout">
          <div class="row-between" style="flex-wrap:wrap;gap:12px">
            <div>
              <h2>AI 全套 IP / 商业销售物料矩阵（18 款高频场景）</h2>
              <p class="meta">自由勾选任意销售与宣传物料批量并发生成，每张生成图均支持点击放大滚轮查看、高清下载及一键送入 3D 样机录屏。</p>
            </div>
            <div class="row" style="flex-wrap:wrap">
              ${renderModelSelectHtml()}
              <button type="button" class="btn btn-primary" data-ip-generate ${state.ipBusy || !state.ipSelected.length ? "disabled" : ""}>
                ${state.ipBusy ? "AI 正在批量棚拍中…" : `✨ 批量生成已选 ${state.ipSelected.length} 张${totalUnits ? `（约 ${formatPoints(totalUnits)} 积分）` : ""}`}
              </button>
            </div>
          </div>

          <div class="labs-ip-controls-2">
            <div class="stack" style="gap:8px">
              <label class="field">品牌 / IP 名称（将真实印制在物料上）<input class="input" type="text" value="${escapeHtml(state.ipBrand)}" data-ip-brand></label>
              <div class="stack" style="gap:5px">
                <span style="font-size:12.5px;color:var(--muted)">自定义画面与氛围补充提示词（可填配色、季节、材质、背景细节）</span>
                <div class="labs-prompt-polish-row">
                  <input class="input" type="text" placeholder="例如：温暖圣诞雪景氛围、丝绒红金礼盒质感、柔和丁达尔逆光…" value="${escapeHtml(state.ipExtraPrompt)}" data-ip-extra>
                  <button type="button" class="btn btn-secondary labs-mini-btn" data-ip-polish>✨ AI 优化提示词</button>
                </div>
              </div>
            </div>
            <div class="stack">
              <span style="font-size:13px;color:var(--muted)">商业摄影风格基调</span>
              <div class="labs-pill-row">
                ${IP_STYLES.map(st => `<button type="button" class="btn btn-secondary" data-ip-style="${st.id}" aria-pressed="${state.ipStyle === st.id}">${escapeHtml(st.name)}</button>`).join("")}
              </div>
            </div>
          </div>

          <div class="row-between" style="flex-wrap:wrap;gap:10px">
            <div class="labs-pill-row">
              ${IP_CATEGORIES.map(cat => `<button type="button" class="btn btn-secondary" data-ip-cat="${cat}" aria-pressed="${state.ipCategory === cat}">${cat}</button>`).join("")}
            </div>
              <div class="row">
              <button type="button" class="btn btn-secondary labs-mini-btn" data-ip-select-unbuilt>✨ 一键勾选未生图</button>
              <button type="button" class="btn btn-secondary labs-mini-btn" data-ip-zip-all>📦 打包下载已生图 (ZIP)</button>
              <button type="button" class="btn btn-ghost labs-mini-btn" data-ip-select-vis>全选当前分类</button>
              <button type="button" class="btn btn-ghost labs-mini-btn" data-ip-clear-sel>清空勾选</button>
              <button type="button" class="btn btn-ghost labs-mini-btn" data-clear-outputs="ip-kit">🗑 一键清空已生图</button>
            </div>
          </div>

          ${state.ipStatus ? `<p class="meta labs-banner-note">${escapeHtml(state.ipStatus)}</p>` : ""}

          <div class="labs-ip-ai-grid">
            ${visibleScenes.map(scene => {
              const checked = state.ipSelected.includes(scene.id);
              const res = state.ipResults[scene.id];
              return `
                <article class="labs-ip-card${checked ? " is-picked" : ""}">
                  <div class="row-between">
                    <label class="labs-check">
                      <input type="checkbox" ${checked ? "checked" : ""} data-ip-toggle="${scene.id}">
                      <strong>${escapeHtml(scene.title)}</strong>
                    </label>
                    <span class="labs-cat-tag">${escapeHtml(scene.cat)}</span>
                  </div>
                  <div class="labs-ip-ai-preview">
                    ${res?.status === "running"
                      ? renderGeneratingOverlay(res.startAt || performance.now(), "AI 商业棚拍渲染中")
                      : res?.url
                        ? `<img src="${escapeHtml(res.url)}" alt="${escapeHtml(scene.title)}" class="labs-zoomable" data-zoom-url="${escapeHtml(res.url)}" data-zoom-name="${escapeHtml(state.ipBrand + '-' + scene.title)}" title="点击放大查看高清大图">`
                        : `<div class="labs-ip-placeholder"><span>${escapeHtml(scene.desc)}</span>${res?.error ? `<small style="color:#ff9c92">${escapeHtml(res.error)}</small>` : ""}</div>`}
                  </div>
                  <div class="labs-ip-card-foot row-between">
                    <button type="button" class="btn btn-ghost" data-ip-one="${scene.id}" ${state.ipBusy ? "disabled" : ""}>${res?.url ? "重新生成" : "单张生成"}</button>
                    <div class="row">
                      ${res?.url ? `
                        <button type="button" class="btn btn-ghost" data-zoom-url="${escapeHtml(res.url)}" data-zoom-name="${escapeHtml(state.ipBrand + '-' + scene.title)}">放大</button>
                        <button type="button" class="btn btn-ghost" data-ip-3d="${scene.id}">3D 录屏</button>
                        <a class="btn btn-secondary" href="${escapeHtml(res.url)}/download" download>下载</a>` : ""}
                    </div>
                  </div>
                </article>`;
            }).join("")}
          </div>
        </section>`;

      bindModelSelect(host);
      bindZoomTriggers(host);
      host.querySelector("[data-ip-brand]")?.addEventListener("input", e => { state.ipBrand = e.target.value; });
      host.querySelector("[data-ip-extra]")?.addEventListener("input", e => { state.ipExtraPrompt = e.target.value; });
      host.querySelector("[data-ip-polish]")?.addEventListener("click", async ev => {
        const btn = ev.currentTarget;
        const styleObj = IP_STYLES.find(s => s.id === state.ipStyle) || IP_STYLES[0];
        const seed = state.ipExtraPrompt.trim() || `${state.ipBrand || "品牌"} ${styleObj.name} 商业周边与棚拍大片`;
        btn.disabled = true;
        btn.textContent = "AI 优化中…";
        try {
          const out = await polishPrompt({prompt: seed, scene: "IP 周边与商业物料摄影"});
          if (out.prompt) {
            state.ipExtraPrompt = out.prompt;
            const inp = host.querySelector("[data-ip-extra]");
            if (inp) inp.value = out.prompt;
            state.ipStatus = `✨ 已优化补充提示词：${out.tips || "可直接用于批量棚拍！"}`;
            renderStage();
          }
        } catch (err) {
          state.ipStatus = "提示词优化提示：" + (err?.message || "请先配置语言模型");
          renderStage();
        } finally {
          btn.disabled = false;
          btn.textContent = "✨ AI 优化提示词";
        }
      });
      host.querySelectorAll("[data-ip-style]").forEach(btn => {
        btn.addEventListener("click", () => {
          state.ipStyle = btn.dataset.ipStyle;
          host.querySelectorAll("[data-ip-style]").forEach(el => el.setAttribute("aria-pressed", String(el === btn)));
        });
      });
      host.querySelectorAll("[data-ip-cat]").forEach(btn => {
        btn.addEventListener("click", () => { state.ipCategory = btn.dataset.ipCat; renderStage(); });
      });
      host.querySelector("[data-ip-select-unbuilt]")?.addEventListener("click", () => {
        state.ipSelected = visibleScenes
          .filter(s => !state.ipResults[s.id]?.url)
          .map(s => s.id);
        renderStage();
      });
      host.querySelector("[data-ip-zip-all]")?.addEventListener("click", async btnEv => {
        const btn = btnEv.currentTarget;
        const entries = IP_SCENES
          .map((sc, idx) => ({sc, idx, url: state.ipResults[sc.id]?.url}))
          .filter(x => x.url)
          .map(x => ({url: x.url, name: `${String(x.idx + 1).padStart(2, "0")}-${sanitizeName(state.ipBrand)}-${x.sc.title}`}));
        if (!entries.length) {
          state.ipStatus = "当前还没有已生成的物料图片，请先勾选并生成。";
          renderStage();
          return;
        }
        btn.disabled = true;
        try {
          const stamp = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14);
          const cnt = await downloadUrlsAsZip(entries, `${sanitizeName(state.ipBrand)}-全套IP物料-${stamp}.zip`, msg => {
            btn.textContent = msg;
          });
          state.ipStatus = `📦 已将 ${cnt} 张高清 IP 物料打包为 ZIP 下载到本地！`;
        } catch (err) {
          state.ipStatus = "打包下载提示：" + (err?.message || "打包失败");
        } finally {
          renderStage();
        }
      });
      host.querySelector("[data-ip-select-vis]")?.addEventListener("click", () => {
        visibleScenes.forEach(s => { if (!state.ipSelected.includes(s.id)) state.ipSelected.push(s.id); });
        renderStage();
      });
      host.querySelector("[data-ip-clear-sel]")?.addEventListener("click", () => { state.ipSelected = []; renderStage(); });
      host.querySelectorAll("[data-ip-toggle]").forEach(chk => {
        chk.addEventListener("change", () => {
          const id = chk.dataset.ipToggle;
          if (chk.checked) { if (!state.ipSelected.includes(id)) state.ipSelected.push(id); }
          else state.ipSelected = state.ipSelected.filter(x => x !== id);
          renderStage();
        });
      });
      host.querySelectorAll("[data-ip-3d]").forEach(btn => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute("data-ip-3d");
          const res = state.ipResults[id];
          const meta = IP_SCENES.find(s => s.id === id);
          if (res?.url) window.Studio3D?.openMockup?.({url: res.url, title: `${state.ipBrand}-${meta?.title || id}.png`, preset: meta?.preset || "frame"});
        });
      });

      const runIpScenes = async sceneIds => {
        if (state.ipBusy || !sceneIds.length) return;
        const selectedModel = getSelectedModel();
        const style = (IP_STYLES.find(s => s.id === state.ipStyle) || IP_STYLES[0]).text;
        const extra = state.ipExtraPrompt.trim();
        const brand = state.ipBrand || "风沙";
        state.ipBusy = true;
        state.ipStatus = `正在准备主视觉参考图并提交 ${sceneIds.length} 组 AI 商业棚拍任务…`;
        const startNow = performance.now();
        sceneIds.forEach(id => { state.ipResults[id] = {status: "running", startAt: startNow, url: state.ipResults[id]?.url || ""}; });
        renderStage();
        try {
          const sourceUrl = state.sourceUrl;
          const refId = await ensureImageUploadedToAsset(sourceUrl, state.sourceName, state.sourceAssetId);
          if (sourceUrl === state.sourceUrl) state.sourceAssetId = refId;
          const items = sceneIds.map(id => {
            const scene = IP_SCENES.find(s => s.id === id);
            return {
              label: `IP物料-${scene.title}`,
              prompt: scene.prompt(brand, style) + (extra ? ` 额外画面与氛围要求：${extra}。` : ""),
              size: ["billboard", "popup-store", "turnaround"].includes(id) ? "1344x768" : "1024x1024",
              imageIds: [refId]
            };
          });
          const jobs = await submitAiImageJobs(items, {model: selectedModel, tool: "ip_kit"});
          await Promise.all(jobs.map(async (job, idx) => {
            const sid = sceneIds[idx];
            const out = await pollJobUntilDone(job.id);
            state.ipResults[sid] = out.ok
              ? {status: "succeeded", url: out.url}
              : {status: "failed", error: out.error, url: state.ipResults[sid]?.url || ""};
            persistLabsState();
            if (state.activeLab === "ip-kit") renderStage();
          }));
          const delivered = sceneIds.filter(id => state.ipResults[id]?.status === "succeeded").length;
          state.ipStatus = `本轮已交付 ${delivered} / ${sceneIds.length} 张。剩余任务可在「生成任务」核对。`;
        } catch (err) {
          state.ipStatus = "生成提示：" + (err?.message || "请先登录并确保积分充足");
          sceneIds.forEach(id => {
            if (state.ipResults[id]?.status === "running") state.ipResults[id] = {...state.ipResults[id], status: "failed", error: err?.message || "提交失败"};
          });
        } finally {
          state.ipBusy = false;
          if (state.activeLab === "ip-kit") renderStage();
        }
      };

      host.querySelector("[data-ip-generate]")?.addEventListener("click", () => runIpScenes([...state.ipSelected]));
      host.querySelectorAll("[data-ip-one]").forEach(btn => {
        btn.addEventListener("click", () => runIpScenes([btn.dataset.ipOne]));
      });
      return;
    }

    /* -------------------- 玩法 2：3D 可动关节人偶 · 姿态导演台 -------------------- */
    if (state.activeLab === "pose-director") {
      host.innerHTML = `
        <section class="card labs-workspace labs-split-layout">
          <div class="stack" style="gap:14px">
            <div class="labs-canvas-stage labs-pose-stage" data-pose-stage>
              <canvas id="labs-pose-canvas" class="labs-stage-canvas"></canvas>
              <span class="mockup-hint">拖动发光关节摆姿势 · 拖动空白处 360° 旋转机位 · 滚轮缩放景别</span>
            </div>
            ${state.poseBusy || state.poseResultUrl ? `
              <div class="card labs-result-panel">
                <div class="row-between" style="margin-bottom:10px">
                  <strong>AI 控姿实拍大片成品</strong>
                  ${state.poseResultUrl ? `<div class="row">
                    <button type="button" class="btn btn-ghost labs-mini-btn" data-zoom-url="${escapeHtml(state.poseResultUrl)}" data-zoom-name="3D控姿大片.png">放大查看</button>
                    <button type="button" class="btn btn-ghost labs-mini-btn" data-pose-3d>送入 3D 样机</button>
                    <a class="btn btn-secondary labs-mini-btn" href="${escapeHtml(state.poseResultUrl)}/download" download>下载高清图</a>
                    <button type="button" class="btn btn-ghost labs-mini-btn" data-clear-outputs="pose-director">🗑 清空</button>
                  </div>` : ""}
                </div>
                <div class="labs-result-img-box">
                  ${state.poseBusy
                    ? renderGeneratingOverlay(state.poseStartAt, "AI 正在按您的 3D 姿态与机位拍摄大片")
                    : `<img src="${escapeHtml(state.poseResultUrl)}" alt="3D控姿成品" class="labs-zoomable" data-zoom-url="${escapeHtml(state.poseResultUrl)}" data-zoom-name="3D控姿大片.png">`}
                </div>
              </div>` : ""}
          </div>

          <aside class="labs-side-panel stack">
            <h2>3D 可动人偶 · 姿态导演台</h2>
            <p class="meta">自由摆好 3D 人偶姿势与机位，系统自动把「3D 姿态骨架图 + 您的角色源图」一起发给 AI，精准拍出您要的动作与镜头。</p>
            ${renderModelSelectHtml()}

            <div class="stack">
              <strong style="font-size:13px">一键高定 Pose 预设（可继续手动微调关节）</strong>
              <div class="mockup-option-grid">
                ${Object.entries(POSE_PRESETS).map(([key, p]) => `
                  <button type="button" class="btn btn-secondary" data-pose-preset="${key}" aria-pressed="${state.posePreset === key}">${escapeHtml(p.name)}</button>
                `).join("")}
              </div>
            </div>

            <div class="stack">
              <strong style="font-size:13px">AI 拍摄背景场景</strong>
              <div class="mockup-option-grid">
                ${POSE_SCENES.map(s => `<button type="button" class="btn btn-secondary" data-pose-scene="${s.id}" aria-pressed="${state.poseScene === s.id}">${escapeHtml(s.name)}</button>`).join("")}
              </div>
              <input class="input" type="text" placeholder="或自定义背景（如：东京涉谷十字路口雪夜…）" value="${escapeHtml(state.poseCustomBg)}" data-pose-bg>
              <div class="labs-prompt-polish-row">
                <input class="input" type="text" placeholder="补充服饰/光影细节（选填，如：穿黑色风衣，电影逆光）" value="${escapeHtml(state.poseExtraPrompt)}" data-pose-extra>
                <button type="button" class="btn btn-secondary labs-mini-btn" data-pose-polish>✨ AI 优化</button>
              </div>
            </div>

            <div class="labs-export-group stack">
              ${asyncTasks.renderBar("pose")}
              <button type="button" class="btn btn-primary" data-pose-generate>
                ${(() => {
                  const cnt = asyncTasks.countRunning("pose");
                  return `✨ 按此 3D 姿势与机位生成大片${cnt ? `（后台 ${cnt} 项进行中 · 可继续并行）` : ""}`;
                })()}
              </button>
              <button type="button" class="btn btn-ghost" data-pose-reset-cam>重置 3D 机位视角</button>
              <p class="meta">${escapeHtml(state.poseStatus || "绿球为左侧肢体，金球为右侧肢体，拖动即可实时调整。")}</p>
            </div>
          </aside>
        </section>`;

      bindModelSelect(host);
      bindZoomTriggers(host);
      const canvas = host.querySelector("#labs-pose-canvas");
      let projCache = drawPoseMannequin(canvas, false);
      let dragJoint = "";
      let dragCam = false;
      let lastX = 0, lastY = 0;

      const getCanvasPos = e => {
        const r = canvas.getBoundingClientRect();
        return {
          x: ((e.clientX - r.left) / r.width) * canvas.width,
          y: ((e.clientY - r.top) / r.height) * canvas.height
        };
      };

      canvas.addEventListener("pointerdown", e => {
        const pt = getCanvasPos(e);
        let best = "", bestDist = 24;
        for (const [name, p] of Object.entries(projCache)) {
          const d = Math.hypot(p.x - pt.x, p.y - pt.y);
          if (d < bestDist) { bestDist = d; best = name; }
        }
        lastX = e.clientX;
        lastY = e.clientY;
        if (best) dragJoint = best;
        else dragCam = true;
        canvas.setPointerCapture(e.pointerId);
      });

      canvas.addEventListener("pointermove", e => {
        if (!dragJoint && !dragCam) return;
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        if (dragJoint) {
          const p = projCache[dragJoint];
          const scale = p?.scale || 220;
          const yaw = (state.poseCamYaw * Math.PI) / 180;
          const wx = (dx / scale) * Math.cos(yaw);
          const wz = -(dx / scale) * Math.sin(yaw);
          const wy = -dy / scale;
          state.poseJoints[dragJoint][0] += wx;
          state.poseJoints[dragJoint][1] += wy;
          state.poseJoints[dragJoint][2] += wz;
          projCache = drawPoseMannequin(canvas, false);
        } else if (dragCam) {
          state.poseCamYaw += dx * 0.55;
          state.poseCamPitch = Math.max(-40, Math.min(55, state.poseCamPitch + dy * 0.4));
          projCache = drawPoseMannequin(canvas, false);
        }
      });
      const endPoseDrag = () => { dragJoint = ""; dragCam = false; persistLabsState(); };
      canvas.addEventListener("pointerup", endPoseDrag);
      canvas.addEventListener("pointercancel", endPoseDrag);
      canvas.addEventListener("wheel", e => {
        e.preventDefault();
        state.poseCamZoom = Math.max(0.65, Math.min(1.6, state.poseCamZoom - Math.sign(e.deltaY) * 0.08));
        projCache = drawPoseMannequin(canvas, false);
        persistLabsState();
      }, {passive: false});

      host.querySelectorAll("[data-pose-preset]").forEach(btn => {
        btn.addEventListener("click", () => {
          state.posePreset = btn.dataset.posePreset;
          state.poseJoints = cloneJoints(POSE_PRESETS[state.posePreset].joints);
          host.querySelectorAll("[data-pose-preset]").forEach(el => el.setAttribute("aria-pressed", String(el === btn)));
          projCache = drawPoseMannequin(canvas, false);
        });
      });
      host.querySelectorAll("[data-pose-scene]").forEach(btn => {
        btn.addEventListener("click", () => {
          state.poseScene = btn.dataset.poseScene;
          host.querySelectorAll("[data-pose-scene]").forEach(el => el.setAttribute("aria-pressed", String(el === btn)));
        });
      });
      host.querySelector("[data-pose-bg]")?.addEventListener("input", e => { state.poseCustomBg = e.target.value; });
      host.querySelector("[data-pose-extra]")?.addEventListener("input", e => { state.poseExtraPrompt = e.target.value; });
      host.querySelector("[data-pose-polish]")?.addEventListener("click", async ev => {
        const btn = ev.currentTarget;
        const sceneObj = POSE_SCENES.find(s => s.id === state.poseScene) || POSE_SCENES[0];
        const seed = [state.poseCustomBg.trim() || sceneObj.name, state.poseExtraPrompt.trim()].filter(Boolean).join("，");
        btn.disabled = true; btn.textContent = "优化中…";
        try {
          const out = await polishPrompt({prompt: seed, scene: "3D 可动人偶控姿时尚大片"});
          if (out.prompt) {
            state.poseExtraPrompt = out.prompt;
            const inp = host.querySelector("[data-pose-extra]");
            if (inp) inp.value = out.prompt;
            state.poseStatus = "✨ 已优化造型与光影提示词，可直接生成大片！";
            renderStage();
          }
        } catch (err) {
          state.poseStatus = "优化提示：" + (err?.message || "请先配置语言模型");
          renderStage();
        } finally {
          btn.disabled = false; btn.textContent = "✨ AI 优化";
        }
      });
      host.querySelector("[data-pose-reset-cam]")?.addEventListener("click", () => {
        state.poseCamYaw = 18; state.poseCamPitch = 8; state.poseCamZoom = 1;
        projCache = drawPoseMannequin(canvas, false);
      });
      host.querySelector("[data-pose-3d]")?.addEventListener("click", () => {
        if (state.poseResultUrl) window.Studio3D?.openMockup?.({url: state.poseResultUrl, title: "3D控姿大片.png", preset: "frame"});
      });
      asyncTasks.bindBar(host, "pose", item => {
        state.poseResultUrl = item.url;
        renderStage();
      });
      host.querySelector("[data-pose-generate]")?.addEventListener("click", async () => {
        const off = document.createElement("canvas");
        drawPoseMannequin(off, true);
        const snapSourceUrl = state.sourceUrl;
        const snapSourceName = state.sourceName;
        const snapSourceId = state.sourceAssetId;
        const sceneObj = POSE_SCENES.find(s => s.id === state.poseScene) || POSE_SCENES[0];
        const bgText = state.poseCustomBg.trim() || sceneObj.text;
        const extra = state.poseExtraPrompt.trim();
        const snapPrompt = `使用第 1 张参考图的人物/角色外貌、五官与核心服饰特征作为唯一主角，并严格复刻第 2 张 3D 骨架参考图的全身肢体动作姿态、身体朝向、镜头俯仰角与景别构图。场景背景为：${bgText}。${extra ? extra + "。" : ""}不要在最终画面中出现任何骨架线条或网格，呈现 8K 商业时尚摄影大片质感，光影立体真实。`;

        const task = asyncTasks.start({labId: "pose", label: `3D控姿·${sceneObj.name || "大片"}`});
        state.poseStatus = "⚡ 已将 3D 控姿大片加入后台异步队列（可继续摆新姿势并行生成）…";
        renderStage();
        try {
          const [charId, poseId] = await Promise.all([
            ensureImageUploadedToAsset(snapSourceUrl, snapSourceName, snapSourceId),
            uploadCanvasToAsset(off, `pose-skeleton-${Date.now()}.png`)
          ]);
          if (state.sourceUrl === snapSourceUrl) state.sourceAssetId = charId;
          const jobs = await submitAiImageJobs([{
            label: "3D人偶控姿大片",
            prompt: snapPrompt,
            size: "1024x1024",
            imageIds: [charId, poseId]
          }]);
          const out = await pollJobUntilDone(jobs[0].id);
          if (!out.ok || !out.url) throw new Error(out.error || "生成失败");
          task.finish(out.url);
          state.poseResultUrl = out.url;
          persistLabsState();
          state.poseStatus = `✨ 控姿大片生成完成（耗时 ${task.item.elapsedSec}s），点击图片可滚轮放大查看！`;
        } catch (err) {
          const msg = err?.message || "请先登录并确保积分充足";
          task.fail(msg);
          state.poseStatus = "生成提示：" + msg;
        } finally {
          renderStage();
        }
      });
      return;
    }

    /* -------------------- 玩法 3：角色一致性工坊（表情包 Skill 策划 / 三视图 / 9 格可编辑电影分镜） -------------------- */
    if (state.activeLab === "character-studio") {
      const storyCount = state.charStoryCount === 4 ? 4 : 9;
      const activeFrames = state.charStoryFrames.slice(0, storyCount);

      host.innerHTML = `
        <section class="card labs-workspace labs-split-layout">
          <div class="stack" style="gap:14px">
            <div class="labs-canvas-stage">
              ${state.charBusy
                ? renderGeneratingOverlay(state.charStartAt, "AI 正在绘制角色一致性资产")
                : state.charResultUrl
                  ? `<img src="${escapeHtml(state.charResultUrl)}" alt="角色工坊成品" class="labs-stage-canvas labs-zoomable" data-zoom-url="${escapeHtml(state.charResultUrl)}" data-zoom-name="角色工坊成品.png" title="点击放大查看高清大图">`
                  : `<div class="labs-empty-stage">
                      <strong>选择右侧模式，AI 企划并生成高一致性角色资产</strong>
                      <p class="meta">支持内置「微信表情包设计 Skill」多轮策划（自动切 9 张单图）、角色三视图设定集与 9 格可编辑电影分镜。</p>
                    </div>`}
            </div>
            ${state.charSlices.length ? `
              <div class="card stack" style="padding:14px;gap:10px">
                <div class="row-between">
                  <strong>✨ 已自动切分 ${state.charSlices.length} 张独立高清单图（点击单张下载）</strong>
                  <button type="button" class="btn btn-primary labs-mini-btn" data-char-dl-all-slices>📦 打包下载全部 ${state.charSlices.length} 张 (ZIP)</button>
                </div>
                <div class="labs-slice-grid">
                  ${state.charSlices.map((src, i) => `
                    <button type="button" class="labs-slice-item" data-char-dl-slice="${i}" title="点击下载第 ${i + 1} 张">
                      <img src="${src}" alt="单图 ${i + 1}">
                      <span>#${i + 1} 下载</span>
                    </button>`).join("")}
                </div>
              </div>` : ""}
          </div>

          <aside class="labs-side-panel stack">
            <h2>角色一致性工坊</h2>
            <p class="meta">基于当前源图主角，内置「表情包设计 Skill」多轮策划与 9 格可编辑电影分镜，全程不崩脸。</p>
            ${renderModelSelectHtml()}

            <div class="stack">
              <strong style="font-size:13px">创作模式</strong>
              <div class="labs-pill-row">
                <button type="button" class="btn btn-secondary" data-char-mode="sticker" aria-pressed="${state.charMode === "sticker"}">表情包 9 宫格 (Skill)</button>
                <button type="button" class="btn btn-secondary" data-char-mode="turnaround" aria-pressed="${state.charMode === "turnaround"}">标准三视图设定</button>
                <button type="button" class="btn btn-secondary" data-char-mode="storyboard" aria-pressed="${state.charMode === "storyboard"}">9 格电影分镜</button>
              </div>
            </div>

            ${state.charMode === "sticker" ? `
              <div class="labs-skill-box stack">
                <div class="row-between">
                  <strong style="font-size:13px">🤖 微信表情包设计 Skill 策划师</strong>
                  <div class="row" style="gap:6px">
                    <span class="labs-badge">内置 Skill</span>
                    <button type="button" class="btn btn-ghost labs-mini-btn" data-sticker-expand title="放大为宽敞对话窗口">⛶ 放大沟通</button>
                  </div>
                </div>
                <div class="labs-skill-chat" data-sticker-chat>
                  ${state.charStickerChat.map(m => `
                    <div class="labs-chat-msg is-${m.role}">
                      <span>${escapeHtml(m.text)}</span>
                    </div>`).join("")}
                </div>
                ${state.charStickerSuggestions.length ? `
                  <div class="labs-pill-row">
                    ${state.charStickerSuggestions.map(s => `<button type="button" class="btn btn-ghost labs-mini-btn" data-sticker-suggest="${escapeHtml(s)}">${escapeHtml(s)}</button>`).join("")}
                  </div>` : ""}
                <div class="stack" style="gap:6px">
                  <textarea class="textarea labs-skill-textarea" rows="2" placeholder="输入想法（如：做套适合设计师/程序员的搞笑吐槽表情包，Enter 发送）…" data-sticker-input>${escapeHtml(state.charStickerInput)}</textarea>
                  <div class="row-between">
                    <button type="button" class="btn btn-ghost labs-mini-btn" data-sticker-force-plan ${state.charStickerPlanning ? "disabled" : ""}>直接让 Skill 出 9 格方案</button>
                    <button type="button" class="btn btn-primary labs-mini-btn" data-sticker-ask ${state.charStickerPlanning ? "disabled" : ""}>${state.charStickerPlanning ? "Skill 思考中…" : "发送沟通"}</button>
                  </div>
                </div>
              </div>

              <details class="mockup-fold" open>
                <summary>编辑 9 格表情文案与动作（已同步 Skill 方案）</summary>
                <div class="stack" style="margin-top:8px;gap:6px">
                  <label class="field">整体画风<input class="input" type="text" value="${escapeHtml(state.charStickerStyleNote)}" data-sticker-style></label>
                  <div class="labs-cell-editor-list">
                    ${state.charStickerCells.map((cell, idx) => `
                      <div class="labs-cell-row">
                        <span class="labs-cell-idx">${idx + 1}</span>
                        <input class="input" type="text" placeholder="短文案" value="${escapeHtml(cell.caption)}" data-sc-cap="${idx}">
                        <input class="input" type="text" placeholder="动作与表情" value="${escapeHtml(cell.action)}" data-sc-act="${idx}">
                      </div>`).join("")}
                  </div>
                </div>
              </details>` : ""}

            ${state.charMode === "storyboard" ? `
              <div class="stack" style="gap:8px">
                <div class="row-between">
                  <strong style="font-size:13px">分镜格数与剧情拆解</strong>
                  <div class="labs-pill-row">
                    <button type="button" class="btn btn-secondary" data-story-count="9" aria-pressed="${storyCount === 9}">9 格 (3×3)</button>
                    <button type="button" class="btn btn-secondary" data-story-count="4" aria-pressed="${storyCount === 4}">4 格 (2×2)</button>
                  </div>
                </div>
                <label class="field">一句话故事总纲
                  <textarea class="textarea" rows="2" data-char-story>${escapeHtml(state.charStoryPrompt)}</textarea>
                </label>
                <button type="button" class="btn btn-secondary" data-story-ai-split ${state.charStoryPlanning ? "disabled" : ""}>
                  ${state.charStoryPlanning ? "AI 导演正在拆解分镜…" : `✨ AI 自动拆解为 ${storyCount} 格电影分镜`}
                </button>
                <details class="mockup-fold" open>
                  <summary>逐格自定义修改 ${storyCount} 格分镜内容</summary>
                  <div class="labs-cell-editor-list" style="margin-top:8px">
                    ${activeFrames.map((f, idx) => `
                      <div class="labs-cell-row is-story">
                        <span class="labs-cell-idx">${idx + 1}</span>
                        <input class="input" type="text" placeholder="景别" value="${escapeHtml(f.shot)}" data-sf-shot="${idx}">
                        <input class="input" type="text" placeholder="画面与动作描述" value="${escapeHtml(f.desc)}" data-sf-desc="${idx}">
                      </div>`).join("")}
                  </div>
                </details>
              </div>` : ""}

            <div class="labs-export-group stack">
              ${asyncTasks.renderBar("character")}
              <button type="button" class="btn btn-primary" data-char-generate>
                ${(() => {
                  const cnt = asyncTasks.countRunning("character");
                  const base = state.charMode === "sticker" ? "✨ 按 9 格方案生成表情包并自动切图" : state.charMode === "storyboard" ? `✨ 生成 ${storyCount} 格电影分镜大片` : "✨ 生成标准三视图设定集";
                  return `${base}${cnt ? `（后台 ${cnt} 项进行中 · 可继续并行）` : ""}`;
                })()}
              </button>
              ${state.charResultUrl ? `<div class="row" style="flex-wrap:wrap">
                <button type="button" class="btn btn-ghost" data-zoom-url="${escapeHtml(state.charResultUrl)}" data-zoom-name="角色工坊成品.png">放大查看</button>
                <a class="btn btn-secondary" href="${escapeHtml(state.charResultUrl)}/download" download>下载整张高清图</a>
                <button type="button" class="btn btn-ghost" data-clear-outputs="character-studio">🗑 清空成图</button>
              </div>` : ""}
              <p class="meta">${escapeHtml(state.charStatus || "支持多轮沟通策划与逐格修改，生成后自动切分独立单图。")}</p>
            </div>
          </aside>
        </section>`;

      bindModelSelect(host);
      bindZoomTriggers(host);
      const chatBox = host.querySelector("[data-sticker-chat]");
      if (chatBox) chatBox.scrollTop = chatBox.scrollHeight;

      host.querySelectorAll("[data-char-mode]").forEach(btn => {
        btn.addEventListener("click", () => { state.charMode = btn.dataset.charMode; renderStage(); });
      });

      const openStickerChatModal = () => {
        let dlg = document.getElementById("labs-skill-dialog");
        if (!dlg) {
          dlg = document.createElement("dialog");
          dlg.id = "labs-skill-dialog";
          dlg.className = "labs-skill-dialog";
          document.body.appendChild(dlg);
        }
        const drawDlg = () => {
          dlg.innerHTML = `
            <div class="labs-skill-modal-shell">
              <header class="row-between labs-skill-modal-head">
                <div class="row"><strong>🤖 微信表情包设计 Skill · 沉浸策划室</strong><span class="labs-badge">内置 Skill</span></div>
                <button type="button" class="btn btn-ghost" data-dlg-close aria-label="关闭">×</button>
              </header>
              <div class="labs-skill-modal-body">
                <div class="labs-skill-modal-chat-col">
                  <div class="labs-skill-chat is-large" data-dlg-chat>
                    ${state.charStickerChat.map(m => `<div class="labs-chat-msg is-${m.role}"><span>${escapeHtml(m.text)}</span></div>`).join("")}
                  </div>
                  ${state.charStickerSuggestions.length ? `
                    <div class="labs-pill-row">
                      ${state.charStickerSuggestions.map(s => `<button type="button" class="btn btn-ghost labs-mini-btn" data-dlg-suggest="${escapeHtml(s)}">${escapeHtml(s)}</button>`).join("")}
                    </div>` : ""}
                  <textarea class="textarea" rows="3" placeholder="详细描述你的表情包角色人设、口头禅、风格或使用场景（Ctrl+Enter 或点发送）…" data-dlg-input>${escapeHtml(state.charStickerInput)}</textarea>
                  <div class="row-between">
                    <button type="button" class="btn btn-secondary" data-dlg-force ${state.charStickerPlanning ? "disabled" : ""}>直接生成完整 9 格方案</button>
                    <button type="button" class="btn btn-primary" data-dlg-send ${state.charStickerPlanning ? "disabled" : ""}>${state.charStickerPlanning ? "Skill 思考中…" : "发送沟通"}</button>
                  </div>
                </div>
                <aside class="labs-skill-modal-preview stack">
                  <strong style="font-size:13px">实时 9 格企划方案预览</strong>
                  <p class="meta" style="margin:0">画风：${escapeHtml(state.charStickerStyleNote)}</p>
                  <div class="labs-modal-cells">
                    ${state.charStickerCells.map((c, i) => `
                      <div class="labs-modal-cell">
                        <b>${i + 1}. ${escapeHtml(c.caption || "未命名")}</b>
                        <span>${escapeHtml(c.action || "")}</span>
                      </div>`).join("")}
                  </div>
                </aside>
              </div>
            </div>`;
          const box = dlg.querySelector("[data-dlg-chat]");
          if (box) box.scrollTop = box.scrollHeight;
          dlg.querySelector("[data-dlg-close]")?.addEventListener("click", () => dlg.close());
          const inp = dlg.querySelector("[data-dlg-input]");
          inp?.addEventListener("input", e => { state.charStickerInput = e.target.value; });
          inp?.addEventListener("keydown", async e => {
            if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
              e.preventDefault();
              await askStickerSkill(state.charStickerInput, false, drawDlg);
            }
          });
          dlg.querySelector("[data-dlg-send]")?.addEventListener("click", () => askStickerSkill(state.charStickerInput, false, drawDlg));
          dlg.querySelector("[data-dlg-force]")?.addEventListener("click", () => askStickerSkill(state.charStickerInput, true, drawDlg));
          dlg.querySelectorAll("[data-dlg-suggest]").forEach(btn => {
            btn.addEventListener("click", () => askStickerSkill(btn.dataset.dlgSuggest, false, drawDlg));
          });
        };
        drawDlg();
        if (!dlg.open) dlg.showModal();
      };

      // 表情包 Skill 对话与逐格编辑绑定
      const askStickerSkill = async (msgText, forcePlan = false, onUpdateDlg = null) => {
        const text = String(msgText || "").trim();
        if (state.charStickerPlanning || (!text && !forcePlan)) return;
        const finalMsg = text || "请按当前聊天内容直接给我出一套完整的 9 格表情包企划方案。";
        const history = state.charStickerChat.slice();
        state.charStickerChat.push({role: "user", text: finalMsg});
        state.charStickerInput = "";
        state.charStickerPlanning = true;
        renderStage();
        onUpdateDlg?.();
        try {
          const res = await fetchJson("labs/plan", "POST", {
            mode: "sticker",
            message: finalMsg,
            history: history.slice(-10),
            forcePlan
          });
          const plan = res?.plan || res;
          if (plan?.reply) state.charStickerChat.push({role: "ai", text: plan.reply});
          if (Array.isArray(plan?.suggestions) && plan.suggestions.length) {
            state.charStickerSuggestions = plan.suggestions;
          }
          if (plan?.styleNote) state.charStickerStyleNote = plan.styleNote;
          if (plan?.ready && Array.isArray(plan.cells) && plan.cells.length >= 9) {
            state.charStickerCells = plan.cells.slice(0, 9).map(c => ({caption: c.caption || "", action: c.action || ""}));
            state.charStatus = "✨ Skill 已生成完整 9 格表情包方案并填入下方，可直接微调或点击生图！";
          }
        } catch (err) {
          state.charStickerChat = history;
          state.charStickerInput = finalMsg;
          state.charStatus = "沟通暂未完成：" + (err?.message || "请确认已登录并配置文本模型");
          showQuickToast(state.charStatus);
        } finally {
          state.charStickerPlanning = false;
          persistLabsState();
          renderStage();
          onUpdateDlg?.();
        }
      };

      host.querySelector("[data-sticker-expand]")?.addEventListener("click", openStickerChatModal);
      const stInput = host.querySelector("[data-sticker-input]");
      stInput?.addEventListener("input", e => { state.charStickerInput = e.target.value; });
      stInput?.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); askStickerSkill(state.charStickerInput, false); } });
      host.querySelector("[data-sticker-ask]")?.addEventListener("click", () => askStickerSkill(state.charStickerInput, false));
      host.querySelector("[data-sticker-force-plan]")?.addEventListener("click", () => askStickerSkill(state.charStickerInput, true));
      host.querySelectorAll("[data-sticker-suggest]").forEach(btn => {
        btn.addEventListener("click", () => askStickerSkill(btn.dataset.stickerSuggest, false));
      });
      host.querySelector("[data-sticker-style]")?.addEventListener("input", e => { state.charStickerStyleNote = e.target.value; });
      host.querySelectorAll("[data-sc-cap]").forEach(inp => {
        inp.addEventListener("input", () => { state.charStickerCells[Number(inp.dataset.scCap)].caption = inp.value; });
      });
      host.querySelectorAll("[data-sc-act]").forEach(inp => {
        inp.addEventListener("input", () => { state.charStickerCells[Number(inp.dataset.scAct)].action = inp.value; });
      });

      // 电影分镜 9 格 / 4 格切换、AI 拆解与逐格修改
      host.querySelectorAll("[data-story-count]").forEach(btn => {
        btn.addEventListener("click", () => { state.charStoryCount = Number(btn.dataset.storyCount) || 9; renderStage(); });
      });
      host.querySelector("[data-char-story]")?.addEventListener("input", e => { state.charStoryPrompt = e.target.value; });
      host.querySelectorAll("[data-sf-shot]").forEach(inp => {
        inp.addEventListener("input", () => { state.charStoryFrames[Number(inp.dataset.sfShot)].shot = inp.value; });
      });
      host.querySelectorAll("[data-sf-desc]").forEach(inp => {
        inp.addEventListener("input", () => { state.charStoryFrames[Number(inp.dataset.sfDesc)].desc = inp.value; });
      });
      host.querySelector("[data-story-ai-split]")?.addEventListener("click", async () => {
        if (state.charStoryPlanning) return;
        state.charStoryPlanning = true;
        state.charStatus = `正在调用 AI 导演将剧情拆解为 ${storyCount} 格专业分镜…`;
        renderStage();
        try {
          const res = await fetchJson("labs/plan", "POST", {
            mode: "storyboard",
            message: state.charStoryPrompt || "主角开启一段奇幻冒险",
            count: storyCount
          });
          const plan = res?.plan || res;
          if (Array.isArray(plan?.frames) && plan.frames.length) {
            plan.frames.forEach((f, i) => {
              if (state.charStoryFrames[i]) state.charStoryFrames[i] = {shot: f.shot || "中景", desc: f.desc || ""};
            });
            state.charStatus = plan.reply || `✨ 已拆解为 ${plan.frames.length} 格电影分镜，可逐格修改后生图！`;
          }
        } catch (err) {
          state.charStatus = "分镜拆解提示：" + (err?.message || "请确认已登录并配置文本模型");
        } finally {
          state.charStoryPlanning = false;
          renderStage();
        }
      });

      host.querySelectorAll("[data-char-dl-slice]").forEach(btn => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.charDlSlice);
          if (state.charSlices[idx]) downloadDataUrl(state.charSlices[idx], `${sanitizeName(state.sourceName)}-${state.charMode === "sticker" ? "表情" : "分镜"}-${idx + 1}.png`);
        });
      });
      host.querySelector("[data-char-dl-all-slices]")?.addEventListener("click", async () => {
        if (!state.charSlices.length) return;
        const prefix = state.charMode === "sticker" ? "表情" : "分镜";
        const entries = state.charSlices.map((src, i) => ({
          url: src,
          name: `${String(i + 1).padStart(2, "0")}-${sanitizeName(state.sourceName)}-${prefix}.png`
        }));
        if (state.charResultUrl) entries.unshift({url: state.charResultUrl, name: `00-${sanitizeName(state.sourceName)}-整张大图`});
        const stamp = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14);
        try { await downloadUrlsAsZip(entries, `${sanitizeName(state.sourceName)}-${prefix}合集-${stamp}.zip`); }
        catch (error) { showQuickToast(error.message); }
      });

      asyncTasks.bindBar(host, "character", async item => {
        state.charResultUrl = item.url;
        if (item.meta?.shouldSlice) {
          try { state.charSlices = await sliceGrid3x3(item.url); } catch {}
        }
        renderStage();
      });

      host.querySelector("[data-char-generate]")?.addEventListener("click", async () => {
        const snapSourceUrl = state.sourceUrl;
        const snapSourceName = state.sourceName;
        const snapSourceId = state.sourceAssetId;
        const snapMode = state.charMode;
        const snapStoryCount = storyCount;
        let prompt = "", label = "", size = "1024x1024";
        if (snapMode === "sticker") {
          label = "微信表情包9宫格(Skill)";
          const cellLines = state.charStickerCells.map((c, i) => `第${i + 1}格：配字「${c.caption}」，动作与表情为${c.action}`).join("；");
          prompt = `严格遵循微信表情包设计规范：以参考图中的人物/IP 形象为唯一原型，绘制一套 3x3 严格等分对齐的 9 宫格微信表情包合集。画风要求：${state.charStickerStyleNote}。纯白干净背景，无多余分割黑框，每个格子内角色完整居中且互不越界，气泡中文短字清晰准确。9 格内容依次为：${cellLines}。角色五官、发型、服饰与配色 9 格 100% 严格一致。`;
        } else if (snapMode === "turnaround") {
          label = "角色标准三视图设定集";
          size = "1344x768";
          prompt = `专业级盲盒/动漫/游戏角色设计三视图设定集（Character Turnaround Sheet），干净高级浅灰摄影棚背景，横向均匀排布参考图角色的：正面全身视图、正侧面全身视图、背面全身视图，比例、服装结构、配色与五官 100% 严格统一，8K 工业概念设计图质感。`;
        } else {
          const gridText = snapStoryCount === 9 ? "3x3 九宫格" : "2x2 四宫格";
          label = `${snapStoryCount}格电影连环分镜`;
          size = "1024x1024";
          const frameLines = activeFrames.map((f, i) => `第${i + 1}格（${f.shot}）：${f.desc}`).join("；");
          prompt = `以参考图角色为绝对一致主角，绘制一张严格 ${gridText} 等分排布的电影级连环分镜大片（细微深色电影边框分隔，按从左到右、从上到下顺序演进）。${snapStoryCount} 格分镜内容严格如下：${frameLines}。好莱坞级电影光影、景深与色彩统一，主角外貌与服装在全部 ${snapStoryCount} 格中 100% 保持一致。`;
        }
        const shouldSlice = snapMode === "sticker" || (snapMode === "storyboard" && snapStoryCount === 9);
        const task = asyncTasks.start({labId: "character", label, meta: {shouldSlice}});
        state.charStatus = `⚡ 已将「${label}」加入后台异步队列（可继续改方案并行生成）…`;
        renderStage();
        try {
          const refId = await ensureImageUploadedToAsset(snapSourceUrl, snapSourceName, snapSourceId);
          if (state.sourceUrl === snapSourceUrl) state.sourceAssetId = refId;
          const jobs = await submitAiImageJobs([{label, prompt, size, imageIds: [refId]}]);
          const out = await pollJobUntilDone(jobs[0].id);
          if (!out.ok || !out.url) throw new Error(out.error || "生成失败");
          task.finish(out.url);
          state.charResultUrl = out.url;
          persistLabsState();
          if (shouldSlice) {
            state.charSlices = await sliceGrid3x3(out.url);
          }
          state.charStatus = `✨ 「${label}」生成完成（耗时 ${task.item.elapsedSec}s）！`;
        } catch (err) {
          const msg = err?.message || "请先登录并确保积分充足";
          task.fail(msg);
          state.charStatus = "生成提示：" + msg;
        } finally {
          renderStage();
        }
      });
      return;
    }

    /* -------------------- 玩法 4：3D 商业空间搭景台（内置 20 款可搜索可拖放游戏级道具库） -------------------- */
    if (state.activeLab === "stage-3d") {
      const selObj = state.stageObjects.find(o => o.id === state.stageSelectedId) || state.stageObjects[0];
      const q = state.stagePropSearch.trim().toLowerCase();
      const filteredProps = STAGE_PROP_LIBRARY.filter(p => {
        const catOk = state.stagePropCat === "全部" || p.cat === state.stagePropCat;
        const qOk = !q || (p.label + " " + p.tags + " " + p.cat).toLowerCase().includes(q);
        return catOk && qOk;
      });

      host.innerHTML = `
        <section class="card labs-workspace labs-split-layout labs-stage3d-shell${state.stageFullscreen ? " is-fullscreen" : ""}">
          <div class="stack labs-stage3d-main" style="gap:12px">
            <div class="labs-3d-toolbar row-between">
              <div class="labs-pill-row">
                <button type="button" class="btn btn-secondary" data-gizmo-mode="move" aria-pressed="${state.stageGizmoMode === "move"}" title="快捷键 W">✥ 移动 (W)</button>
                <button type="button" class="btn btn-secondary" data-gizmo-mode="rotate" aria-pressed="${state.stageGizmoMode === "rotate"}" title="快捷键 E">↻ 旋转 (E)</button>
                <button type="button" class="btn btn-secondary" data-gizmo-mode="scale" aria-pressed="${state.stageGizmoMode === "scale"}" title="快捷键 R">⤢ 缩放 (R)</button>
              </div>
              <div class="labs-pill-row">
                <button type="button" class="btn btn-secondary" data-stage-view="persp" aria-pressed="${state.stageView === "persp"}">透视</button>
                <button type="button" class="btn btn-secondary" data-stage-view="front" aria-pressed="${state.stageView === "front"}">正面</button>
                <button type="button" class="btn btn-secondary" data-stage-view="top" aria-pressed="${state.stageView === "top"}">俯视</button>
                <button type="button" class="btn btn-secondary" data-stage-view="side" aria-pressed="${state.stageView === "side"}">左侧</button>
              </div>
              <div class="labs-pill-row">
                <button type="button" class="btn btn-secondary" data-stage-rulers aria-pressed="${state.stageShowRulers}">标尺参考线</button>
                <button type="button" class="btn btn-secondary" data-stage-snap aria-pressed="${state.stageSnapGrid}">网格吸附</button>
                <button type="button" class="btn btn-ghost" data-stage-ground title="让当前道具稳稳落到地面">一键贴地</button>
                <button type="button" class="btn btn-primary" data-stage-fullscreen>${state.stageFullscreen ? "✕ 退出全屏 (Esc)" : "⛶ 放大全屏编辑"}</button>
              </div>
            </div>

            <div class="labs-canvas-stage labs-pose-stage" data-stage-dropzone>
              <canvas id="labs-stage3d-canvas" class="labs-stage-canvas"></canvas>
              <div class="labs-nudge-dock" aria-label="3D 方位步进操控盘">
                <div class="labs-nudge-group is-x">
                  <button type="button" data-nudge="x:-0.10" title="向左移动 (-X)">◀ X</button>
                  <button type="button" data-nudge="x:0.10" title="向右移动 (+X)">X ▶</button>
                </div>
                <div class="labs-nudge-group is-y">
                  <button type="button" data-nudge="y:0.10" title="向上抬升 (+Y)">▲ Y</button>
                  <button type="button" data-nudge="y:-0.10" title="向下降低 (-Y)">Y ▼</button>
                </div>
                <div class="labs-nudge-group is-z">
                  <button type="button" data-nudge="z:-0.15" title="向远景推远 (-Z)">↖ 远Z</button>
                  <button type="button" data-nudge="z:0.15" title="向前景拉近 (+Z)">近Z ↘</button>
                </div>
                <div class="labs-nudge-group is-rot">
                  <button type="button" data-nudge="rot:-15" title="逆时针旋转 15°">↺ 转</button>
                  <button type="button" data-nudge="rot:15" title="顺时针旋转 15°">转 ↻</button>
                </div>
                <div class="labs-nudge-group is-scale">
                  <button type="button" data-nudge="s:-0.1" title="缩小">－</button>
                  <button type="button" data-nudge="s:0.1" title="放大">＋</button>
                </div>
              </div>
            </div>

            <div class="card labs-prop-library stack">
              <div class="row-between" style="flex-wrap:wrap;gap:10px">
                <div>
                  <strong style="font-size:14px">🎮 3D 生活与展览道具素材库（${STAGE_PROP_LIBRARY.length} 款 · 点击或直接拖入上方画布）</strong>
                </div>
                <input class="input labs-prop-search" type="search" placeholder="搜索道具（如：沙发、咖啡、灯、展柜、镜、树、柱）…" value="${escapeHtml(state.stagePropSearch)}" data-st-prop-search>
              </div>
              <div class="labs-pill-row">
                ${STAGE_PROP_CATS.map(cat => `<button type="button" class="btn btn-secondary" data-st-prop-cat="${cat}" aria-pressed="${state.stagePropCat === cat}">${cat}</button>`).join("")}
              </div>
              <div class="labs-prop-grid">
                ${filteredProps.length ? filteredProps.map(prop => `
                  <button type="button" class="labs-prop-card" draggable="true" data-st-add-prop="${prop.type}" title="点击添加，或按住直接拖到上方 3D 画布">
                    <span class="labs-prop-icon" aria-hidden="true">${prop.icon}</span>
                    <b>${escapeHtml(prop.label)}</b>
                    <small>${escapeHtml(prop.cat)}</small>
                  </button>`).join("") : '<p class="meta" style="margin:6px 0">未找到匹配的道具，换个关键词试试。</p>'}
              </div>
            </div>

            ${!state.stageFullscreen && (state.stageBusy || state.stageResultUrl) ? `
              <div class="card labs-result-panel">
                <div class="row-between" style="margin-bottom:10px">
                  <strong>3D 构图白模 → AI 商业静物大片</strong>
                  ${state.stageResultUrl ? `<div class="row">
                    <button type="button" class="btn btn-ghost labs-mini-btn" data-zoom-url="${escapeHtml(state.stageResultUrl)}" data-zoom-name="3D搭景商业大片.png">放大查看</button>
                    <button type="button" class="btn btn-ghost labs-mini-btn" data-stage-3d>送入 3D 样机</button>
                    <a class="btn btn-secondary labs-mini-btn" href="${escapeHtml(state.stageResultUrl)}/download" download>下载高清图</a>
                    <button type="button" class="btn btn-ghost labs-mini-btn" data-clear-outputs="stage-3d">🗑 清空</button>
                  </div>` : ""}
                </div>
                <div class="labs-result-img-box">
                  ${state.stageBusy
                    ? renderGeneratingOverlay(state.stageStartAt, "AI 正在按您的 3D 空间构图实景渲染")
                    : `<img src="${escapeHtml(state.stageResultUrl)}" alt="3D搭景商业大片" class="labs-zoomable" data-zoom-url="${escapeHtml(state.stageResultUrl)}" data-zoom-name="3D搭景商业大片.png">`}
                </div>
              </div>` : ""}
          </div>

          <aside class="labs-side-panel stack">
            <h2>3D 商业空间搭景台</h2>
            <p class="meta">像商业摄影师一样在 3D 空间摆好展台、拱门、金属球与产品位置，AI 严格按你的空间透视渲染成价值数千元的商业大片。</p>
            ${renderModelSelectHtml()}

            <div class="stack">
              <strong style="font-size:13px">场景道具（点击选中调节）</strong>
              <div class="labs-pill-row">
                ${state.stageObjects.map(o => `<button type="button" class="btn btn-secondary" data-st-sel="${o.id}" aria-pressed="${state.stageSelectedId === o.id}">${escapeHtml(o.label)}</button>`).join("")}
              </div>
              <div class="row">
                <button type="button" class="btn btn-ghost labs-mini-btn" data-st-dup ${!selObj || selObj.type === "subject" ? "disabled" : ""}>⧉ 复制道具</button>
                ${selObj && selObj.type !== "subject" ? `<button type="button" class="btn btn-ghost labs-mini-btn" data-st-del>🗑 移除道具 (Del)</button>` : ""}
              </div>
            </div>

            ${selObj ? `
              <div class="stack" style="gap:7px">
                <label class="field"><span>左右 X (<b data-st-val="x">${selObj.x.toFixed(2)}</b>)</span><input type="range" min="-1.8" max="1.8" step="0.01" value="${selObj.x}" data-st-prop="x"></label>
                <label class="field"><span>高度 Y (<b data-st-val="y">${selObj.y.toFixed(2)}</b>)</span><input type="range" min="-0.95" max="1.3" step="0.01" value="${selObj.y}" data-st-prop="y"></label>
                <label class="field"><span>前后 Z (<b data-st-val="z">${selObj.z.toFixed(2)}</b>)</span><input type="range" min="-1.6" max="1.6" step="0.01" value="${selObj.z}" data-st-prop="z"></label>
                <label class="field"><span>尺寸大小 (<b data-st-val="s">${selObj.s.toFixed(2)}</b>)</span><input type="range" min="0.4" max="2.0" step="0.01" value="${selObj.s}" data-st-prop="s"></label>
                <label class="field"><span>旋转角度 (<b data-st-val="rot">${Math.round(selObj.rot || 0)}°</b>)</span><input type="range" min="-180" max="180" step="1" value="${Math.round(selObj.rot || 0)}" data-st-prop="rot"></label>
              </div>` : ""}

            <div class="stack">
              <strong style="font-size:13px">商业大片材质与光影风格</strong>
              <div class="mockup-option-grid">
                ${STAGE_STYLES.map(s => `<button type="button" class="btn btn-secondary" data-st-style="${s.id}" aria-pressed="${state.stageStyle === s.id}">${escapeHtml(s.name)}</button>`).join("")}
              </div>
              <div class="labs-prompt-polish-row">
                <input class="input" type="text" placeholder="补充材质细节（选填，如：水波纹反光台面、悬浮金粉）" value="${escapeHtml(state.stageCustomPrompt)}" data-st-prompt>
                <button type="button" class="btn btn-secondary labs-mini-btn" data-st-polish>✨ AI 优化</button>
              </div>
            </div>

            <div class="labs-export-group stack">
              ${asyncTasks.renderBar("stage-3d")}
              <button type="button" class="btn btn-primary" data-st-generate>
                ${(() => {
                  const cnt = asyncTasks.countRunning("stage-3d");
                  return `✨ 按此 3D 空间构图渲染商业大片${cnt ? `（后台 ${cnt} 项进行中 · 可继续并行）` : ""}`;
                })()}
              </button>
              ${state.stageFullscreen && state.stageResultUrl ? `
                <div class="row">
                  <button type="button" class="btn btn-secondary labs-mini-btn" data-zoom-url="${escapeHtml(state.stageResultUrl)}" data-zoom-name="3D搭景商业大片.png">🔍 查看刚生成的商业大片</button>
                </div>` : ""}
              <p class="meta">${escapeHtml(state.stageStatus || "支持点击底部彩色方向键精准移动，或直接拖拽红/绿/蓝坐标轴。")}</p>
            </div>
          </aside>
        </section>`;

      bindModelSelect(host);
      bindZoomTriggers(host);
      const canvas = host.querySelector("#labs-stage3d-canvas");
      let stageDraw = drawStage3D(canvas, false);

      let draggingObj = null;
      let dragAxis = ""; // "x" | "y" | "z" | "rot" | "free"
      let draggingCam = false;
      let lx = 0, ly = 0;

      const syncSliders = obj => {
        if (!obj) return;
        ["x", "y", "z", "s", "rot"].forEach(k => {
          const el = host.querySelector(`[data-st-prop="${k}"]`);
          if (el) el.value = String(obj[k] ?? 0);
          const valEl = host.querySelector(`[data-st-val="${k}"]`);
          if (valEl) valEl.textContent = k === "rot" ? `${Math.round(obj.rot || 0)}°` : Number(obj[k] ?? 0).toFixed(2);
        });
      };

      // 点击 & 长按连发 3D 方位步进操控盘（无需拖动也能精准沿任意方向移动）
      const applyNudge = spec => {
        const cur = state.stageObjects.find(o => o.id === state.stageSelectedId);
        if (!cur || !spec) return;
        const [prop, rawDelta] = spec.split(":");
        const delta = Number(rawDelta) || 0;
        if (prop === "x") cur.x = Math.max(-1.8, Math.min(1.8, Number((cur.x + delta).toFixed(2))));
        else if (prop === "y") cur.y = Math.max(-0.95, Math.min(1.3, Number((cur.y + delta).toFixed(2))));
        else if (prop === "z") cur.z = Math.max(-1.6, Math.min(1.6, Number((cur.z + delta).toFixed(2))));
        else if (prop === "s") cur.s = Math.max(0.4, Math.min(2.0, Number((cur.s + delta).toFixed(2))));
        else if (prop === "rot") cur.rot = Math.max(-180, Math.min(180, Math.round((cur.rot || 0) + delta)));
        state.stageActivePart = prop === "s" ? "x" : prop;
        syncSliders(cur);
        stageDraw = drawStage3D(canvas, false);
        persistLabsState();
      };

      let nudgeDelay = 0;
      let nudgeTimer = 0;
      const clearNudgeTimers = () => {
        if (nudgeDelay) { clearTimeout(nudgeDelay); nudgeDelay = 0; }
        if (nudgeTimer) { clearInterval(nudgeTimer); nudgeTimer = 0; }
      };
      const stopNudge = () => {
        clearNudgeTimers();
        if (state.stageActivePart) {
          state.stageActivePart = "";
          stageDraw = drawStage3D(canvas, false);
        }
      };
      activeExternalUnmount = clearNudgeTimers;
      host.querySelectorAll("[data-nudge]").forEach(btn => {
        btn.addEventListener("pointerdown", e => {
          e.preventDefault();
          clearNudgeTimers();
          applyNudge(btn.dataset.nudge);
          nudgeDelay = setTimeout(() => {
            nudgeTimer = setInterval(() => applyNudge(btn.dataset.nudge), 110);
          }, 260);
        });
        btn.addEventListener("pointerup", stopNudge);
        btn.addEventListener("pointerleave", stopNudge);
        btn.addEventListener("pointercancel", stopNudge);
      });

      const distToSegment = (px, py, x1, y1, x2, y2) => {
        const dx = x2 - x1, dy = y2 - y1;
        const len2 = dx * dx + dy * dy || 1;
        const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
        return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
      };

      const hitTestGizmo = (cx, cy) => {
        const g = stageDraw.gizmo;
        if (!g) return "";
        if (g.rotHandle && (Math.hypot(cx - g.rotHandle.x, cy - g.rotHandle.y) <= 22 || Math.abs(Math.hypot(cx - g.origin.x, cy - g.origin.y) - g.rotHandle.r) <= 10)) {
          return "rot";
        }
        const candidates = [];
        for (const key of ["x", "y", "z"]) {
          const ax = g[key];
          if (!ax) continue;
          const d = Math.min(
            Math.hypot(cx - ax.x, cy - ax.y),
            Math.hypot(cx - ax.bx, cy - ax.by),
            distToSegment(cx, cy, g.origin.x, g.origin.y, ax.x, ax.y)
          );
          candidates.push({key, d});
        }
        candidates.sort((a, b) => a.d - b.d);
        if (candidates[0] && candidates[0].d <= 20) return candidates[0].key;
        if (Math.hypot(cx - g.origin.x, cy - g.origin.y) <= 16) return "center";
        return "";
      };

      canvas.addEventListener("contextmenu", e => e.preventDefault());

      canvas.addEventListener("pointerdown", e => {
        const rect = canvas.getBoundingClientRect();
        const cx = ((e.clientX - rect.left) / rect.width) * canvas.width;
        const cy = ((e.clientY - rect.top) / rect.height) * canvas.height;
        lx = e.clientX;
        ly = e.clientY;
        dragAxis = "";

        // 右键拖动直接旋转 3D 空间视角（彻底不与左键移动道具冲突）
        if (e.button === 2) {
          draggingCam = true;
          canvas.setPointerCapture(e.pointerId);
          return;
        }

        // 1. 优先命中当前选中道具的 Gizmo 手柄
        const hitPart = hitTestGizmo(cx, cy);
        if (hitPart && stageDraw.gizmo) {
          draggingObj = stageDraw.gizmo.obj;
          dragAxis = hitPart;
          state.stageActivePart = hitPart;
          stageDraw = drawStage3D(canvas, false);
          canvas.setPointerCapture(e.pointerId);
          return;
        }

        // 2. 否则从前到后命中检测 3D 道具本体
        let hit = null;
        const list = stageDraw.items || [];
        for (let i = list.length - 1; i >= 0; i--) {
          const item = list[i];
          const hitR = Math.max(42, (item.obj.s || 1) * (item.p.scale * 0.36));
          if (Math.hypot(item.p.x - cx, item.p.y - cy) <= hitR) {
            hit = item;
            break;
          }
        }
        if (hit) {
          draggingObj = hit.obj;
          dragAxis = "center";
          state.stageActivePart = "center";
          if (state.stageSelectedId !== hit.obj.id) {
            state.stageSelectedId = hit.obj.id;
            host.querySelectorAll("[data-st-sel]").forEach(el => el.setAttribute("aria-pressed", String(el.dataset.stSel === hit.obj.id)));
            syncSliders(hit.obj);
          }
          stageDraw = drawStage3D(canvas, false);
        } else {
          draggingCam = true;
        }
        canvas.setPointerCapture(e.pointerId);
      });

      const snapVal = v => state.stageSnapGrid ? Math.round(v * 10) / 10 : v;

      canvas.addEventListener("pointermove", e => {
        const rect = canvas.getBoundingClientRect();
        const cx = ((e.clientX - rect.left) / rect.width) * canvas.width;
        const cy = ((e.clientY - rect.top) / rect.height) * canvas.height;

        // 悬停高亮检测：鼠标划过 XYZ 箭头/旋转环立即发光并切换抓取手型
        if (!draggingObj && !draggingCam) {
          const hov = hitTestGizmo(cx, cy);
          canvas.style.cursor = hov ? "grab" : "default";
          if (hov !== state.stageHoverPart) {
            state.stageHoverPart = hov;
            stageDraw = drawStage3D(canvas, false);
          }
          return;
        }

        const dx = e.clientX - lx;
        const dy = e.clientY - ly;
        lx = e.clientX;
        ly = e.clientY;
        canvas.style.cursor = "grabbing";

        if (draggingObj) {
          const g = stageDraw.gizmo;
          if (dragAxis === "rot" && g) {
            let deg = Math.round((Math.atan2(cx - g.origin.x, -(cy - g.origin.y)) * 180) / Math.PI);
            if (state.stageSnapGrid || e.shiftKey) deg = Math.round(deg / 15) * 15;
            draggingObj.rot = Math.max(-180, Math.min(180, deg));
          } else if ((dragAxis === "x" || dragAxis === "y" || dragAxis === "z") && g && g[dragAxis]) {
            const ax = g[dragAxis];
            const projectedDelta = (dx * ax.ux + dy * ax.uy) * 0.008;
            if (state.stageGizmoMode === "scale") {
              draggingObj.s = Math.max(0.4, Math.min(2.0, snapVal(draggingObj.s + projectedDelta)));
            } else {
              const limit = dragAxis === "y" ? [-0.95, 1.3] : [-1.8, 1.8];
              draggingObj[dragAxis] = Math.max(limit[0], Math.min(limit[1], snapVal(draggingObj[dragAxis] + projectedDelta)));
            }
          } else {
            const yaw = (state.stageYaw * Math.PI) / 180;
            const speed = 0.0055;
            if (state.stageView === "top") {
              // 俯视图模式：平面图直觉，直接拖 X 和 Z
              draggingObj.x = Math.max(-1.8, Math.min(1.8, snapVal(draggingObj.x + dx * speed)));
              draggingObj.z = Math.max(-1.8, Math.min(1.8, snapVal(draggingObj.z + dy * speed)));
            } else {
              draggingObj.x = Math.max(-1.8, Math.min(1.8, snapVal(draggingObj.x + dx * speed * Math.cos(yaw))));
              draggingObj.z = Math.max(-1.6, Math.min(1.6, snapVal(draggingObj.z - dx * speed * Math.sin(yaw))));
              draggingObj.y = Math.max(-0.95, Math.min(1.3, snapVal(draggingObj.y - dy * speed)));
            }
          }
          syncSliders(draggingObj);
          stageDraw = drawStage3D(canvas, false);
        } else if (draggingCam) {
          state.stageView = "persp";
          state.stageYaw += dx * 0.5;
          state.stagePitch = Math.max(-15, Math.min(82, state.stagePitch + dy * 0.35));
          stageDraw = drawStage3D(canvas, false);
        }
      });
      const endD = () => {
        if (draggingObj) persistLabsState();
        draggingObj = null;
        dragAxis = "";
        state.stageActivePart = "";
        draggingCam = false;
        canvas.style.cursor = "default";
        stageDraw = drawStage3D(canvas, false);
      };

      // 专业工具栏按钮绑定
      host.querySelectorAll("[data-gizmo-mode]").forEach(btn => {
        btn.addEventListener("click", () => {
          state.stageGizmoMode = btn.dataset.gizmoMode;
          renderStage();
        });
      });
      host.querySelectorAll("[data-stage-view]").forEach(btn => {
        btn.addEventListener("click", () => {
          const v = btn.dataset.stageView;
          state.stageView = v;
          if (v === "persp") { state.stageYaw = -22; state.stagePitch = 14; }
          else if (v === "front") { state.stageYaw = 0; state.stagePitch = 2; }
          else if (v === "top") { state.stageYaw = 0; state.stagePitch = 78; }
          else if (v === "side") { state.stageYaw = -90; state.stagePitch = 4; }
          renderStage();
        });
      });
      host.querySelector("[data-stage-rulers]")?.addEventListener("click", () => {
        state.stageShowRulers = !state.stageShowRulers;
        renderStage();
      });
      host.querySelector("[data-stage-snap]")?.addEventListener("click", () => {
        state.stageSnapGrid = !state.stageSnapGrid;
        renderStage();
      });
      host.querySelector("[data-stage-ground]")?.addEventListener("click", () => {
        const cur = state.stageObjects.find(o => o.id === state.stageSelectedId);
        if (!cur) return;
        cur.y = -0.65;
        persistLabsState();
        renderStage();
      });
      host.querySelector("[data-stage-fullscreen]")?.addEventListener("click", () => {
        state.stageFullscreen = !state.stageFullscreen;
        document.body.classList.toggle("labs-stage-fs-open", state.stageFullscreen);
        renderStage();
      });
      canvas.addEventListener("pointerup", endD);
      canvas.addEventListener("pointercancel", endD);
      canvas.addEventListener("wheel", e => {
        const cur = state.stageObjects.find(o => o.id === state.stageSelectedId);
        if (!cur) return;
        e.preventDefault();
        cur.s = Math.max(0.4, Math.min(1.8, cur.s - Math.sign(e.deltaY) * 0.06));
        syncSliders(cur);
        stageDraw = drawStage3D(canvas, false);
      }, {passive: false});

      host.querySelectorAll("[data-st-sel]").forEach(btn => {
        btn.addEventListener("click", () => { state.stageSelectedId = btn.dataset.stSel; renderStage(); });
      });
      host.querySelectorAll("[data-st-prop]").forEach(inp => {
        inp.addEventListener("input", () => {
          if (!selObj) return;
          selObj[inp.dataset.stProp] = Number(inp.value);
          syncSliders(selObj);
          stageDraw = drawStage3D(canvas, false);
        });
        inp.addEventListener("change", () => persistLabsState());
      });
      host.querySelector("[data-st-dup]")?.addEventListener("click", () => {
        if (!selObj || selObj.type === "subject") return;
        const copyId = `${selObj.type}-${Date.now()}`;
        state.stageObjects.push({
          ...selObj,
          id: copyId,
          x: Math.min(1.6, Number((selObj.x + 0.25).toFixed(2))),
          z: Math.min(1.4, Number((selObj.z + 0.15).toFixed(2)))
        });
        state.stageSelectedId = copyId;
        persistLabsState();
        renderStage();
      });
      const addPropToStage = (propType, dropX = null, dropY = null) => {
        const meta = STAGE_PROP_LIBRARY.find(p => p.type === propType);
        if (!meta) return;
        const id = `${meta.type}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
        let nx = (Math.random() - 0.5) * 1.4;
        let ny = -0.25;
        if (dropX !== null && dropY !== null) {
          nx = Math.max(-1.6, Math.min(1.6, (dropX - 0.5) * 3.0));
          ny = Math.max(-0.85, Math.min(1.1, (0.5 - dropY) * 2.2));
        }
        state.stageObjects.push({
          id, type: meta.type, label: meta.label,
          x: nx, y: ny, z: -0.25, s: 0.95, rot: 0, color: meta.color
        });
        state.stageSelectedId = id;
        persistLabsState();
        renderStage();
      };

      // 支持从道具库直接拖拽投放至 3D 画布落点
      const dropZone = host.querySelector("[data-stage-dropzone]");
      host.querySelectorAll("[data-st-add-prop]").forEach(btn => {
        btn.addEventListener("click", () => addPropToStage(btn.dataset.stAddProp));
        btn.addEventListener("dragstart", e => {
          e.dataTransfer?.setData("text/plain", btn.dataset.stAddProp);
        });
      });
      dropZone?.addEventListener("dragover", e => { e.preventDefault(); dropZone.classList.add("is-drop-hover"); });
      dropZone?.addEventListener("dragleave", () => dropZone.classList.remove("is-drop-hover"));
      dropZone?.addEventListener("drop", e => {
        e.preventDefault();
        dropZone.classList.remove("is-drop-hover");
        const pType = e.dataTransfer?.getData("text/plain");
        if (!pType) return;
        const r = canvas.getBoundingClientRect();
        const rx = r.width ? (e.clientX - r.left) / r.width : 0.5;
        const ry = r.height ? (e.clientY - r.top) / r.height : 0.5;
        addPropToStage(pType, rx, ry);
      });

      const searchEl = host.querySelector("[data-st-prop-search]");
      searchEl?.addEventListener("input", e => {
        state.stagePropSearch = e.target.value;
        const pos = searchEl.selectionStart;
        renderStage();
        const nextSearch = mountedRoot?.querySelector("[data-st-prop-search]");
        if (nextSearch) { nextSearch.focus(); nextSearch.setSelectionRange(pos, pos); }
      });
      host.querySelectorAll("[data-st-prop-cat]").forEach(btn => {
        btn.addEventListener("click", () => { state.stagePropCat = btn.dataset.stPropCat; renderStage(); });
      });

      host.querySelectorAll("[data-st-add]").forEach(btn => {
        btn.addEventListener("click", () => addPropToStage(btn.dataset.stAdd));
      });
      host.querySelector("[data-st-del]")?.addEventListener("click", () => {
        state.stageObjects = state.stageObjects.filter(o => o.id !== state.stageSelectedId);
        state.stageSelectedId = "subject";
        renderStage();
      });
      host.querySelectorAll("[data-st-style]").forEach(btn => {
        btn.addEventListener("click", () => {
          state.stageStyle = btn.dataset.stStyle;
          host.querySelectorAll("[data-st-style]").forEach(el => el.setAttribute("aria-pressed", String(el === btn)));
        });
      });
      host.querySelector("[data-st-prompt]")?.addEventListener("input", e => { state.stageCustomPrompt = e.target.value; });
      host.querySelector("[data-st-polish]")?.addEventListener("click", async ev => {
        const btn = ev.currentTarget;
        const stObj = STAGE_STYLES.find(s => s.id === state.stageStyle) || STAGE_STYLES[0];
        const seed = state.stageCustomPrompt.trim() || `${stObj.name} 商业静物空间布景材质与光影`;
        btn.disabled = true; btn.textContent = "优化中…";
        try {
          const out = await polishPrompt({prompt: seed, scene: "3D 商业空间搭景棚拍"});
          if (out.prompt) {
            state.stageCustomPrompt = out.prompt;
            const inp = host.querySelector("[data-st-prompt]");
            if (inp) inp.value = out.prompt;
            state.stageStatus = "✨ 已优化材质与光影提示词！";
            renderStage();
          }
        } catch (err) {
          state.stageStatus = "优化提示：" + (err?.message || "请先配置语言模型");
          renderStage();
        } finally {
          btn.disabled = false; btn.textContent = "✨ AI 优化";
        }
      });
      host.querySelector("[data-stage-3d]")?.addEventListener("click", () => {
        if (state.stageResultUrl) window.Studio3D?.openMockup?.({url: state.stageResultUrl, title: "3D搭景商业大片.png", preset: "frame"});
      });
      asyncTasks.bindBar(host, "stage-3d", item => {
        state.stageResultUrl = item.url;
        renderStage();
      });
      host.querySelector("[data-st-generate]")?.addEventListener("click", async () => {
        const off = document.createElement("canvas");
        const projected = drawStage3D(off, true).items || [];
        const snapSourceUrl = state.sourceUrl;
        const snapSourceName = state.sourceName;
        const snapSourceId = state.sourceAssetId;
        const stObj = STAGE_STYLES.find(s => s.id === state.stageStyle) || STAGE_STYLES[0];
        const extra = state.stageCustomPrompt.trim();

        const layoutSpecs = projected.map(({obj, p}) => {
          const xPct = Math.round((p.x / off.width) * 100);
          const yPct = Math.round((p.y / off.height) * 100);
          const hPos = xPct < 38 ? "画面左侧" : xPct > 62 ? "画面右侧" : "画面水平中央";
          const vPos = yPct < 38 ? "画面中上部" : yPct > 62 ? "画面中下部" : "画面垂直中部";
          const depthPos = p.z > 0.25 ? "前景" : p.z < -0.25 ? "后景" : "中景";
          const rotNote = Math.round(obj.rot || 0) !== 0 ? `，旋转角度${Math.round(obj.rot)}°` : "";
          return `「${obj.label}」精确位于${hPos}${vPos}（水平约${xPct}%、垂直约${yPct}%、${depthPos}，缩放比例${obj.s.toFixed(1)}${rotNote}）`;
        }).join("；");

        const snapPrompt = `严格锁定空间构图与像素级坐标：以第 2 张 3D 空间布局参考图作为绝对构图蓝图，严禁擅自把主体或任何道具移动回画面中央！每个元素的精确空间位置如下：${layoutSpecs}。将第 1 张参考图的主体角色/商品精准放置在「主视觉作品」所在的确切坐标与大小比例处，其他展台、拱门、金属球、立墙均严格保持在参考图对应的左右前后位置。整体美学风格：${stObj.text}。${extra ? extra + "。" : ""}去除所有辅助网格线，呈现顶级真实材质折射、焦散光影与 8K 商业广告大片质感。`;

        const task = asyncTasks.start({labId: "stage-3d", label: `3D搭景·${stObj.name || "大片"}`});
        state.stageStatus = "⚡ 已将 3D 搭景渲染加入后台异步队列（可继续调整镜头或摆道具并行渲染下一张）…";
        renderStage();
        try {
          const [srcId, stageId] = await Promise.all([
            ensureImageUploadedToAsset(snapSourceUrl, snapSourceName, snapSourceId),
            uploadCanvasToAsset(off, `stage3d-layout-${Date.now()}.png`)
          ]);
          if (state.sourceUrl === snapSourceUrl) state.sourceAssetId = srcId;
          const jobs = await submitAiImageJobs([{
            label: "3D商业空间搭景大片",
            prompt: snapPrompt,
            size: "1344x768",
            imageIds: [srcId, stageId]
          }]);
          const out = await pollJobUntilDone(jobs[0].id);
          if (!out.ok || !out.url) throw new Error(out.error || "渲染失败");
          task.finish(out.url);
          state.stageResultUrl = out.url;
          persistLabsState();
          state.stageStatus = `✨ 商业大片渲染完成（耗时 ${task.item.elapsedSec}s），点击图片可放大查看细节！`;
        } catch (err) {
          const msg = err?.message || "请先登录并确保积分充足";
          task.fail(msg);
          state.stageStatus = "渲染提示：" + msg;
        } finally {
          renderStage();
        }
      });
      return;
    }

    /* -------------------- 玩法 5：3D 样机影棚 Pro -------------------- */
    if (state.activeLab === "mockup-pro") {
      const presets = [
        {id: "frame", name: "悬浮画框", note: "自动适配原图宽高比，支持构图缩放居中"},
        {id: "standee", name: "商业展板", note: "线下展会与快闪店竖版铝合金展板"},
        {id: "laptop", name: "电脑屏幕", note: "超薄笔记本机身，汇报 PPT 与 UI 演示"},
        {id: "box", name: "精装礼盒", note: "六面立体包装盒，电商与 IP 盲盒必备"},
        {id: "phone", name: "全面屏手机", note: "钛金属旗舰机，小红书封面与移动端展示"},
        {id: "billboard", name: "户外巨幅大屏", note: "商业广场 LED 广告大屏，支持 AI 实景背景"}
      ];
      host.innerHTML = `
        <section class="card labs-workspace stack">
          <div class="row-between" style="flex-wrap:wrap;gap:12px">
            <div>
              <h2>3D 样机影棚 Pro（构图微调 × 8 款光影 × AI 实景背景 × MP4 录屏）</h2>
              <p class="meta">支持在影棚内自由调节图片大小与居中位置、切换 8 款炫酷光影氛围、用 AI 一键生成实景展厅背景，并导出高清 MP4 视频。</p>
            </div>
            <button type="button" class="btn btn-primary" data-open-3d-preset="frame">进入 3D 样机影棚</button>
          </div>
          <div class="labs-mockup-grid">
            ${presets.map(p => `
              <button type="button" class="labs-mockup-card" data-open-3d-preset="${p.id}">
                <strong>${escapeHtml(p.name)}</strong>
                <span class="meta">${escapeHtml(p.note)}</span>
                <span class="labs-mockup-cta">进入影棚 & 调构图 / AI 背景 / 录屏 →</span>
              </button>`).join("")}
          </div>
        </section>`;
      host.querySelectorAll("[data-open-3d-preset]").forEach(btn => {
        btn.addEventListener("click", () => {
          window.Studio3D?.openMockup?.({
            url: state.sourceUrl,
            title: state.sourceName,
            preset: btn.getAttribute("data-open-3d-preset") || "frame"
          });
        });
      });
    }
  }

  function bindModelSelect(host) {
    host.querySelector("[data-lab-model]")?.addEventListener("change", e => {
      state.selectedModelId = e.target.value;
      if (state.activeLab === "ip-kit") renderStage();
    });
  }

  function bindZoomTriggers(root) {
    root.querySelectorAll("[data-zoom-url]").forEach(el => {
      el.addEventListener("click", e => {
        e.stopPropagation();
        openLightbox(el.dataset.zoomUrl, el.dataset.zoomName || "高清大图");
      });
    });
    root.querySelectorAll("[data-clear-outputs]").forEach(btn => {
      btn.addEventListener("click", () => clearGeneratedOutputs(btn.dataset.clearOutputs || "all"));
    });
  }

  function updateSourceUi(root) {
    const thumbs = root.querySelectorAll("[data-lab-source-thumb], [data-lab-source-thumb-mini]");
    const nameEl = root.querySelector("[data-lab-source-name]");
    thumbs.forEach(thumb => {
      thumb.src = state.sourceUrl;
      thumb.dataset.zoomUrl = state.sourceUrl;
      thumb.dataset.zoomName = state.sourceName;
      thumb.title = `当前主源图：${state.sourceName}`;
    });
    if (nameEl) nameEl.textContent = state.sourceName;
    root.querySelectorAll("[data-lab-pick-url]").forEach(el => {
      el.classList.toggle("is-active", el.dataset.labPickUrl === state.sourceUrl);
    });
  }

  let sourceChange = 0;
  async function applyNewSource(url, name, assetId = "") {
    const change = ++sourceChange;
    let img;
    try { img = await loadImg(url); }
    catch {
      if (change === sourceChange) showQuickToast("图片无法读取，请重新选图。");
      return null;
    }
    if (change !== sourceChange) return null;
    state.sourceUrl = url;
    state.sourceName = name || "作品";
    state.sourceAssetId = assetId || "";
    if (mountedRoot) updateSourceUi(mountedRoot);
    state.img = img;
    renderStage();
    persistLabsState();
    return img;
  }

  function bind(root) {
    mountedRoot = root;
    localSections ||= snapshotSections();
    root.querySelector("[data-labs-use-draft]")?.addEventListener("click", () => {
      flushPersistLabsState();
      try {
        for (const id of conflictingSections) {
          const key = STORAGE_KEY + ":" + id;
          localStorage.setItem(key, localSections[id]);
          loadedSections.set(id, localSections[id]);
          sessionStorage.removeItem(key + ":tab");
          conflictingSections.delete(id);
        }
        root.querySelector("[data-labs-conflict]").hidden = true;
      } catch { showQuickToast("保存失败，本页冲突草稿仍可继续使用。"); }
    });
    startTickLoop();
    bindZoomTriggers(root);
    const page = root.querySelector(".labs-page");
    for (const event of ["input", "change", "click"]) page?.addEventListener(event, () => persistLabsState());

    root.querySelectorAll("[data-zip-all-page]").forEach(zipBtn => {
      zipBtn.addEventListener("click", async ev => {
        const btn = ev.currentTarget;
        const origText = btn.textContent;
        const entries = collectAllPageGeneratedImages();
        if (!entries.length) {
          btn.textContent = "暂无已生图";
          setTimeout(() => { btn.textContent = origText; }, 1800);
          return;
        }
        btn.disabled = true;
        try {
          const stamp = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14);
          const cnt = await downloadUrlsAsZip(entries, `创意玩法全套成图-${stamp}.zip`, msg => { btn.textContent = msg; });
          btn.textContent = `已打包 ${cnt} 张 ✓`;
          setTimeout(() => { btn.textContent = origText; btn.disabled = false; }, 2200);
        } catch (error) {
          showQuickToast(error.message);
          btn.textContent = origText;
          btn.disabled = false;
        }
      });
    });

    const importLocalImageFile = async file => {
      if (!file || !String(file.type || "").startsWith("image/")) return null;
      const objectUrl = URL.createObjectURL(file);
      const previousUrl = state.localObjectUrl;
      const fileName = file.name || "本地上传作品.png";
      const img = await applyNewSource(objectUrl, fileName, "");
      if (!img) { URL.revokeObjectURL(objectUrl); return null; }
      const change = sourceChange;
      state.localObjectUrl = objectUrl;
      if (previousUrl) URL.revokeObjectURL(previousUrl);
      let finalUrl = objectUrl;
      let finalId = "";
      if (state.img) {
        try {
          const c = document.createElement("canvas");
          const s = Math.min(1, 960 / Math.max(state.img.naturalWidth || 1, state.img.naturalHeight || 1));
          c.width = Math.max(64, Math.round((state.img.naturalWidth || 512) * s));
          c.height = Math.max(64, Math.round((state.img.naturalHeight || 512) * s));
          c.getContext("2d").drawImage(state.img, 0, 0, c.width, c.height);
          state.sourceUrl = c.toDataURL("image/jpeg", 0.86);
          finalUrl = state.sourceUrl;
          if (mountedRoot) updateSourceUi(mountedRoot);
          persistLabsState();
        } catch {}
      }
      try {
        const savedId = ownerId && await ensureImageUploadedToAsset(objectUrl, fileName, "");
        if (change !== sourceChange) return null;
        if (savedId) {
          state.sourceAssetId = savedId;
          state.sourceUrl = `/api/assets/${savedId}`;
          finalUrl = state.sourceUrl;
          finalId = savedId;
          if (mountedRoot) updateSourceUi(mountedRoot);
          persistLabsState();
        }
      } catch {
        if (change !== sourceChange) return null;
        showQuickToast("图片可在本页使用，保存到素材库失败。");
      }
      return {url: finalUrl, name: fileName, assetId: finalId};
    };

    coreApi.importLocalImageFile = importLocalImageFile;

    root.querySelectorAll("[data-open-asset-picker]").forEach(btn => {
      btn.addEventListener("click", () => {
        openAssetPickerModal({
          title: "选择当前主视觉 / 源图",
          onPick: item => {
            applyNewSource(item.url, item.name, item.assetId || "").then(() => persistLabsState());
          }
        });
      });
    });

    root.querySelectorAll("[data-lab-upload]").forEach(input => {
      input.addEventListener("change", async e => {
        const file = e.target.files?.[0];
        if (!file) return;
        e.target.value = "";
        await importLocalImageFile(file);
      });
    });

    const sourceDrop = root.querySelector("[data-lab-dropzone]");
    if (sourceDrop) {
      sourceDrop.addEventListener("dragover", e => { e.preventDefault(); sourceDrop.classList.add("is-drop-hover"); });
      sourceDrop.addEventListener("dragleave", () => sourceDrop.classList.remove("is-drop-hover"));
      sourceDrop.addEventListener("drop", async e => {
        e.preventDefault();
        sourceDrop.classList.remove("is-drop-hover");
        const file = e.dataTransfer?.files?.[0];
        if (file && String(file.type || "").startsWith("image/")) {
          await importLocalImageFile(file);
          return;
        }
        const draggedUrl = e.dataTransfer?.getData("text/uri-list") || e.dataTransfer?.getData("text/plain") || "";
        if (draggedUrl && (draggedUrl.startsWith("/api/assets/") || draggedUrl.startsWith("/frontend/") || draggedUrl.startsWith("data:image/"))) {
          const match = draggedUrl.match(/\/api\/assets\/([a-f0-9]{32})/);
          await applyNewSource(draggedUrl, "拖入图片", match ? match[1] : "");
          persistLabsState();
        }
      });
    }

    root.querySelectorAll("[data-lab-cat]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.labCategory = btn.dataset.labCat || "all";
        persistLabsState();
        const switcher = root.querySelector(".labs-switcher");
        const visibleLabs = state.labCategory === "all"
          ? LAB_ITEMS
          : LAB_ITEMS.filter(item => (item.category || "commercial") === state.labCategory);
        root.querySelectorAll("[data-lab-cat]").forEach(el => el.setAttribute("aria-pressed", String(el === btn)));
        if (switcher) {
          switcher.innerHTML = visibleLabs.map(item => `
            <button type="button" class="card labs-tab${state.activeLab === item.id ? " is-active" : ""}" data-lab-switch="${item.id}" aria-pressed="${state.activeLab === item.id}">
              <div class="row-between"><span class="labs-badge">${escapeHtml(item.badge)}</span><span class="labs-tab-arrow" aria-hidden="true">→</span></div>
              <strong>${escapeHtml(item.title)}</strong>
              <p class="meta">${escapeHtml(item.desc)}</p>
            </button>`).join("");
          bindLabSwitchers(root);
        }
      });
    });

    const headerWrap = root.querySelector("[data-lab-header-wrap]");
    const toggleHeaderBtn = root.querySelector("[data-lab-toggle-header]");
    const compactSelect = root.querySelector("[data-lab-compact-select]");
    const compactBadge = root.querySelector("[data-lab-compact-badge]");

    const syncHeaderCollapsedUi = () => {
      if (headerWrap) headerWrap.classList.toggle("is-collapsed", !!state.headerCollapsed);
      if (toggleHeaderBtn) {
        toggleHeaderBtn.setAttribute("aria-expanded", String(!state.headerCollapsed));
        toggleHeaderBtn.textContent = state.headerCollapsed
          ? `📋 展开全部 ${LAB_ITEMS.length} 玩法与源图栏`
          : "🔼 收起抬头（专注工作台）";
      }
    };

    const switchActiveLab = (labId, autoCollapse = false) => {
      if (!labId) return;
      if (state.stageFullscreen) {
        state.stageFullscreen = false;
        document.body.classList.remove("labs-stage-fs-open");
      }
      state.activeLab = labId;
      if (autoCollapse) state.headerCollapsed = true;
      persistLabsState();
      root.querySelectorAll("[data-lab-switch]").forEach(el => {
        const active = el.dataset.labSwitch === labId;
        el.classList.toggle("is-active", active);
        el.setAttribute("aria-pressed", String(active));
      });
      if (compactSelect) compactSelect.value = labId;
      const hit = LAB_ITEMS.find(x => x.id === labId);
      if (compactBadge && hit) compactBadge.textContent = hit.badge;
      syncHeaderCollapsedUi();
      renderStage();
    };

    toggleHeaderBtn?.addEventListener("click", () => {
      state.headerCollapsed = !state.headerCollapsed;
      persistLabsState();
      syncHeaderCollapsedUi();
    });

    compactSelect?.addEventListener("change", e => {
      switchActiveLab(e.target.value, false);
    });

    const bindLabSwitchers = container => {
      container.querySelectorAll("[data-lab-switch]").forEach(btn => {
        btn.addEventListener("click", () => {
          switchActiveLab(btn.dataset.labSwitch, true);
        });
      });
    };

    root.querySelectorAll("[data-lab-pick-url]").forEach(btn => {
      btn.addEventListener("click", () => {
        applyNewSource(btn.dataset.labPickUrl, btn.dataset.labPickName, btn.dataset.labPickId || "").then(() => persistLabsState());
      });
    });

    bindLabSwitchers(root);

    if (!stageKeyBound) {
      stageKeyBound = true;
      document.addEventListener("keydown", e => {
        if (!mountedRoot || state.activeLab !== "stage-3d") return;
        const tag = (e.target?.tagName || "").toUpperCase();
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.target?.isContentEditable) return;
        if (e.key === "Escape" && state.stageFullscreen) {
          e.preventDefault();
          state.stageFullscreen = false;
          document.body.classList.remove("labs-stage-fs-open");
          renderStage();
          return;
        }
        if (e.key === "w" || e.key === "W") { state.stageGizmoMode = "move"; renderStage(); return; }
        if (e.key === "e" || e.key === "E") { state.stageGizmoMode = "rotate"; renderStage(); return; }
        if (e.key === "r" || e.key === "R") { state.stageGizmoMode = "scale"; renderStage(); return; }
        const cur = state.stageObjects.find(o => o.id === state.stageSelectedId);
        if (!cur) return;
        if (e.key === "Delete" || e.key === "Backspace") {
          if (cur.type === "subject") return;
          e.preventDefault();
          state.stageObjects = state.stageObjects.filter(o => o.id !== cur.id);
          state.stageSelectedId = "subject";
          persistLabsState();
          renderStage();
        }
      });
    }

    const sourceAtBind = state.sourceUrl;
    const changeAtBind = sourceChange;
    const resultAtBind = state.charResultUrl;
    Promise.all([
      ensureCatalog(),
      state.img ? null : loadImg(sourceAtBind).then(img => {
        if (state.sourceUrl === sourceAtBind && sourceChange === changeAtBind) state.img = img;
      }).catch(() => {}),
      state.charResultUrl && !state.charSlices.length && (state.charMode === "sticker" || (state.charMode === "storyboard" && state.charStoryCount === 9))
        ? sliceGrid3x3(resultAtBind).then(list => { if (state.charResultUrl === resultAtBind) state.charSlices = list; }).catch(() => {})
        : Promise.resolve()
    ]).then(() => { if (page?.isConnected && sourceChange === changeAtBind) renderStage(); });
  }

  function unwrapPolishedPrompt(raw) {
    let text = String(raw || "").trim();
    if (text.startsWith("{") && text.includes('"prompt"')) {
      try {
        const inner = JSON.parse(text);
        if (inner && typeof inner.prompt === "string" && inner.prompt.trim()) {
          return inner.prompt.trim();
        }
      } catch {
        const m = text.match(/"prompt"\s*:\s*"([\s\S]*?)"\s*[,}]/);
        if (m && m[1]) return m[1].replace(/\\n/g, "\n").replace(/\\"/g, '"').trim();
      }
    }
    return text;
  }

  async function polishPrompt({prompt, scene = "创意视觉生图", imageId = ""}) {
    const payload = {mode: "prompt-polish", message: String(prompt || "").trim(), scene};
    if (imageId) payload.imageId = imageId;
    const res = await fetchStreamPlan(payload, {title: `✨ AI 优化提示词（${scene.slice(0, 12)}）`});
    const plan = res?.plan || res || {};
    return {prompt: unwrapPolishedPrompt(plan.prompt), tips: String(plan.tips || "").trim()};
  }

  function openAssetPickerModal({title = "从素材库与成品选图", onPick} = {}) {
    let dlg = document.getElementById("labs-asset-picker-dialog");
    if (!dlg) {
      dlg = document.createElement("dialog");
      dlg.id = "labs-asset-picker-dialog";
      dlg.className = "labs-asset-picker-dialog";
      document.body.appendChild(dlg);
    }
    let query = "";
    let tab = "all";
    const gatherItems = () => {
      const userAssets = (assetsProvider() || [])
        .filter(f => f && String(f.mime || "").startsWith("image/"))
        .map(f => ({url: `/api/assets/${encodeURIComponent(f.id)}`, name: f.name || "我的素材", assetId: f.id, group: "mine"}));
      const generated = collectAllPageGeneratedImages()
        .map(it => {
          const m = String(it.url || "").match(/\/api\/assets\/([a-f0-9]{32})/);
          return {url: it.url, name: it.name || "本页成品", assetId: m ? m[1] : "", group: "gen"};
        });
      const samples = BUILTIN_SAMPLES.map(s => ({url: s.url, name: s.name, assetId: "", group: "sample"}));
      return [...userAssets, ...generated, ...samples];
    };

    const draw = () => {
      const all = gatherItems();
      const q = query.trim().toLowerCase();
      const seen = new Set();
      const filtered = all.filter(it => {
        if (!it.url || seen.has(it.url) || (tab !== "all" && it.group !== tab) || !it.name.toLowerCase().includes(q)) return false;
        seen.add(it.url);
        return true;
      });
      const gridHtml = filtered.length ? filtered.map((it, idx) => `
        <button type="button" class="labs-picker-card" data-picker-idx="${idx}" title="${escapeHtml(it.name)}">
          <img src="${escapeHtml(it.url)}" alt="" loading="lazy">
          <span>${escapeHtml(it.name)}</span>
        </button>`).join("") : '<p class="meta">暂无匹配图片。</p>';
      let grid = dlg.querySelector(".labs-picker-grid");
      if (!grid) {
        dlg.innerHTML = `
        <div class="labs-picker-shell">
          <header class="labs-picker-head row-between">
            <strong>📂 ${escapeHtml(title)}</strong>
            <button type="button" class="btn btn-ghost" data-picker-close aria-label="关闭">×</button>
          </header>
          <div class="labs-picker-tools">
            <input class="input" type="search" placeholder="搜索图片名称…" value="${escapeHtml(query)}" data-picker-search>
            <div class="labs-pill-row">
              <button type="button" class="btn btn-secondary labs-mini-btn" data-picker-tab="all" aria-pressed="${tab === "all"}">全部 (${new Set(all.map(it => it.url)).size})</button>
              <button type="button" class="btn btn-secondary labs-mini-btn" data-picker-tab="mine" aria-pressed="${tab === "mine"}">我的素材</button>
              <button type="button" class="btn btn-secondary labs-mini-btn" data-picker-tab="gen" aria-pressed="${tab === "gen"}">本页成品</button>
              <button type="button" class="btn btn-secondary labs-mini-btn" data-picker-tab="sample" aria-pressed="${tab === "sample"}">内置样图</button>
            </div>
            <label class="btn btn-primary labs-mini-btn labs-upload-btn">
              本地上传
              <input type="file" accept="image/*" hidden data-picker-file>
            </label>
          </div>
          <div class="labs-picker-grid"></div>
        </div>`;
        grid = dlg.querySelector(".labs-picker-grid");
        dlg.querySelector("[data-picker-close]").onclick = () => dlg.close();
        dlg.querySelector("[data-picker-search]").oninput = e => { query = e.target.value; draw(); };
        dlg.querySelectorAll("[data-picker-tab]").forEach(btn => {
          btn.onclick = () => { tab = btn.dataset.pickerTab; draw(); };
        });
        dlg.querySelector("[data-picker-file]").onchange = async e => {
          const file = e.target.files?.[0];
          if (!file) return;
          dlg.close();
          const uploaded = await coreApi.importLocalImageFile(file);
          if (uploaded) onPick?.(uploaded);
        };
      }
      dlg.querySelectorAll("[data-picker-tab]").forEach(btn => {
        btn.setAttribute("aria-pressed", String(btn.dataset.pickerTab === tab));
      });
      grid.innerHTML = gridHtml;
      grid.onclick = e => {
        const btn = e.target.closest("[data-picker-idx]");
        if (!btn) return;
        dlg.close();
        onPick?.(filtered[Number(btn.dataset.pickerIdx)]);
      };
    };

    dlg.replaceChildren();
    draw();
    if (!dlg.open) dlg.showModal();
  }

  let pasteListenerBound = false;
  if (typeof document !== "undefined" && !pasteListenerBound) {
    pasteListenerBound = true;
    document.addEventListener("paste", async e => {
      if (!mountedRoot) return;
      const items = e.clipboardData?.items;
      if (!items) return;
      let imgFile = null;
      for (const item of items) {
        if (item.kind === "file" && String(item.type || "").startsWith("image/")) {
          imgFile = item.getAsFile();
          break;
        }
      }
      if (!imgFile) return;
      e.preventDefault();
      const activeMod = EXTERNAL_MODULES.get(state.activeLab);
      if (activeMod && typeof activeMod.onPasteImage === "function") {
        try {
          const handled = await activeMod.onPasteImage(imgFile);
          if (handled) return;
        } catch {}
      }
      await coreApi.importLocalImageFile(imgFile);
      const toast = document.getElementById("toast");
      if (toast) {
        toast.textContent = "已从剪贴板粘贴图片为当前创意源图 ✓";
        toast.hidden = false;
        setTimeout(() => { toast.hidden = true; }, 2200);
      }
    });
  }

  // 全局非阻塞异步并发任务管理器（所有创意玩法共享）
  const asyncTaskQueue = [];
  let asyncTaskSeq = 0;

  function showQuickToast(msg) {
    const toast = document.getElementById("toast");
    if (!toast || !msg) return;
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toast._labsTimer);
    toast._labsTimer = setTimeout(() => { toast.hidden = true; }, 2600);
  }

  // 全局右下角固定悬浮生图动画 HUD + AI 实时流式打字机面板 + 醒目成功/错误通知系统
  const floatingNotices = [];
  const activeStreams = [];
  let floatingNoticeSeq = 0;
  let streamSeq = 0;

  function ensureFloatingHudEl() {
    if (typeof document === "undefined") return null;
    let el = document.getElementById("labs-floating-hud");
    if (!el) {
      el = document.createElement("div");
      el.id = "labs-floating-hud";
      el.className = "labs-floating-hud";
      document.body.appendChild(el);
    }
    return el;
  }

  function renderFloatingHud() {
    const el = ensureFloatingHudEl();
    if (!el) return;
    const running = asyncTaskQueue.filter(t => t.status === "running");
    if (!running.length && !activeStreams.length && !floatingNotices.length) {
      el.innerHTML = "";
      return;
    }

    const parts = [];
    activeStreams.slice(0, 2).forEach(st => {
      const snippet = st.text ? st.text.slice(-360) : st.stageText;
      parts.push(`
        <div class="labs-floating-card is-running">
          <div class="labs-floating-head">
            <span class="labs-floating-title">
              <span class="labs-async-dot"></span>
              ${escapeHtml(st.title)}
            </span>
            <span class="labs-async-pill-time" data-live-timer="${st.startAt}">${((performance.now() - st.startAt) / 1000).toFixed(1)}s</span>
          </div>
          <div class="labs-stream-preview" data-stream-box="${escapeHtml(st.id)}">${escapeHtml(snippet)}<span class="labs-stream-cursor"></span></div>
        </div>`);
    });
    if (running.length) {
      parts.push(`
        <div class="labs-floating-card is-running">
          <div class="labs-floating-head">
            <span class="labs-floating-title">
              <span class="labs-async-dot"></span>
              ⚡ AI 正在后台创作（${running.length} 项并行中）
            </span>
            <span class="meta" style="font-size:11px">可随时继续操作</span>
          </div>
          <div class="labs-floating-rows">
            ${running.slice(0, 4).map(t => `
              <div class="labs-floating-task">
                <span class="labs-floating-task-left">
                  <span class="labs-async-spin"></span>
                  <span>${escapeHtml(t.label)}</span>
                </span>
                <span class="labs-async-pill-time" data-live-timer="${t.startAt}">${((performance.now() - t.startAt) / 1000).toFixed(1)}s</span>
              </div>`).join("")}
            ${running.length > 4 ? `<span class="meta" style="font-size:11px">另有 ${running.length - 4} 项任务正在队列中…</span>` : ""}
          </div>
        </div>`);
    }

    floatingNotices.forEach(n => {
      if (n.kind === "error") {
        parts.push(`
          <div class="labs-floating-card is-error" role="alert">
            <div class="labs-floating-head">
              <span class="labs-floating-title" style="color:#ff9ba3">⚠️ ${escapeHtml(n.title)}</span>
              <button type="button" class="labs-floating-close" data-hud-dismiss="${escapeHtml(n.id)}" aria-label="关闭">×</button>
            </div>
            <div style="font-size:12px;line-height:1.5;color:#ffd8dc">${escapeHtml(n.detail)}</div>
          </div>`);
      } else {
        parts.push(`
          <div class="labs-floating-card is-success">
            <div class="labs-floating-head">
              <span class="labs-floating-title" style="color:#8bf4d8">✅ ${escapeHtml(n.title)}</span>
              <button type="button" class="labs-floating-close" data-hud-dismiss="${escapeHtml(n.id)}" aria-label="关闭">×</button>
            </div>
            <div class="labs-floating-thumb-row" ${n.url ? `data-hud-open-url="${escapeHtml(n.url)}" data-hud-open-name="${escapeHtml(n.title)}"` : ""}>
              ${n.url ? `<img src="${escapeHtml(n.url)}" alt="">` : ""}
              <div style="font-size:12px;line-height:1.45;color:#d8f8ee">${escapeHtml(n.detail)}</div>
            </div>
          </div>`);
      }
    });

    el.innerHTML = parts.join("");
    el.querySelectorAll("[data-hud-dismiss]").forEach(btn => {
      btn.addEventListener("click", () => {
        const idx = floatingNotices.findIndex(x => x.id === btn.dataset.hudDismiss);
        if (idx >= 0) {
          clearTimeout(floatingNotices[idx].timer);
          floatingNotices.splice(idx, 1);
          renderFloatingHud();
        }
      });
    });
    el.querySelectorAll("[data-hud-open-url]").forEach(row => {
      row.addEventListener("click", () => {
        openLightbox(row.dataset.hudOpenUrl, row.dataset.hudOpenName || "生成作品");
      });
    });
  }

  function pushFloatingNotice({kind = "success", title = "", detail = "", url = "", ttlMs = 6000}) {
    const id = `hn-${++floatingNoticeSeq}`;
    const item = {id, kind, title, detail, url, timer: 0};
    floatingNotices.unshift(item);
    if (floatingNotices.length > 3) {
      const removed = floatingNotices.pop();
      if (removed) clearTimeout(removed.timer);
    }
    item.timer = setTimeout(() => {
      const idx = floatingNotices.findIndex(x => x.id === id);
      if (idx >= 0) {
        floatingNotices.splice(idx, 1);
        renderFloatingHud();
      }
    }, ttlMs);
    renderFloatingHud();
  }

  const asyncTasks = {
    start({labId, label, meta = null} = {}) {
      const id = `at-${++asyncTaskSeq}-${Date.now().toString(36)}`;
      const item = {
        id,
        labId: labId || state.activeLab || "general",
        label: String(label || "异步生图任务").trim(),
        meta,
        startAt: performance.now(),
        elapsedSec: 0,
        status: "running", // running | done | error
        url: "",
        error: ""
      };
      asyncTaskQueue.unshift(item);
      if (asyncTaskQueue.length > 36) {
        const idx = asyncTaskQueue.findLastIndex(x => x.status !== "running");
        if (idx >= 0) asyncTaskQueue.splice(idx, 1);
      }
      renderFloatingHud();
      return {
        id,
        item,
        finish(url = "", extraMeta = null) {
          item.status = "done";
          item.url = url || "";
          item.elapsedSec = Number(((performance.now() - item.startAt) / 1000).toFixed(1));
          if (extraMeta && typeof extraMeta === "object") {
            item.meta = {...(item.meta || {}), ...extraMeta};
          }
          showQuickToast(`✅ 「${item.label}」已在后台生成完成（${item.elapsedSec}s）`);
          pushFloatingNotice({
            kind: "success",
            title: `生成完成（${item.elapsedSec}s）`,
            detail: `「${item.label}」已就绪，点击此处可立即放大查看！`,
            url: item.url,
            ttlMs: 5500
          });
        },
        fail(errMsg = "生成失败") {
          item.status = "error";
          item.error = String(errMsg || "生成失败");
          item.elapsedSec = Number(((performance.now() - item.startAt) / 1000).toFixed(1));
          pushFloatingNotice({
            kind: "error",
            title: `「${item.label}」生成失败`,
            detail: item.error,
            ttlMs: 9500
          });
        }
      };
    },
    list(labId = "") {
      const items = labId ? asyncTaskQueue.filter(t => t.labId === labId) : asyncTaskQueue;
      return items.slice(0, 10);
    },
    countRunning(labId = "") {
      return asyncTaskQueue.filter(t => t.status === "running" && (!labId || t.labId === labId)).length;
    },
    clearFinished(labId = "") {
      for (let i = asyncTaskQueue.length - 1; i >= 0; i--) {
        const t = asyncTaskQueue[i];
        if (t.status !== "running" && (!labId || t.labId === labId)) {
          asyncTaskQueue.splice(i, 1);
        }
      }
    },
    renderBar(labId = "") {
      const items = asyncTasks.list(labId);
      if (!items.length) return "";
      const runningCount = items.filter(t => t.status === "running").length;
      const doneCount = items.filter(t => t.status !== "running").length;
      return `
        <div class="labs-async-dock" data-async-dock="${escapeHtml(labId)}">
          <div class="labs-async-dock-head">
            <span class="labs-async-dock-title">
              ${runningCount ? `<span class="labs-async-dot"></span>` : ""}
              ${runningCount
                ? `⚡ 异步并发队列：${runningCount} 项正在后台生成（可直接修改参数或继续发起下一张，无需等待）`
                : `✅ 最近异步生成记录（${doneCount} 项，点击缩略图随时切换或放大查看）`}
            </span>
            ${doneCount ? `<button type="button" class="btn btn-ghost labs-mini-btn" data-async-clear="${escapeHtml(labId)}">清空已完成</button>` : ""}
          </div>
          <div class="labs-async-list">
            ${items.map(t => {
              if (t.status === "running") {
                const sec = ((performance.now() - t.startAt) / 1000).toFixed(1);
                return `
                  <span class="labs-async-pill is-running" title="${escapeHtml(t.label)} 正在后台生成中">
                    <span class="labs-async-spin"></span>
                    <span class="labs-async-pill-text">${escapeHtml(t.label)}</span>
                    <span class="labs-async-pill-time" data-live-timer="${t.startAt}">${sec}s</span>
                  </span>`;
              }
              if (t.status === "done") {
                return `
                  <button type="button" class="labs-async-pill is-done" data-async-pick="${escapeHtml(t.id)}" title="点击查看「${escapeHtml(t.label)}」">
                    ${t.url ? `<img src="${escapeHtml(t.url)}" alt="">` : `<span>✓</span>`}
                    <span class="labs-async-pill-text">${escapeHtml(t.label)}</span>
                    <span class="labs-async-pill-time">${t.elapsedSec}s ✓</span>
                  </button>`;
              }
              return `
                <span class="labs-async-pill is-error" title="${escapeHtml(t.error)}">
                  <span>⚠</span>
                  <span class="labs-async-pill-text">${escapeHtml(t.label)}：${escapeHtml(t.error.slice(0, 24))}</span>
                </span>`;
            }).join("")}
          </div>
        </div>`;
    },
    bindBar(host, labId = "", onPick = null) {
      if (!host) return;
      host.querySelector(`[data-async-clear="${labId}"]`)?.addEventListener("click", () => {
        asyncTasks.clearFinished(labId);
        renderStage();
      });
      host.querySelectorAll("[data-async-pick]").forEach(btn => {
        btn.addEventListener("click", () => {
          const item = asyncTaskQueue.find(x => x.id === btn.dataset.asyncPick);
          if (!item || !item.url) return;
          if (typeof onPick === "function") {
            onPick(item);
          } else {
            openLightbox(item.url, item.label);
          }
        });
      });
    }
  };

  function fetchStreamPlan(payload, options) {
    return sendPlan(payload, body => readStreamPlan(body, options));
  }

  async function readStreamPlan(payload, {title = "🤖 AI 正在实时分析输出", onDelta = null} = {}) {
    const id = `st-${++streamSeq}`;
    const entry = {
      id,
      title,
      stageText: "🌐 正在连接模型并准备实时流式输出…",
      text: "",
      startAt: performance.now()
    };
    activeStreams.unshift(entry);
    renderFloatingHud();

    let paint = 0;
    const updateDomText = () => {
      paint = 0;
      const box = document.querySelector(`[data-stream-box="${id}"]`);
      if (box) {
        const snippet = entry.text ? entry.text.slice(-420) : entry.stageText;
        box.innerHTML = `${escapeHtml(snippet)}<span class="labs-stream-cursor"></span>`;
        box.scrollTop = box.scrollHeight;
      }
    };
    const queuePaint = () => { if (!paint) paint = requestAnimationFrame(updateDomText); };

    try {
      const response = await fetch("/api/labs/plan", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/x-ndjson, application/json"
        },
        body: JSON.stringify(payload || {})
      });
      const contentType = String(response.headers.get("content-type") || "").toLowerCase();

      if (!response.ok) {
        let errMsg = `请求失败 (${response.status})`;
        try {
          const errJson = await response.json();
          if (errJson?.error) errMsg = errJson.error;
        } catch {}
        throw Object.assign(new Error(errMsg), {status: response.status});
      }

      if (!contentType.includes("ndjson") || !response.body) {
        return await response.json();
      }

      let finalResult = null;
      await workspaceCommercial.readStream(response, evt => {
        if (evt.type === "started") {
          entry.stageText = evt.research ? "🌐 正在整理检索资料…" : "✍️ 模型正在回复…";
          queuePaint();
        } else if (evt.type === "delta" && evt.text) {
          entry.text += evt.text;
          queuePaint();
          onDelta?.(evt.text, entry.text);
        } else if (evt.type === "error") {
          throw Object.assign(new Error(evt.message || "AI 输出失败"), {status: evt.status});
        } else if (evt.type === "done") finalResult = evt.result;
      });
      if (!finalResult) throw new Error("模型回执中断，请用相同参数核对原提交。");
      return finalResult;
    } catch (err) {
      pushFloatingNotice({
        kind: "error",
        title: `${title} 失败`,
        detail: err?.message || "请求失败，请检查网络或模型配置",
        ttlMs: 8500
      });
      throw err;
    } finally {
      if (paint) cancelAnimationFrame(paint);
      const idx = activeStreams.findIndex(x => x.id === id);
      if (idx >= 0) activeStreams.splice(idx, 1);
      renderFloatingHud();
    }
  }

  const coreApi = {
    state,
    asyncTasks,
    fetchStreamPlan,
    getAssets: () => (assetsProvider() || []).filter(f => f && String(f.mime || "").startsWith("image/")).map(f => ({
      id: f.id, name: f.name || "我的素材", mime: f.mime, url: `/api/assets/${encodeURIComponent(f.id)}`
    })),
    escapeHtml,
    formatPoints,
    sanitizeName,
    roundRectPath,
    openLightbox,
    loadImg,
    downloadDataUrl,
    downloadUrlsAsZip,
    buildZipBlob,
    triggerBlobDownload,
    fetchJson,
    polishPrompt,
    openAssetPickerModal,
    ensureCatalog,
    getSelectedModel,
    uploadCanvasToAsset,
    ensureImageUploadedToAsset,
    submitAiImageJobs,
    pollJobUntilDone,
    renderModelSelectHtml,
    renderGeneratingOverlay,
    bindModelSelect,
    bindZoomTriggers,
    applyNewSource,
    importLocalImageFile: async () => null,
    renderStage,
    persistLabsState,
    pickRecorderFormat,
    recordCanvasAnimation
  };

  function registerModule(mod) {
    if (!mod || !mod.id) return;
    EXTERNAL_MODULES.set(mod.id, mod);
    const meta = {
      id: mod.id,
      category: mod.category || "magic",
      badge: mod.badge || "新玩法",
      title: mod.title || mod.id,
      desc: mod.desc || ""
    };
    const idx = LAB_ITEMS.findIndex(x => x.id === mod.id);
    if (idx >= 0) LAB_ITEMS[idx] = meta;
    else if (mod.priority === "top") LAB_ITEMS.unshift(meta);
    else LAB_ITEMS.push(meta);

    if (typeof mod.init === "function") {
      try { mod.init(coreApi); } catch {}
    }
    if (cachedExtPersist && cachedExtPersist[mod.id] && typeof mod.hydratePersistData === "function") {
      try { mod.hydratePersistData(cachedExtPersist[mod.id]); } catch {}
    }
  }

  window.CreativeLabs = {
    ownerId,
    hasModule: id => EXTERNAL_MODULES.has(id),
    view,
    bind,
    registerModule,
    core: coreApi,
    unmount: () => {
      stopTickLoop();
      if (typeof activeExternalUnmount === "function") {
        try { activeExternalUnmount(); } catch {}
        activeExternalUnmount = null;
      }
      if (state.stageFullscreen) {
        state.stageFullscreen = false;
        document.body.classList.remove("labs-stage-fs-open");
      }
      mountedRoot = null;
    },
    setAssetsProvider: fn => { if (typeof fn === "function") assetsProvider = fn; }
  };
})();
