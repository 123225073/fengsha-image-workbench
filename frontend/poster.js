"use strict";

const posterFormats = [
  {id: "feed", name: "竖版社媒", sceneName: "小红书 / 社媒", tag: "最常用", width: 1080, height: 1440, ratio: "3:4", layout: "bottom", featured: true, group: "social", scene: "主体居中偏下或黄金分割位，上部留出大气主标题与英文装饰排布区，前景点缀虚化氛围道具拉开纵深"},
  {id: "story", name: "手机全屏", sceneName: "朋友圈 / 全屏", tag: "刷屏竖版", width: 1080, height: 1920, ratio: "9:16", layout: "top", featured: true, group: "social", scene: "纵向杂志感构图，顶部大标题与卖点标签醒目聚焦，中下部产品立体陈列并配真实环境光影，底部留行动角标条"},
  {id: "main", name: "活动主海报", sceneName: "活动主海报", tag: "经典海报", width: 960, height: 1600, ratio: "3:5", layout: "bottom", featured: true, group: "campaign", scene: "商业视觉大片构图，主商品居中偏上配合戏剧化轮廓光与舞台陈列台，上下呼应标题与核心卖点胶囊"},
  {id: "product", name: "电商方图", sceneName: "电商主图", tag: "淘宝/京东", width: 1080, height: 1080, ratio: "1:1", layout: "top", featured: true, group: "ecommerce", scene: "高转化电商方图构图，产品主体饱满居中偏下，顶部与左上角排布吸睛大字标题及卖点标签，质感台面清晰接地"},
  {id: "portrait", name: "商品竖图", sceneName: "电商竖图", tag: "4:5 竖图", width: 1080, height: 1350, ratio: "4:5", layout: "top", group: "ecommerce", scene: "产品中下部正面或四分之三角度精拍，顶部大标题与右侧悬浮卖点气泡清晰易读"},
  {id: "square", name: "宣传方图", sceneName: "宣传方图", tag: "高清 1:1", width: 1600, height: 1600, ratio: "1:1", layout: "bottom", group: "social", scene: "以主体偏右为视觉重心，左侧与上方形成错落有致的商业排版区，环境氛围饱满"},
  {id: "landscape", name: "横版配图", sceneName: "横版宣传图", tag: "4:3 横版", width: 1200, height: 900, ratio: "4:3", layout: "left", group: "banner", scene: "左右分栏商业构图，右侧中景呈现产品与丰富生活道具，左侧清晰排布主副标题与卖点标签"},
  {id: "wide", name: "展示横幅", sceneName: "横版大屏", tag: "16:9 横屏", width: 1600, height: 900, ratio: "16:9", layout: "left", group: "banner", scene: "电影感宽屏舞台构图，产品位于右侧三分之一处配光影层次，左侧形成极具气势的标题与卖点版面"},
  {id: "cover", name: "文章封面", sceneName: "公众号封面", tag: "2:1 封面", width: 1200, height: 600, ratio: "2:1", layout: "left", group: "banner", scene: "右侧近景清晰呈现核心产品，左侧干净有质感色块承托粗体大标题"},
  {id: "banner", name: "网页通栏", sceneName: "网页通栏", tag: "21:9 宽幅", width: 1680, height: 720, ratio: "21:9", layout: "left", group: "banner", scene: "超宽水平视觉延展，右侧主体陈列完整，左中区域展示主标题、卖点胶囊与按钮装饰条"},
  {id: "header", name: "窄幅横条", sceneName: "窄幅横条", tag: "3:1 横条", width: 1920, height: 640, ratio: "3:1", layout: "left", group: "banner", scene: "精炼横向排布，右侧陈列主体，左侧单行高对比大字与亮点角标"},
  {id: "print", name: "A4 竖版", sceneName: "A4 印刷海报", tag: "线下打印", width: 2480, height: 3508, ratio: "A4", layout: "bottom", group: "campaign", scene: "高精印刷级平面海报排版，完整主体与宏大场景层次，四边留出印刷裁切安全区"}
];

const posterReferenceSlots = [
  "poster-reference",
  ...Array.from({length: 10}, (_, index) => `poster-reference${index + 2}`)
];
const posterReferenceTargets = ["poster-product", ...posterReferenceSlots];
const posterDocSlots = Array.from({length: 6}, (_, index) => `poster-doc${index + 1}`);
const POSTER_MAX_REFERENCES = posterReferenceTargets.length;
const POSTER_MAX_DOCS = posterDocSlots.length;
const POSTER_JOBS_PER_REQUEST = 12;
const posterBadgePresets = [
  {id: "br", label: "右下角", x: 0.76, y: 0.89},
  {id: "bl", label: "左下角", x: 0.24, y: 0.89},
  {id: "bc", label: "底部居中", x: 0.50, y: 0.90},
  {id: "tr", label: "右上角", x: 0.76, y: 0.11}
];
const posterBadgeStyles = [
  {id: "blend", label: "智能光影融合"},
  {id: "clean", label: "原图无框直贴"},
  {id: "light", label: "浅色圆角卡片"},
  {id: "dark", label: "深色磨砂卡片"}
];
const posterBadgeRatios = [
  {id: "3:4", label: "3:4", w: 3, h: 4, formatId: "feed"},
  {id: "9:16", label: "9:16", w: 9, h: 16, formatId: "story"},
  {id: "1:1", label: "1:1", w: 1, h: 1, formatId: "square"},
  {id: "4:3", label: "4:3", w: 4, h: 3, formatId: "landscape"},
  {id: "16:9", label: "16:9", w: 16, h: 9, formatId: "wide"}
];
const posterBatchStrategies = [
  {id: "explore", name: "AI 智能多维探索", desc: "自动拆解不同营销视角、构图与画风，适合发散比稿"},
  {id: "styles", name: "同文案 · 多风格", desc: "核心文案一致，一次性对比多种商业视觉风格"},
  {id: "selling_points", name: "同风格 · 多卖点", desc: "视觉风格统一，每张聚焦不同功能/页面/卖点"}
];
const posterCopyArea = {top: "上方", bottom: "下方", left: "左侧"};

const posterPresets = {
  auto: {name: "智能推荐", note: "根据产品与主题自动安排商业海报排版。"},
  campaign: {name: "促销海报", note: "强化大促氛围、主标题与卖点信息层级。"},
  studio: {name: "影棚主图", note: "精致商业棚拍质感，突出产品结构与工艺。"},
  lifestyle: {name: "生活场景", note: "融入真实生活环境与温馨道具，引发共鸣。"},
  detail: {name: "细节卖点", note: "微距材质特写搭配核心卖点说明。"}
};

const posterStyleCards = [
  {
    id: "campaign",
    preset: "campaign",
    name: "爆款大促",
    swatch: "linear-gradient(135deg, #d84c32 0%, #f0a442 56%, #311d16 100%)",
    artDirection: "高转化电商大促商业海报风格：暖赤金/高级橙红活力渐变背景与光效粒子，精致立体陈列底座，醒目粗体主标题配渐变/描边质感，搭配精致卖点胶囊标签与角标徽章，视觉冲击力强、热闹但不廉价"
  },
  {
    id: "minimal",
    preset: "auto",
    name: "极简杂志",
    swatch: "linear-gradient(135deg, #dfdad0 0%, #9fa79f 54%, #252c28 100%)",
    artDirection: "高端时尚杂志与无印/苹果级极简商业海报：奶油米白/高级暖灰空间质感，柔和自然窗光与清晰长投影，优雅的现代衬线/无衬线中文字体大小对比，点缀极细线条与英文副标装饰，构图留白高级、信息层次分明"
  },
  {
    id: "lifestyle",
    preset: "lifestyle",
    name: "温馨家居",
    swatch: "linear-gradient(135deg, #c2996d 0%, #7d9675 56%, #242d26 100%)",
    artDirection: "真实温暖的高品质生活场景海报：放置在温润原木桌面或阳光厨房/客厅台面，搭配呼应品类的真实生活道具（如餐具、绿植、轻盈蒸汽或果蔬点缀），清晨柔和丁达尔光线与前景虚化景深，搭配清爽现代中文排版与圆角卖点标签"
  },
  {
    id: "studio",
    preset: "studio",
    name: "高级棚拍",
    swatch: "linear-gradient(135deg, #e7eae6 0%, #a5b2ac 54%, #323e39 100%)",
    artDirection: "顶级商业影棚视觉大片：几何亚克力/天然石材陈列台，精致的轮廓光与漫反射柔光勾勒产品轮廓与材质细节，干净有质感的层次渐变背景，配以极简克制的品牌级标题排版与参数图标线条"
  },
  {
    id: "detail",
    preset: "detail",
    name: "科技质感",
    swatch: "linear-gradient(135deg, #4b7896 0%, #2c475b 56%, #131c24 100%)",
    artDirection: "现代旗舰工业设计科技海报：深邃金属灰蓝或冰川银质感空间，精准冷暖对比轮廓光突显产品材质工艺与交互细节，配合利落的科技感中文大字、细线指示标注与参数卖点卡片，专业感拉满"
  },
  {
    id: "festival",
    preset: "campaign",
    name: "东方国潮",
    swatch: "linear-gradient(135deg, #a72f29 0%, #d2a255 56%, #281915 100%)",
    artDirection: "新中式雅致商业礼赠海报：朱砂红/松烟黛绿/鎏金东方高级配色，细腻宣纸肌理与光影花影装饰，大气现代宋体/书法感中文主标题搭配印章感角标与礼遇条幅，典雅高级、氛围浓厚"
  }
];

const posterExtendBundles = [
  {id: "social", name: "社媒推广套", desc: "小红书 + 朋友圈 + 方图", formats: ["feed", "story", "square"]},
  {id: "ecommerce", name: "电商主图套", desc: "方图 + 竖图 + 横幅", formats: ["product", "portrait", "wide"]},
  {id: "all", name: "全渠道宣发套", desc: "主海报 + 全屏 + 封面 + 通栏", formats: ["main", "story", "square", "cover", "banner"]}
];

const posterQuickRefines = [
  {label: "字更大更醒目", text: "主标题字号再放大增强对比度，排版更醒目大气"},
  {label: "内容更丰富", text: "增加呼应品类的真实氛围道具、卖点标签胶囊和光影层次，让画面更饱满有海报感"},
  {label: "光影更高级", text: "提升商业布光与材质立体感，背景更有景深层次"},
  {label: "色调更温暖", text: "整体色调调整得更温暖柔和、更有品质生活感"},
  {label: "背景更简洁", text: "简化多余杂乱元素，主体居中突出并留出呼吸感"}
];

const posterStarterExamples = [
  {
    id: "appliance",
    badge: "电商促销",
    name: "家电新品大促",
    title: "智能微压电饭煲",
    subtitle: "IH立体加热 · 柴火香甜口感",
    date: "新品首发 · 限时礼遇",
    style: "lifestyle",
    format: "feed",
    prompt: "温润原木厨房中岛台，清晨柔和阳光透过百叶窗洒在产品上，旁边点缀一碗晶莹饱满的白米饭与精致陶瓷碗勺，上方留白排布醒目中文大标题与精致卖点标签"
  },
  {
    id: "tea",
    badge: "新品上新",
    name: "春日果茶上新",
    title: "青提乌龙鲜果茶",
    subtitle: "现捣阳光青提 · 第二杯半价",
    date: "春日限定 · 全城门店同步",
    style: "campaign",
    format: "story",
    prompt: "通透清爽的春日阳光户外木桌，杯壁凝结冰爽水珠，周围散落晶莹青提、碎冰与嫩绿茶叶飞溅动态感，活力清新的商业饮品海报排版"
  },
  {
    id: "event",
    badge: "活动宣发",
    name: "周末线下市集",
    title: "春日咖啡手作市集",
    subtitle: "30+ 独立主理人 · 现场免费品鉴",
    date: "5月1日 - 5月3日 · 滨江广场",
    style: "minimal",
    format: "main",
    prompt: "温暖午后阳光下的文艺户外创意市集，手冲咖啡壶与原木手作器物错落陈列，现代艺术杂志级撞色排版与清晰时间地点标签"
  }
];

function posterFormatById(id) {
  return posterFormats.find(item => item.id === id) || posterFormats[0];
}

function posterFormatLabel(format) {
  return format?.sceneName || format?.name || "海报";
}

function posterPrimaryFormatId(poster = state.poster) {
  const candidate = poster.primaryFormat || poster.selected;
  if (posterFormats.some(item => item.id === candidate)) return candidate;
  return "feed";
}

function posterStyleCard(poster = state.poster) {
  if (poster.styleKey) {
    const found = posterStyleCards.find(item => item.id === poster.styleKey);
    if (found) return found;
  }
  const byPreset = posterStyleCards.find(item => item.preset === poster.preset);
  return byPreset || posterStyleCards[0];
}

function posterTextMode(poster = state.poster) {
  return poster.textMode === "overlay" ? "overlay" : "ai";
}

function posterBatchCount(poster = state.poster) {
  const n = Number(poster.batchCount);
  return n === 1 || n === 2 ? n : 2;
}

function posterApprovedSet(poster = state.poster) {
  return new Set(Array.isArray(poster.approvedKeys) ? poster.approvedKeys : []);
}

function isPosterResultApproved(item, poster = state.poster) {
  if (!item?.asset) return false;
  const approved = posterApprovedSet(poster);
  return approved.has(item.key) || approved.has(item.asset.id);
}

function posterPresetFor(poster, format) {
  if (poster.preset && poster.preset !== "auto" && Object.hasOwn(posterPresets, poster.preset)) return poster.preset;
  if (poster.styleKey) {
    const card = posterStyleCards.find(item => item.id === poster.styleKey);
    if (card && card.preset !== "auto") return card.preset;
  }
  if (poster.title?.trim() || poster.subtitle?.trim() || poster.date?.trim()) return "campaign";
  if (["product", "portrait"].includes(format?.id)) return "studio";
  return ui.file["poster-product"] ? "lifestyle" : "campaign";
}

function posterReferenceInstructions(imageIds, extraIds = {}) {
  const productId = ui.file["poster-product"]?.id;
  const basePosterId = extraIds.basePosterId || "";
  const isBatch = Boolean(extraIds.isBatch);
  return imageIds.map((id, index) => {
    if (basePosterId && id === basePosterId) {
      return extraIds.kind === "extend"
        ? `参考图 ${index + 1} 是已定稿的主海报视觉基准。请严格延续它的色彩基调、光影氛围、版式气质与字体风格，并按新画幅比例重新构图（绝不机械拉伸或裁切）。`
        : `参考图 ${index + 1} 是当前待优化的海报原稿。请保留其优良主体与构图基础，重点落实用户的具体改进要求，显著提升设计精致度。`;
    }
    if (isBatch) {
      return `参考图 ${index + 1} 是用户提供的真实产品/界面素材（序号 ${index + 1}）。请精准还原图中的产品外观、界面内容与关键元素，不扭曲变形、不编造不存在的界面文字，按策划指令将其自然融入海报构图中。`;
    }
    if (id === productId) {
      return `参考图 ${index + 1} 是核心产品主体外观依据。必须精准保持产品轮廓、比例、结构、材质、颜色和固有标识，不扭曲变形；将其自然融入充满商业氛围的完整海报场景与立体布光中。`;
    }
    return `参考图 ${index + 1} 是补充产品角度/界面截图或视觉参考素材，请结合产品主体自然融合呈现，保持真实细节与风格协调。`;
  });
}

function posterComposeStructuredPrompt(poster, format, styleCard, variantIndex = 0) {
  const parts = [];
  const title = poster.title?.trim();
  const subtitle = poster.subtitle?.trim();
  const date = poster.date?.trim();
  const desc = poster.prompt?.trim();
  const hasProduct = Boolean(ui.file["poster-product"]);

  parts.push(`【设计定位】这是一张可直接商业投放的成品级中文平面海报（非空洞白底静物照），目标用途：${posterFormatLabel(format)}（${format.ratio}）。`);
  parts.push(`【艺术指导与风格】${styleCard.name}——${styleCard.artDirection}。`);

  if (desc) {
    parts.push(`【画面与场景内容】${desc}`);
  } else if (hasProduct) {
    parts.push("【画面与场景内容】以参考图中的产品为核心视觉主角，搭建层次丰富、充满真实生活/商业吸引力的展示场景，加入与品类自然呼应的前景道具、质感陈列台、柔和环境散景与高级商业光影。");
  }

  if (title || subtitle || date) {
    const copyLines = [
      title ? `- 主标题（视觉最大最醒目，专业平面大字设计，汉字笔画工整无错字）：「${title}」` : "",
      subtitle ? `- 副标题 / 核心卖点（清晰次级层级，可用精致胶囊标签或细线分割呈现）：「${subtitle}」` : "",
      date ? `- 角标 / 行动信息（精致徽章或底部信息条呈现，不遮挡商品）：「${date}」` : ""
    ].filter(Boolean);
    parts.push(`【海报必现文字与专业平面排版】\n${copyLines.join("\n")}\n同时搭配克制的辅助图形装饰（如细分割线、轻量英文氛围短词、柔和光斑或标签底框），让画面具有专业 4A 广告/头部品牌海报的完成度。`);
  } else {
    parts.push(
      "【海报文案与版面设计】用户尚未填写具体文字，请你作为资深商业平面设计师，根据画面主体/产品品类自动构思并直接排入：\n" +
      "1）一句 6~10 字大气吸睛的中文主标题（贴合该商品或主题的核心体验价值，切忌空洞的“活动宣传”四个字）；\n" +
      "2）2~3 个精致的卖点短词胶囊标签或简短副标题（描述肉眼可见的设计美感或典型使用体验，不编造具体价格数字或虚假认证）；\n" +
      "3）完整的平面视觉排版结构（主副标题层级、细线/几何装饰、丰富场景光影与自然道具搭配），确保成品饱满美观、开箱即用。"
    );
  }

  if (variantIndex === 1) {
    parts.push("【方案 A 构图倾向】经典大气商业海报排版：上方大标题与核心卖点清晰聚焦，中下部产品立体陈列与真实环境光影交融，视觉稳重高级。");
  } else if (variantIndex === 2) {
    parts.push("【方案 B 构图倾向】更具视觉张力与创意层次的杂志/社交爆款排版：大胆的光影对比与前景虚化道具营造沉浸氛围，主标题与卖点标签形成错落灵动的现代平面节奏。");
  }
  return parts.join("\n");
}

function posterFullImagePrompt(format, imageIds, prompt, extraIds = {}) {
  return [
    `直接生成一张内容饱满、达到商业投放水准的完整${posterFormatLabel(format)}（${format.name}），画幅 ${format.ratio}，目标 ${format.width}×${format.height} 像素。`,
    ...posterReferenceInstructions(imageIds, extraIds),
    prompt,
    `构图参考：${format.scene}。四周留出安全边距，避免文字和主体贴边裁切。`,
    "确保画面中文文字笔画精准清晰、无乱码错字，排版美观有设计感，光影真实自然。"
  ].join("\n");
}

function posterImagePrompt(format, poster, imageIds, description, shot, styleCard = null, variantIndex = 0, extraIds = {}) {
  const hasCopy = [poster.title, poster.subtitle, poster.date].some(value => value?.trim()) || ui.file.logo || ui.file.qr;
  const layout = shot === "studio"
    ? "保持商品完整和安全边距。按画幅调整陈列与构图，优先使用参考图确实提供的商品角度。"
    : `本尺寸独立设计：${format.scene}。${hasCopy ? `在${posterCopyArea[format.layout] || "下方"}留出干净连贯、对比足够的文案区，商品和高光不要占用该区域。` : "保持安全边距。"}同系列保持主体与配色一致，按尺寸改变构图和景别，不能把一张图简单裁成多个尺寸。`;
  const variantHint = variantIndex === 2 ? "构图变体：尝试更有景深和光影氛围的第二种陈列角度与场景光感。" : "";
  return [
    `制作一张可直接用作${posterFormatLabel(format)}（${format.name}）的商业底图，画幅 ${format.ratio}，目标 ${format.width}×${format.height} 像素。`,
    styleCard ? `视觉风格：${styleCard.name}（${styleCard.artDirection}）。` : "",
    `用户需求（用于确定主体和场景，文案稍后叠加排版）：${description || "突出参考图中的商品"}`,
    variantHint,
    ...posterReferenceInstructions(imageIds, extraIds),
    layout,
    "产品应有可靠的接触面，光向和投影一致，透视合理，边缘自然。不要新增任何营销文字、Logo、水印或二维码；商品原有标识除外。"
  ].filter(Boolean).join("\n");
}

function selectedPosterFormats() {
  const selected = state.poster.exports || [];
  return posterFormats.filter(format => selected.includes(format.id));
}

function posterVisual(format) {
  const identifier = state.poster.visuals?.[format.id] || (format.id === "main" ? state.poster.visual : "");
  return ui.files.find(file => file.id === identifier);
}

function posterResultJob(assetId) {
  return (live.allJobs || []).find(job => job.scope === "poster" && job.assetId === assetId &&
    job.context?.documentId === state.poster.documentId);
}

function posterResults(formats = posterFormats) {
  const results = [], seen = new Set(), versions = new Map();
  const append = (format, asset, job) => {
    if (asset && seen.has(asset.id)) return;
    if (asset) seen.add(asset.id);
    const version = (versions.get(format.id) || 0) + 1;
    versions.set(format.id, version);
    results.push({format, asset, job, version, key: `${format.id}:${asset?.id || job.id}`});
  };
  for (const job of [...(live.allJobs || [])].reverse()) {
    if (!state.poster.documentId || job.scope !== "poster" || job.context?.documentId !== state.poster.documentId) continue;
    const format = formats.find(item => item.id === (job.context.formatId || "main"));
    if (!format) continue;
    const asset = ui.files.find(file => file.id === job.assetId);
    if (!asset && (job.status === "succeeded" || job.hidden)) continue;
    append(format, asset, job);
  }
  for (const format of formats) {
    const asset = posterVisual(format);
    if (asset && !seen.has(asset.id)) append(format, asset, null);
  }
  return results.reverse();
}

function posterResult(value) {
  return posterResults().find(item => item.key === value) ||
    posterResults().find(item => item.format.id === value && item.asset);
}

function posterReferences() {
  return [...new Set(posterReferenceTargets.map(target => ui.file[target]?.id).filter(Boolean))];
}

function posterOptimizationContext(poster = state.poster) {
  const primary = posterFormatById(posterPrimaryFormatId(poster));
  return {assetIds: posterReferences(), productId: ui.file["poster-product"]?.id || null,
    posterShot: posterPresetFor(poster, primary)};
}

function posterPreviewSource() {
  return posterReferenceTargets.find(target => ui.file[target]?.url);
}

function posterRenderOptions(format, visual) {
  const poster = state.poster;
  const job = posterResultJob(visual.id);
  const badge = typeof posterBadgeState === "function" ? posterBadgeState(poster) : null;
  const badgeFile = ui.file["poster-badge"];
  const badgeOverlay = badge?.mode === "overlay" && badgeFile?.url
    ? {url: badgeFile.url, x: badge.x, y: badge.y, scale: badge.scale, style: badge.style}
    : null;
  const options = {width: format.width, height: format.height, photo: uploadDescriptor(visual), fitted: true, badgeOverlay};
  if (visual.posterPromptOnly || job?.context?.posterPromptOnly) {
    return {...options, promptOnly: true};
  }
  const copy = job?.context?.posterCopy;
  if (copy) {
    const logo = ui.files.find(file => file.id === copy.logoId), qr = ui.files.find(file => file.id === copy.qrId);
    return {...options, layout: format.layout, title: copy.title, subtitle: copy.subtitle, date: copy.date,
      logo: logo && uploadDescriptor(logo).url, qr: qr && uploadDescriptor(qr).url};
  }
  const cleanProduct = posterPresetFor(poster, format) === "studio";
  return {...options, layout: poster.visuals?.[format.id] ? format.layout : "bottom",
    title: cleanProduct ? "" : poster.title, subtitle: cleanProduct ? "" : poster.subtitle,
    date: cleanProduct ? "" : poster.date, logo: cleanProduct ? "" : ui.file.logo?.url,
    qr: cleanProduct ? "" : ui.file.qr?.url};
}

function posterFilename() {
  return (state.poster.title?.trim() || "海报").replace(/[\\/:*?"<>|]/g, "_").replace(/[. ]+$/, "") || "海报";
}

function posterOutput(format, visual = posterVisual(format)) {
  if (!visual) return null;
  const options = posterRenderOptions(format, visual);
  const title = options.promptOnly ? (state.poster.title?.trim() || "海报") : state.poster.title || "海报";
  return {name: `${title} · ${format.name}`,
    filename: `${options.promptOnly ? (state.poster.title?.trim() ? posterFilename() : "海报") : posterFilename()}-${format.name}-${format.width}x${format.height}-${visual.id}.png`,
    render: () => workspaceRaster.poster(options)};
}

function posterArtwork(format, visual = posterVisual(format)) {
  if (!visual) return "";
  const descriptor = posterOutput(format, visual);
  const options = posterRenderOptions(format, visual);
  const scale = Math.min(1, 760 / Math.max(format.width, format.height));
  options.width = Math.round(format.width * scale);
  options.height = Math.round(format.height * scale);
  const key = `poster:${format.id}:${visual.id}`;
  const html = rasterImage(key, JSON.stringify(options), descriptor.name, () => workspaceRaster.poster(options), true);
  mediaItems.set(key, descriptor);
  return html;
}

function posterRatioIcon(width, height) {
  const max = Math.max(width, height) || 1;
  const w = Math.max(8, Math.round((width / max) * 18));
  const h = Math.max(8, Math.round((height / max) * 18));
  return `<span class="poster-ratio-glyph" aria-hidden="true"><i style="width:${w}px;height:${h}px"></i></span>`;
}

function posterProgressInfo(elapsedSeconds, status = "running") {
  if (status === "queued") {
    return {pct: Math.min(18, 8 + elapsedSeconds * 2), stage: "已入队，正在调度绘图引擎…"};
  }
  const s = Math.max(0, Number(elapsedSeconds) || 0);
  const pct = Math.min(94, Math.round(16 + (1 - Math.exp(-s / 18)) * 78));
  const stage = s < 5 ? "正在解析产品主体与构思版式…"
    : s < 14 ? "正在绘制商业场景与立体光影…"
    : s < 24 ? "正在精修大标题字体与排版细节…"
    : "即将出炉，正在进行高清渲染…";
  return {pct, stage};
}

function posterGallery(formats, onlyApproved = false) {
  const approvedSet = new Set(Array.isArray(state.poster?.approvedKeys) ? state.poster.approvedKeys : []);
  const checkApproved = item => Boolean(item?.asset && (approvedSet.has(item.key) || approvedSet.has(item.asset.id)));
  const items = posterResults(formats).filter(item => !onlyApproved || checkApproved(item));
  const focusedKey = state.poster?.focusedKey || "";
  return items.map(({format, asset, job, key, version}) => {
    const approved = checkApproved({format, asset, key});
    const isFocused = key === focusedKey;
    const isActive = Boolean(job && activeJob(job));
    const label = format.sceneName || format.name;
    const elapsed = isActive && Number.isFinite(job.created) ? Math.max(0, Math.floor(Date.now() / 1000) - job.created) : 0;
    const prog = isActive ? (typeof posterProgressInfo === "function" ? posterProgressInfo(elapsed, job.status) : {pct: 25, stage: "正在生成…"}) : null;
    return `<article class="poster-result${isActive ? " is-generating" : ""}" data-poster-result="${format.id}" data-result-key="${esc(key)}" data-focused="${isFocused}" data-approved="${Boolean(approved)}">
    <div class="poster-result-image"${asset ? ` draggable="true" data-studio-asset="${esc(asset.id)}" title="右键可复制图片；拖动到左侧可作为参考图"` : ""}>
      ${asset ? `<span class="meta poster-preview-pending" role="status">正在准备预览…</span><div data-poster-art="${format.id}" data-asset="${esc(asset.id)}">${posterArtwork(format, asset)}</div>` :
        `<div class="poster-gen-canvas">
          <div class="poster-gen-aurora" aria-hidden="true"></div>
          <div class="poster-gen-scanline" aria-hidden="true"></div>
          <div class="poster-gen-center">
            <div class="poster-gen-orb" aria-hidden="true"></div>
            <strong data-poster-stage-copy data-job-since="${job?.created || ""}" data-job-status="${job?.status || "running"}">${prog ? prog.stage : "等待渲染…"}</strong>
            <div class="poster-gen-bar"><i data-poster-progress-fill data-job-since="${job?.created || ""}" data-job-status="${job?.status || "running"}" style="width:${prog ? prog.pct : 15}%"></i></div>
          </div>
        </div>`}
      ${asset ? `<button type="button" class="poster-star-chip${approved ? " is-active" : ""}" data-action="poster-approve" data-value="${esc(key)}" aria-pressed="${approved}">${approved ? "★ 已定稿" : "☆ 定稿"}</button>` : ""}
    </div>
    <div class="poster-result-info">
      <div class="poster-result-heading"><strong>${esc(label)}</strong><span class="poster-result-version">第 ${version} 版</span></div>
      <span class="meta">${format.ratio || ""} · ${format.width} × ${format.height}</span>
      <div class="poster-result-status" data-poster-job="${format.id}" data-job-id="${esc(job?.id || "")}" data-asset="${esc(asset?.id || "")}">${outputJobStatus(job, asset?.id)}</div>
    </div>
    <div class="row poster-result-actions">${asset ?
      button("大图查看", "poster-focus", key, "secondary") +
      button("下载", "poster-download", key, "ghost") +
      button("编辑", "poster-edit", key, "ghost") : ""}
      <span data-poster-job-error="${format.id}" data-job-id="${esc(job?.id || "")}" data-asset="${esc(asset?.id || "")}">${jobErrorLink(job)}</span></div>
  </article>`;
  }).join("");
}

function posterStageJobStatus(job) {
  return job && job.status !== "succeeded" ? `${jobProgress(job)}${jobErrorLink(job)}${jobPreview(job)}` : "";
}

function selectPosterFormat(id) {
  state.poster.selected = id;
  state.poster.primaryFormat = id;
  state.poster.exports = [id];
  save();
  render();
}

function posterUpload(target, label, hint = "拖入、粘贴或上传", compact = false) {
  const files = target === "poster-reference" ? posterReferenceSlots : [target];
  const attached = files.filter(slot => ui.file[slot]);
  const action = attached.length && files.length === 1 ? "更换" : "上传";
  return `<div class="upload-zone poster-upload-zone${compact ? " is-compact" : ""}" tabindex="0" aria-label="${label}" data-drop-target="${target}">
    <div class="upload-head"><strong>${label}${files.length > 1 ? ` <small class="meta">${attached.length}/${files.length}</small>` : ""}</strong>
    ${button(action, "file", target, "secondary",
      `aria-label="${action}${label}" ${files.length > 1 && attached.length === files.length ? "disabled" : ""}`)}</div>
    ${attached.length ? `<div class="upload-list">${attached.map(slot => {
      const file = ui.file[slot];
      return `<div class="upload-item">${uploadArtwork(file, "upload:" + slot, true, "upload-thumb")}<span title="${esc(file.name)}">${esc(file.name)}</span>
        ${button("移除", "detach-file", slot, "ghost", `aria-label="移除 ${esc(file.name)}"`)}</div>`;
    }).join("")}</div>` : `<p class="meta">${hint}</p>`}</div>`;
}

function posterChatControls(poster) {
  const history = poster.advisorHistory || [];
  const busy = pending.has("poster-advisor");
  return `<div class="poster-conversation-controls" role="group" aria-label="本项目对话">
    <div class="poster-conversation-heading"><h3>AI 策划对话</h3>
      ${button("＋ 新对话", "poster-new-chat", "", "secondary", busy ? "disabled" : "")}</div>
    <select class="input" aria-label="切换项目内对话" data-field="poster-chat-history" ${busy ? "disabled" : ""}>
      <option value="">${esc(poster.discussion?.[0]?.question.slice(0, 35) || "当前新对话")}</option>
      ${history.map((item, index) => `<option value="${index}">${esc(item.discussion?.[0]?.question.slice(0, 35) || item.message?.slice(0, 35) || "历史对话")}</option>`).join("")}
    </select></div>`;
}

function posterAdvisorView(poster) {
  const turns = Array.isArray(poster.discussion) ? poster.discussion : [];
  const brief = poster.proposal;
  const busy = pending.has("poster-advisor");
  return `<div class="stack poster-advisor-panel">
    ${posterChatControls(poster)}
    <div class="poster-discussion" role="log" aria-label="海报需求沟通">
      ${turns.map((turn, index) => `<p><b>你</b>${esc(turn.question)}</p><article><b>AI 策划</b>${pptReplyText(turn.reply)}
        ${turn.webSearch ? workspaceCommercial.searchSources(turn.webSearch, "poster-turn-" + index) : ""}</article>`).join("")}
      ${!busy && !turns.length ? '<p class="meta">告诉 AI 你的产品、受众与卖点，AI 帮你梳理文案和视觉方案。</p>' : ""}
      <p data-poster-stream aria-live="off"${busy ? "" : " hidden"}>${esc(ui.posterReply || "正在整理…")}</p>
    </div>
    ${workspaceCommercial.memoryNotice("poster", poster.advisorSessionId)}
    <label class="field">告诉我你的需求<textarea class="textarea" data-field="poster-message" data-ai-send="poster-discuss" maxlength="2000" ${busy ? "disabled" : ""}
      placeholder="例如：帮我针对这款电饭煲规划一组小红书促销海报的标题、卖点和构图。">${esc(poster.message || "")}</textarea></label>
    <div class="row">${button("发送给 AI", "poster-discuss", "", "primary", (busy ? "disabled " : "") + aiSendShortcut)}
      ${button("整理出图方案", "poster-plan", "", "secondary", !turns.length || busy ? "disabled" : "")}</div>
    ${brief ? `<section class="poster-proposal stack" data-poster-proposal><h3>已整理出图方案</h3>
      ${brief.promptVersion === 2 ? `<label class="field">最终画面与排版提示词
        <textarea class="textarea poster-plan-prompt" data-field="poster-plan-prompt" maxlength="4500" rows="6" ${busy ? "disabled" : ""}>${esc(brief.prompt)}</textarea>
        <span class="meta">确认无误后点击底部按钮直接生成。</span></label>` :
      '<p class="meta">请重新整理这份旧方案。</p>'}
      ${brief.webSearch ? workspaceCommercial.searchSources(brief.webSearch, "poster-plan") : ""}
    </section>` : ""}
    <details class="poster-collapse">
      <summary>对话模型与联网设置</summary>
      <div class="stack poster-collapse-body">
        ${modelSelect("poster-language-model", "chat", "text", poster.languageModel, "语言模型")}
        ${researchModeField("poster-search-mode", poster.searchMode, busy ? "disabled" : "")}
      </div>
    </details>
  </div>`;
}

function switchPosterChat(index = null) {
  if (pending.has("poster-advisor") || workspaceProjects.posterSwitching()) return;
  const poster = state.poster;
  const history = [...(poster.advisorHistory || [])];
  const next = index === null ? null : history.splice(index, 1)[0];
  if (index !== null && !next) return;
  if (poster.discussion?.length || poster.message?.trim() || poster.proposal) {
    history.unshift({discussion: poster.discussion || [], message: poster.message || "",
      sessionId: poster.advisorSessionId ||= crypto.randomUUID(),
      proposal: poster.proposal || null});
  }
  poster.advisorHistory = history;
  poster.mode = "advisor";
  poster.discussion = next?.discussion || [];
  poster.advisorSessionId = next?.sessionId || crypto.randomUUID();
  poster.message = next?.message || "";
  poster.proposal = next?.proposal || null;
  save();
  render();
  content.querySelector('[data-field="poster-message"]')?.focus({preventScroll: true});
}

function activePosterFormats() {
  const documentId = state.poster.documentId;
  return new Set(documentId ? live.allJobs.filter(job => job.scope === "poster" && activeJob(job) &&
    job.context?.documentId === documentId).map(job => job.context.formatId || "main") : []);
}

function activePosterJobs() {
  const documentId = state.poster.documentId;
  if (!documentId) return [];
  return live.allJobs.filter(job => job.scope === "poster" && activeJob(job) &&
    job.context?.documentId === documentId);
}

function posterResolveFocus(results, poster = state.poster) {
  if (!results.length) return null;
  if (poster.focusedKey) {
    const exact = results.find(item => item.key === poster.focusedKey);
    if (exact) return exact;
  }
  const activeItem = results.find(item => item.job && activeJob(item.job));
  if (activeItem) return activeItem;
  return results.find(item => item.asset) || results[0];
}

function posterStepBar(completedCount, approvedCount, multiFormatCount, activeCount) {
  const step = activeCount > 0 ? (multiFormatCount > 0 ? 3 : 1)
    : multiFormatCount > 1 ? 3
    : (approvedCount > 0 || completedCount > 0 ? 2 : 1);
  const items = [
    [1, "1. 生成主海报"],
    [2, "2. 精看 / 定稿"],
    [3, "3. 延展多尺寸"]
  ];
  return `<div class="poster-stepper" aria-label="创作步骤">${items.map(([n, label]) =>
    `<span class="poster-step${step === n ? " is-current" : step > n ? " is-done" : ""}">${label}</span>`
  ).join('<span class="poster-step-sep" aria-hidden="true">›</span>')}</div>`;
}

function posterLiveProgressDeck(activeJobs, submittingSince) {
  const cards = [];
  if (submittingSince !== undefined && !activeJobs.length) {
    cards.push(`<div class="poster-live-card">
      <div class="poster-live-visual">
        <div class="poster-gen-aurora" aria-hidden="true"></div>
        <div class="poster-gen-scanline" aria-hidden="true"></div>
        <div class="poster-gen-orb is-sm" aria-hidden="true"></div>
      </div>
      <div class="poster-live-meta">
        <div class="row-between"><strong>正在提交创作任务…</strong>${runningElapsed(submittingSince)}</div>
        <div class="poster-gen-bar"><i style="width:12%"></i></div>
        <span class="meta">正在锁定素材并分配绘图通道</span>
      </div>
    </div>`);
  }
  for (const job of activeJobs) {
    const format = posterFormatById(job.context?.formatId || "main");
    const elapsed = Number.isFinite(job.created) ? jobSeconds(job.created) : 0;
    const prog = posterProgressInfo(elapsed, job.status);
    const previewHtml = job.previewVersion ? jobPreview(job) : "";
    cards.push(`<div class="poster-live-card" data-live-job="${esc(job.id)}">
      <div class="poster-live-visual">
        <div class="poster-gen-aurora" aria-hidden="true"></div>
        <div class="poster-gen-scanline" aria-hidden="true"></div>
        ${previewHtml ? `<div class="poster-live-preview-img">${previewHtml}</div>` : '<div class="poster-gen-orb is-sm" aria-hidden="true"></div>'}
      </div>
      <div class="poster-live-meta">
        <div class="row-between">
          <strong>${esc(job.label || posterFormatLabel(format))}</strong>
          ${runningElapsed(job.created)}
        </div>
        <div class="poster-gen-bar"><i data-poster-progress-fill data-job-since="${job.created}" data-job-status="${job.status}" style="width:${prog.pct}%"></i></div>
        <div class="row-between">
          <span class="meta" data-poster-stage-copy data-job-since="${job.created}" data-job-status="${job.status}">${prog.stage}</span>
          <span class="poster-live-pct" data-poster-progress-pct data-job-since="${job.created}" data-job-status="${job.status}">${prog.pct}%</span>
        </div>
      </div>
    </div>`);
  }
  if (!cards.length) return "";
  return `<section class="poster-live-deck" aria-live="polite" aria-label="正在生成的海报任务">
    <div class="poster-live-deck-head">
      <span class="poster-live-badge"><i class="poster-live-dot"></i> AI 正在创作中（${Math.max(1, activeJobs.length)} 张）</span>
      <span class="meta">完成后将自动替换并呈现在下方画布</span>
    </div>
    <div class="poster-live-grid">${cards.join("")}</div>
  </section>`;
}

function posterQuickStartStage(source) {
  return `<div class="poster-empty-stage">
    <div class="poster-drop-hero" data-drop-target="poster-product">
      ${source ? `<div class="poster-hero-thumb">${uploadArtwork(ui.file[source], "poster-source:" + source, true, "poster-source-preview")}
        <div class="poster-hero-copy">
          <span class="poster-badge-ready">✓ 已添加${source === "poster-product" ? "产品主图" : "参考图"}</span>
          <strong>${esc(ui.file[source].name)}</strong>
          <p class="meta">点击左侧 <b>✨ AI 帮写文案</b> 自动生成吸睛标题和画面构思，再点底部生成即可出商业大片。</p>
          <div class="row">
            ${button("✨ AI 帮写文案与构思", "poster-ideate", "", "primary", pending.has("poster-ideate") ? "disabled" : "")}
            ${button("更换图片", "file", source, "secondary")}
          </div>
        </div></div>` :
      `<div class="poster-empty-copy">
        <div class="poster-empty-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 8h8M8 12h5m-5 5 3-2.5 2.5 2 2.5-2.5 2 3"/></svg></div>
        <strong>三步做出商业级海报</strong>
        <p class="meta">拖入商品图 → AI 帮写文案或选个风格 → 一键出 2 套大片，满意后再延展全渠道尺寸。</p>
        <div class="row">${button("上传产品主图", "file", "poster-product", "primary")}</div>
      </div>`}
    </div>
    <div class="poster-starter-block">
      <div class="row-between"><h3>不知道怎么写？点个范例试试</h3><span class="meta">一键填入完整商业海报方案</span></div>
      <div class="poster-starter-grid">${posterStarterExamples.map(ex => `<button type="button" class="poster-starter-card" data-action="poster-apply-example" data-value="${ex.id}">
        <span class="poster-starter-badge">${ex.badge}</span>
        <strong>${esc(ex.title)}</strong>
        <small>${esc(ex.subtitle)}</small>
      </button>`).join("")}</div>
    </div>
  </div>`;
}

function posterReferenceStage() {
  const slots = posterReferenceTargets.filter(target => ui.file[target]?.url);
  if (!slots.length) {
    return `<div class="poster-stage-art poster-stage-reference" data-drop-target="poster-product">
      <div class="poster-await"><div class="poster-empty-copy"><strong>还没有上传参考原图</strong>
        <p>把产品照片或喜欢的风格图拖到这里，AI 会精准保留产品外观。</p>
        ${button("添加产品主图", "file", "poster-product", "secondary")}</div></div></div>`;
  }
  return `<div class="poster-ref-stage" data-drop-target="poster-product">
    ${slots.map(slot => `<article class="poster-ref-card">
      <div class="poster-ref-media">${uploadArtwork(ui.file[slot], "poster-source:" + slot, true, "poster-source-preview")}</div>
      <div class="row-between">
        <div><strong>${slot === "poster-product" ? "产品主图（锁定外观）" : "风格参考图"}</strong>
          <p class="meta">${esc(ui.file[slot].name)}</p></div>
        <div class="row">${button("更换", "file", slot, "secondary")}${button("移除", "detach-file", slot, "ghost")}</div>
      </div>
    </article>`).join("")}
  </div>`;
}

function posterExtendDrawer(poster, baseItem, allResults, submitting, languageBusy) {
  if (!poster.extendOpen || !baseItem?.asset) return "";
  const active = activePosterFormats();
  const readySet = new Set(allResults.filter(item => item.asset).map(item => item.format.id));
  const targets = Array.isArray(poster.extendTargets) ? poster.extendTargets : [];
  const chosenTargets = posterFormats.filter(f => targets.includes(f.id));
  const submittable = chosenTargets.filter(f => !active.has(f.id));
  const refCount = posterExtendReferenceIds(baseItem.asset.id).length;
  const model = modelFor("image", refCount > 1 ? "multiReference" : "reference", poster.model).selected;
  const estPoints = model ? points(model.price * submittable.length) : "—";

  return `<section class="poster-extend-drawer" aria-label="一键延展多尺寸">
    <div class="poster-extend-head">
      <div class="poster-extend-base">
        <div class="poster-extend-thumb">${posterArtwork(baseItem.format, baseItem.asset)}</div>
        <div>
          <strong>延展至其他渠道尺寸</strong>
          <p class="meta">沿用当前「${esc(posterFormatLabel(baseItem.format))}」风格与版式${ui.file["poster-product"] ? "，并锁定原产品图外观" : ""}，按新比例独立构图。</p>
        </div>
      </div>
      ${button("收起", "poster-extend-close", "", "ghost")}
    </div>
    <div class="poster-extend-bundles">
      <span class="meta">推荐套装：</span>
      ${posterExtendBundles.map(b => button(`${b.name} (${b.formats.length})`, "poster-extend-bundle", b.id, "secondary", `title="${esc(b.desc)}"`)).join("")}
      ${button("清空", "poster-extend-bundle", "clear", "ghost")}
    </div>
    <div class="poster-extend-grid">${posterFormats.map(item => {
      const checked = targets.includes(item.id);
      const hasReady = readySet.has(item.id);
      const isBase = item.id === baseItem.format.id;
      const busy = active.has(item.id);
      return `<button type="button" class="poster-extend-tile${checked ? " is-checked" : ""}" data-action="poster-extend-toggle" data-value="${item.id}" aria-pressed="${checked}" ${busy ? "disabled" : ""}>
        ${posterRatioIcon(item.width, item.height)}
        <span class="poster-extend-tile-copy">
          <b>${esc(posterFormatLabel(item))}</b>
          <small>${item.ratio} · ${item.width}×${item.height}</small>
        </span>
        ${busy ? '<em class="poster-tile-tag is-busy">生成中</em>' : isBase ? '<em class="poster-tile-tag">当前基准</em>' : hasReady ? '<em class="poster-tile-tag is-ready">已有</em>' : ""}
      </button>`;
    }).join("")}</div>
    <div class="poster-extend-foot">
      <span class="meta">已选 <b>${submittable.length}</b> 个尺寸${model ? ` · 预计 <b>${estPoints}</b> 积分` : ""}</span>
      <div class="row">
        ${button("取消", "poster-extend-close", "", "ghost")}
        ${button(submittable.length ? `确认延展（${submittable.length} 张）` : "请先勾选尺寸", "poster-extend-submit", baseItem.key, "primary", !submittable.length || submitting || languageBusy ? "disabled" : "")}
      </div>
    </div>
  </section>`;
}

function posterFocusStage(poster, visibleResults, submitting, languageBusy) {
  const focused = posterResolveFocus(visibleResults, poster);
  if (!focused) {
    return `<div class="poster-empty-stage"><div class="poster-empty-copy">
      <strong>还没有已定稿的海报</strong>
      <p class="meta">在「作品画廊」里看到满意的作品，点击 <b>☆ 设为定稿</b> 即可收入这里。</p>
      ${button("返回作品画廊", "poster-tab", "results", "secondary")}
    </div></div>`;
  }
  const approved = isPosterResultApproved(focused, poster);
  const label = posterFormatLabel(focused.format);
  const isActive = Boolean(focused.job && activeJob(focused.job));
  const elapsed = isActive && Number.isFinite(focused.job.created) ? jobSeconds(focused.job.created) : 0;
  const prog = isActive ? posterProgressInfo(elapsed, focused.job.status) : null;
  const refineOpen = Boolean(poster.refineOpen);

  return `<div class="poster-focus-shell">
    <div class="poster-focus-canvas">
      <div class="poster-focus-meta">
        <div class="row">
          <strong>${esc(label)}</strong>
          <span class="poster-pill-subtle">第 ${focused.version} 版 · ${focused.format.ratio} (${focused.format.width}×${focused.format.height})</span>
          ${focused.job?.context?.sourceAssetId ? '<span class="poster-pill-accent">微调/延展</span>' : ""}
        </div>
        <div class="row">
          ${focused.asset ? `<button type="button" class="btn ${approved ? "btn-accent-outline" : "btn-secondary"} poster-approve-btn" data-action="poster-approve" data-value="${esc(focused.key)}" aria-pressed="${approved}">${approved ? "★ 已定稿" : "☆ 设为定稿"}</button>` : ""}
        </div>
      </div>

      <div class="poster-focus-viewport">
        ${focused.asset
          ? `<span class="meta poster-preview-pending" role="status">正在加载高清预览…</span><div class="poster-focus-art" draggable="true" data-studio-asset="${esc(focused.asset.id)}" data-poster-art="${focused.format.id}" data-asset="${esc(focused.asset.id)}" title="右键可复制图片；按住可拖动到左侧作为参考图">${posterArtwork(focused.format, focused.asset)}</div>`
          : `<div class="poster-gen-canvas is-hero">
              <div class="poster-gen-aurora" aria-hidden="true"></div>
              <div class="poster-gen-scanline" aria-hidden="true"></div>
              <div class="poster-gen-center">
                <div class="poster-gen-orb" aria-hidden="true"></div>
                <strong data-poster-stage-copy data-job-since="${focused.job?.created || ""}" data-job-status="${focused.job?.status || "running"}">${prog ? prog.stage : `正在生成 ${esc(label)}…`}</strong>
                <div class="poster-gen-bar is-lg"><i data-poster-progress-fill data-job-since="${focused.job?.created || ""}" data-job-status="${focused.job?.status || "running"}" style="width:${prog ? prog.pct : 15}%"></i></div>
                <div class="poster-result-status" data-poster-job="${focused.format.id}" data-job-id="${esc(focused.job?.id || "")}" data-asset="">${outputJobStatus(focused.job, "")}</div>
                <span data-poster-job-error="${focused.format.id}" data-job-id="${esc(focused.job?.id || "")}" data-asset="">${jobErrorLink(focused.job)}</span>
              </div>
            </div>`}
      </div>

      ${focused.asset ? `<div class="poster-focus-bar">
        <div class="row poster-focus-primary-actions">
          ${button("📐 延展多尺寸", "poster-extend-open", focused.key, poster.extendOpen ? "accent-outline" : "primary", submitting || languageBusy ? "disabled" : "")}
          ${button(refineOpen ? "收起改图" : "✨ 改图微调", "poster-refine-toggle", "", refineOpen ? "accent-outline" : "secondary")}
          ${button("下载 PNG", "poster-download", focused.key, "secondary")}
          ${button("图片编辑", "poster-edit", focused.key, "ghost")}
          ${button("3D 样机", "open-mockup-asset", focused.asset.id, "ghost", `data-mockup-preset="standee"`)}
          ${button("存素材", "poster-save-single", focused.key, "ghost", ui.uploading ? "disabled" : "")}
        </div>
        <div class="poster-result-status" data-poster-job="${focused.format.id}" data-job-id="${esc(focused.job?.id || "")}" data-asset="${esc(focused.asset.id)}">${outputJobStatus(focused.job, focused.asset.id)}</div>
      </div>

      ${refineOpen ? `<div class="poster-refine-box">
        <div class="poster-refine-quick">
          ${posterQuickRefines.map((item, idx) => `<button type="button" class="poster-chip-btn" data-action="poster-quick-refine" data-value="${idx}">${esc(item.label)}</button>`).join("")}
        </div>
        <div class="poster-refine-row">
          <input type="text" class="input" data-field="poster-refine-text" maxlength="500" value="${esc(poster.refineText || "")}" placeholder="直接说怎么改，例如：主标题再放大、背景换成暖木桌、多加一些卖点标签…">
          ${button("✨ 开始微调", "poster-refine-submit", focused.key, "primary", submitting || languageBusy ? "disabled" : "")}
        </div>
      </div>` : ""}` : ""}
    </div>

    ${visibleResults.length > 1 ? `<div class="poster-filmstrip-wrap">
      <div class="poster-filmstrip" data-poster-scroll="filmstrip" role="listbox" aria-label="方案切换列表">
        ${visibleResults.map(item => {
          const isCurrent = item.key === focused.key;
          const itemApproved = isPosterResultApproved(item, poster);
          const itemActive = Boolean(item.job && activeJob(item.job));
          return `<button type="button" class="poster-thumb-card${isCurrent ? " is-current" : ""}${itemApproved ? " is-approved" : ""}${itemActive ? " is-generating" : ""}" data-action="poster-focus" data-value="${esc(item.key)}" aria-selected="${isCurrent}"${item.asset ? ` draggable="true" data-studio-asset="${esc(item.asset.id)}" title="点击切换，拖动到左侧可设为参考图"` : ""}>
            <div class="poster-thumb-media">
              ${item.asset ? `<div data-poster-art="${item.format.id}" data-asset="${esc(item.asset.id)}">${posterArtwork(item.format, item.asset)}</div>` :
                `<div class="poster-thumb-pending"><div class="poster-gen-aurora"></div><div class="poster-gen-orb is-xs"></div><span>生成中</span></div>`}
              ${itemApproved ? '<span class="poster-thumb-star" title="已定稿">★</span>' : ""}
            </div>
            <span class="poster-thumb-label"><b>${esc(posterFormatLabel(item.format))}</b><small>第${item.version}版 · ${item.format.ratio}</small></span>
          </button>`;
        }).join("")}
      </div>
    </div>` : ""}
  </div>`;
}

function posterQuickCreatorForm(poster, count, primaryFormat, textMode, styleCard, batchCount) {
  const visibleFormats = poster.showAllFormats ? posterFormats : posterFormats.filter(f => f.featured || f.id === primaryFormat.id);
  const modelCap = count > 1 ? "multiReference" : count ? "reference" : "generate";
  const currentModel = modelFor("image", modelCap, poster.model).selected;
  const estCost = currentModel ? points(currentModel.price * batchCount) : "—";
  const ideating = pending.has("poster-ideate");

  return `<div class="stack poster-form-sections">
    <section class="poster-step-card">
      <div class="poster-step-title"><span class="poster-step-num">1</span><h3>产品与参考素材 <small class="meta">支持图片 / SVG / GIF / PDF 资料</small></h3></div>
      ${posterRefPool(true)}
      ${posterBadgeSection(poster)}
    </section>

    <section class="poster-step-card">
      <div class="row-between poster-step-title-row">
        <div class="poster-step-title"><span class="poster-step-num">2</span><h3>海报内容与文案</h3></div>
        <button type="button" class="btn btn-accent-outline poster-ideate-btn" data-action="poster-ideate" ${ideating ? "disabled" : ""} title="根据产品图或主题，自动写出主标题、卖点与商业画面构思">
          ${ideating ? "AI 构思中…" : "✨ AI 帮写文案"}
        </button>
      </div>
      <div class="poster-copy-fields">
        <label class="field"><span class="poster-field-label">主标题</span><input class="input" data-field="poster-title" maxlength="30" value="${esc(poster.title || "")}" placeholder="不填则由 AI 按主题自动设计大标题"></label>
        <div class="poster-copy-row-2">
          <label class="field"><span class="poster-field-label">卖点 / 副标题</span><input class="input" data-field="poster-subtitle" maxlength="40" value="${esc(poster.subtitle || "")}" placeholder="如：IH加热 · 限时直降"></label>
          <label class="field"><span class="poster-field-label">活动标签</span><input class="input" data-field="poster-date" maxlength="32" value="${esc(poster.date || "")}" placeholder="如：新品首发"></label>
        </div>
      </div>
      <div class="field poster-idea-field">
        <div class="row-between">
          <label for="image-prompt">画面氛围想法 <small class="meta">选填</small></label>
          ${button("AI 润色", "optimize-prompt", "quick", "ghost")}
        </div>
        <textarea id="image-prompt" class="textarea poster-idea-textarea" maxlength="2000" data-field="poster-prompt" placeholder="简单写一句想要的场景或气氛（留空也可直接出大片）">${esc(poster.prompt || "")}</textarea>
      </div>
    </section>

    <section class="poster-step-card">
      <div class="poster-step-title"><span class="poster-step-num">3</span><h3>视觉风格</h3></div>
      <div class="poster-style-grid" role="group" aria-label="视觉风格">${posterStyleCards.map(card => `
        <button type="button" class="poster-style-card${styleCard.id === card.id ? " is-selected" : ""}" data-action="poster-style" data-value="${card.id}" aria-pressed="${styleCard.id === card.id}">
          <span class="poster-style-swatch" style="background:${card.swatch}" aria-hidden="true"></span>
          <b>${card.name}</b>
        </button>`).join("")}
      </div>
    </section>

    <section class="poster-step-card">
      <div class="row-between poster-step-title-row">
        <div class="poster-step-title"><span class="poster-step-num">4</span><h3>尺寸与张数</h3></div>
        <button type="button" class="btn btn-ghost poster-more-btn" data-action="poster-toggle-formats">${poster.showAllFormats ? "收起 ▴" : "全部 12 尺寸 ▾"}</button>
      </div>
      <div class="poster-format-pills" role="group" aria-label="主海报用途">${visibleFormats.map(item => `
        <button type="button" class="poster-format-pill${item.id === primaryFormat.id ? " is-selected" : ""}" data-action="poster-primary-format" data-value="${item.id}" aria-pressed="${item.id === primaryFormat.id}">
          ${posterRatioIcon(item.width, item.height)}
          <span><b>${esc(posterFormatLabel(item))}</b><small>${item.ratio}</small></span>
        </button>`).join("")}
      </div>
      <div class="row-between poster-qty-row">
        <span class="meta">本次生成方案数</span>
        <div class="poster-seg-mini" role="group" aria-label="生成方案数">
          <button type="button" data-action="poster-batch-count" data-value="1" aria-pressed="${batchCount === 1}">1 张</button>
          <button type="button" data-action="poster-batch-count" data-value="2" aria-pressed="${batchCount === 2}">2 张对比</button>
        </div>
      </div>
    </section>

    <details class="poster-collapse poster-advanced-box"${poster.advancedOpen ? " open" : ""}>
      <summary><span>高级设置</span><small class="meta">${currentModel ? `${esc(currentModel.name)}` : "模型/排版/Logo"}</small></summary>
      <div class="stack poster-collapse-body">
        ${modelSelect("poster-model", "image", modelCap, poster.model, "生图模型")}
        <label class="field">文字排版模式<select class="input" data-field="poster-text-mode-select">
          <option value="ai"${textMode === "ai" ? " selected" : ""}>AI 原生商业排版（推荐，画面内容丰富）</option>
          <option value="overlay"${textMode === "overlay" ? " selected" : ""}>纯净底图 + 叠加文字/Logo/二维码</option>
        </select></label>
        ${textMode === "overlay" ? `<div class="poster-marks">${posterUpload("logo", "品牌 Logo", "左下角", true)}${posterUpload("qr", "二维码", "右下角", true)}</div>` : ""}
        <label class="commercial-check"><input type="checkbox" data-field="poster-prompt-only" ${poster.promptOnly ? "checked" : ""}>完全按上方画面框作为完整提示词直出（专家模式）</label>
        <div class="row">${button("带要求优化", "optimize-prompt", "directed", "ghost")}${button("优化规则", "prompt-rules", "", "ghost")}${button("放大编辑", "expand-prompt", "", "ghost")}</div>
      </div>
    </details>
  </div>`;
}

function posterView() {
  const poster = state.poster;
  const primaryFormat = posterFormatById(posterPrimaryFormatId(poster));
  const source = posterPreviewSource();
  const results = posterResults();
  const completed = results.filter(item => item.asset);
  const approvedResults = completed.filter(item => isPosterResultApproved(item, poster));
  const uniqueFormatsCount = new Set(completed.map(item => item.format.id)).size;
  const tab = poster.previewTab || "results";
  const batch = posterBatchState(poster);
  const hasBatchCards = batch.cards.length > 0;
  const advisor = poster.mode === "advisor";
  const effectiveTab = (tab === "batch" && (advisor || hasBatchCards))
    ? "batch"
    : (tab === "reference" || tab === "approved" || tab === "results")
      ? tab
      : (advisor ? "batch" : "results");
  const count = new Set(posterReferenceTargets.map(target => ui.file[target]?.id || ui.file[target]?.url).filter(Boolean)).size;
  const activeJobs = activePosterJobs();
  const submittingSince = live.imageSubmissions.get("poster");
  const submitting = pending.has("poster");
  const languageBusy = pending.has("poster-advisor") || pending.has("poster-batch-plan");
  const textMode = posterTextMode(poster);
  const styleCard = posterStyleCard(poster);
  const batchCount = posterBatchCount(poster);
  const galleryMode = poster.galleryMode === "grid" ? "grid" : "focus";
  const visibleResults = effectiveTab === "approved" ? approvedResults : results;
  const baseForExtend = posterResult(poster.extendSourceKey) || posterResolveFocus(completed, poster);
  const modelCap = count > 1 ? "multiReference" : count ? "reference" : "generate";
  const currentModel = modelFor("image", modelCap, poster.model).selected;
  const selectedBatchCards = batch.cards.filter(card => card.selected !== false);
  const batchQueueStats = posterBatchQueueStats(poster);
  const estGenerateCost = currentModel ? points(currentModel.price * (advisor ? Math.max(1, selectedBatchCards.length) : batchCount)) : "";

  return page("海报工作台", `<div class="poster-topbar">
    <div id="poster-project-controls" class="poster-project-controls">${workspaceProjects.posterHistory()}</div>
    ${posterStepBar(completed.length, approvedResults.length, uniqueFormatsCount, activeJobs.length)}
  </div>
  <div class="poster-studio poster-studio-v2"${workspaceProjects.posterSwitching() ? " inert" : ""}>
    <aside class="card poster-controls poster-creator-pane">
      <div class="poster-creator-header">
        <div class="poster-mode-tabs" role="tablist" aria-label="创作方式">
          <button type="button" role="tab" data-action="poster-mode" data-value="manual" aria-selected="${!advisor}" aria-pressed="${!advisor}">⚡ 快速创作</button>
          <button type="button" role="tab" data-action="poster-mode" data-value="advisor" aria-selected="${advisor}" aria-pressed="${advisor}">✨ AI 套图策划</button>
        </div>
      </div>

      <div class="poster-control-fields" data-poster-scroll="controls">
        ${advisor
          ? posterBatchPlannerPanel(poster, batch, count, languageBusy)
          : posterQuickCreatorForm(poster, count, primaryFormat, textMode, styleCard, batchCount)}
      </div>

      <div class="poster-output poster-creator-footer">
        ${advisor
          ? (hasBatchCards
            ? `<button type="button" class="btn btn-primary poster-generate-cta${batchQueueStats.activeCount || batchQueueStats.queuedCount ? " is-busy" : ""}" data-action="poster-batch-run" ${!selectedBatchCards.length || languageBusy || batchQueueStats.activeCount || batchQueueStats.queuedCount ? "disabled" : ""}>
                <span>${batchQueueStats.activeCount || batchQueueStats.queuedCount
                  ? `生成中 ${batchQueueStats.activeCount} · 排队 ${batchQueueStats.queuedCount}`
                  : `🚀 一键生成（${selectedBatchCards.length} 张）`}</span>
                ${estGenerateCost && !(batchQueueStats.activeCount || batchQueueStats.queuedCount) ? `<small>约 ${estGenerateCost} 积分</small>` : ""}
              </button>`
            : `<button type="button" class="btn btn-primary poster-generate-cta${languageBusy ? " is-busy" : ""}" data-action="poster-batch-plan" ${languageBusy ? "disabled" : ""}>
                <span>${languageBusy ? "✨ AI 正在流式策划…" : `✨ AI 批量策划（${batch.count} 套）`}</span>
                <small>${languageBusy ? `<i data-batch-btn-timer>${posterBatchStream.active ? ((Date.now() - posterBatchStream.startedAt) / 1000).toFixed(1) + "s" : "0.0s"}</i>` : "先提案后出图"}</small>
              </button>`)
          : `<button type="button" class="btn btn-primary poster-generate-cta${activeJobs.length || submitting ? " is-busy" : ""}" data-action="poster-generate-master" ${submitting || languageBusy ? "disabled" : ""}>
              <span>${submitting ? "正在提交任务…" : `✨ 生成主海报（${batchCount} 张）`}</span>
              ${estGenerateCost ? `<small>约 ${estGenerateCost} 积分</small>` : ""}
            </button>`}
      </div>
    </aside>

    <section class="card poster-stage poster-workspace-pane">
      <div class="poster-stage-toolbar">
        <div class="row poster-stage-switch" role="tablist" aria-label="画布视图">
          ${advisor || hasBatchCards ? button(`✨ 套图提案${hasBatchCards ? ` (${batch.cards.length})` : ""}`, "poster-tab", "batch", effectiveTab === "batch" ? "secondary" : "ghost", `aria-pressed="${effectiveTab === "batch"}"`) : ""}
          ${button(`作品画廊 ${results.length}`, "poster-tab", "results", effectiveTab === "results" ? "secondary" : "ghost", `aria-pressed="${effectiveTab === "results"}"`)}
          ${button(`★ 已定稿 ${approvedResults.length}`, "poster-tab", "approved", effectiveTab === "approved" ? "secondary" : "ghost", `aria-pressed="${effectiveTab === "approved"}"`)}
          ${button(`参考原图${count ? ` (${count})` : ""}`, "poster-tab", "reference", effectiveTab === "reference" ? "secondary" : "ghost", `aria-pressed="${effectiveTab === "reference"}"`)}
        </div>
        <div class="row poster-stage-actions">
          ${effectiveTab !== "reference" && effectiveTab !== "batch" && results.length > 1 ? `<button type="button" class="btn btn-ghost poster-view-toggle" data-action="poster-gallery-mode" data-value="${galleryMode === "grid" ? "focus" : "grid"}">${galleryMode === "grid" ? "切回大图精看" : "网格平铺全部"}</button>` : ""}
          ${completed.length && approvedResults.length ? button(`打包全部 (${completed.length})`, "export-poster", "", "ghost", ui.uploading ? "disabled" : "") : ""}
          ${approvedResults.length
            ? button(`打包定稿 (${approvedResults.length})`, "poster-export-approved", "", "primary", ui.uploading ? "disabled" : "")
            : (completed.length ? button(`打包下载 (${completed.length})`, "export-poster", "", "secondary", ui.uploading ? "disabled" : "") : "")}
        </div>
      </div>

      ${posterExtendDrawer(poster, baseForExtend, results, submitting, languageBusy)}

      <div class="poster-workspace-body" data-poster-scroll="gallery">
        ${effectiveTab === "results" ? posterLiveProgressDeck(activeJobs, submittingSince) : ""}
        ${effectiveTab === "batch"
          ? posterBatchMatrixStage(poster, batch, languageBusy)
          : effectiveTab === "reference"
            ? posterReferenceStage()
            : !results.length && !activeJobs.length && submittingSince === undefined
              ? posterQuickStartStage(source)
              : !visibleResults.length && effectiveTab === "results"
                ? ""
                : galleryMode === "focus"
                  ? posterFocusStage(poster, visibleResults, submitting, languageBusy)
                  : (visibleResults.length
                    ? `<div class="poster-gallery poster-gallery-v2" tabindex="0" role="region" aria-label="海报生成结果">${posterGallery(posterFormats, effectiveTab === "approved")}</div>`
                    : `<div class="poster-empty-stage"><div class="poster-empty-copy"><strong>还没有已定稿的海报</strong><p class="meta">在「作品画廊」里给满意的作品点亮 <b>☆ 设为定稿</b> 即可收入这里。</p>${button("返回作品画廊", "poster-tab", "results", "secondary")}</div></div>`)}
      </div>
    </section>
  </div>`, "poster-editor");
}

function updatePosterPreview() {
  for (const preview of content.querySelectorAll("[data-poster-art]")) {
    const format = posterFormats.find(item => item.id === preview.dataset.posterArt);
    if (format) preview.innerHTML = posterArtwork(format, ui.files.find(file => file.id === preview.dataset.asset));
  }
}

function posterExtendReferenceIds(baseAssetId) {
  const productId = ui.file["poster-product"]?.id;
  const ids = [];
  if (productId) ids.push(productId);
  if (baseAssetId && !ids.includes(baseAssetId)) ids.push(baseAssetId);
  return ids;
}

async function ideatePosterCopy() {
  if (!requireAccount(() => ideatePosterCopy())) return;
  if (pending.has("poster-ideate")) return;
  const poster = state.poster;
  const model = modelFor("chat", "text", poster.languageModel).selected;
  if (!model) return notify("请先在后台设置上架语言模型。");
  const imageIds = posterReferences();
  const docIds = typeof posterDocIds === "function" ? posterDocIds() : [];
  const topic = [poster.title, poster.subtitle, poster.prompt].filter(Boolean).join(" ").trim();
  if (!imageIds.length && !docIds.length && !topic) {
    return notify("请先上传产品图/参考资料，或在主标题/画面框里写几个关键词（如：电饭煲促销）。");
  }
  const styleCard = posterStyleCard(poster);
  const format = posterFormatById(posterPrimaryFormatId(poster));
  const owner = identity;
  pending.set("poster-ideate", true);
  if (ui.route === "poster") render();
  try {
    const result = await api("poster/ideate", "POST", {
      modelId: model.id,
      tokenRates: model.tokenRates,
      requestId: crypto.randomUUID(),
      topic,
      styleName: styleCard.name,
      formatName: posterFormatLabel(format),
      assetIds: imageIds,
      docIds,
      productId: ui.file["poster-product"]?.id || null
    });
    if (owner !== identity || poster !== state.poster) return;
    if (result?.billing) updateWallet(result.billing);
    const idea = result?.idea;
    if (idea) {
      if (idea.title) poster.title = idea.title;
      if (idea.subtitle) poster.subtitle = idea.subtitle;
      if (idea.date) poster.date = idea.date;
      if (idea.prompt) poster.prompt = idea.prompt;
      poster.textMode = "ai";
      poster.promptOnly = false;
      save();
      notify("AI 已为你生成完整海报文案与商业画面构思，可直接点底部按钮出图！");
    }
  } catch (error) {
    notify(error.message || "AI 帮写文案失败，请稍后重试。");
  } finally {
    if (owner === identity) {
      pending.delete("poster-ideate");
      if (ui.route === "poster") render();
    }
  }
}

function createPosterMaster() {
  if (ui.uploading) return notify("正在添加素材，请稍等。");
  if (!requireAccount(() => createPosterMaster())) return;
  const poster = state.poster;
  const advisor = poster.mode === "advisor";
  if (advisor) {
    if (poster.proposal?.promptVersion !== 2) return notify("请先和 AI 沟通并点击「整理出图方案」。");
    const suggested = poster.proposal.formats?.length ? poster.proposal.formats : [posterPrimaryFormatId(poster)];
    poster.exports = suggested;
    return createPosterVisual();
  }
  const format = posterFormatById(posterPrimaryFormatId(poster));
  const styleCard = posterStyleCard(poster);
  const textMode = posterTextMode(poster);
  const useDirectPrompt = Boolean(poster.promptOnly);
  const promptOnly = useDirectPrompt || textMode === "ai";
  const imageIds = posterReferences();
  const title = poster.title?.trim();
  const subtitle = poster.subtitle?.trim();
  const rawPrompt = poster.prompt?.trim();
  if (!rawPrompt && !title && !subtitle && !imageIds.length) {
    return notify("请先上传产品主图，或输入主标题/画面想法。");
  }
  const model = modelFor("image", imageIds.length > 1 ? "multiReference" : imageIds.length ? "reference" : "generate", poster.model).selected;
  if (model && imageIds.length > model.maxReferences) return notify(`当前模型最多接收 ${model.maxReferences} 张参考图。`);

  const count = posterBatchCount(poster);
  const active = live.allJobs.filter(job => job.scope === "poster" && activeJob(job) &&
    job.context?.documentId === poster.documentId && (job.context?.formatId || "main") === format.id);
  const busySlots = new Set(active.map(job => job.context?.variantSlot || ""));
  const batchToken = Date.now().toString(36).slice(-4);
  const inputs = [];
  const shot = posterPresetFor(poster, format);

  for (let i = 1; i <= count; i++) {
    const slot = count > 1 ? `m${batchToken}_${i}` : `m${batchToken}`;
    if (busySlots.has(slot)) continue;
    const label = `海报 · ${posterFormatLabel(format)}${count > 1 ? ` 方案${i}` : ""}`;
    if (promptOnly) {
      const fullDesc = useDirectPrompt && rawPrompt
        ? rawPrompt
        : posterComposeStructuredPrompt(poster, format, styleCard, count > 1 ? i : 0);
      inputs.push({
        label,
        size: `${format.width}x${format.height}`,
        imageIds,
        context: {formatId: format.id, posterPromptOnly: true, variantSlot: slot},
        prompt: posterFullImagePrompt(format, imageIds, fullDesc)
      });
    } else {
      const desc = rawPrompt || [title, subtitle].filter(Boolean).join("，") || "突出参考图中的商品";
      inputs.push({
        label,
        size: `${format.width}x${format.height}`,
        imageIds,
        context: {
          formatId: format.id,
          posterShot: shot,
          variantSlot: slot,
          posterCopy: {
            title: shot === "studio" ? "" : poster.title || "",
            subtitle: shot === "studio" ? "" : poster.subtitle || "",
            date: shot === "studio" ? "" : poster.date || "",
            logoId: shot === "studio" ? "" : ui.file.logo?.id || "",
            qrId: shot === "studio" ? "" : ui.file.qr?.id || ""
          }
        },
        prompt: posterImagePrompt(format, poster, imageIds, desc, shot, styleCard, count > 1 ? i : 0)
      });
    }
  }
  if (!inputs.length) return notify("当前尺寸已有方案正在生成，请稍候。");
  poster.selected = format.id;
  poster.exports = [format.id];
  return confirmImages("poster", model, inputs, () => {
    poster.previewTab = "results";
    poster.focusedKey = "";
    poster.extendOpen = false;
  }, null, `${posterFormatLabel(format)} · ${inputs.length} 套主方案`);
}

function refinePosterResult(key) {
  if (ui.uploading) return notify("正在添加素材，请稍等。");
  const item = posterResult(key);
  if (!item?.asset) return notify("请先选择一张已生成的海报。");
  const poster = state.poster;
  const note = (poster.refineText || "").trim();
  if (!note) {
    content.querySelector('[data-field="poster-refine-text"]')?.focus();
    return notify("请先输入你想怎么修改这张海报。");
  }
  if (!requireAccount(() => refinePosterResult(key))) return;

  const imageIds = posterExtendReferenceIds(item.asset.id);
  const model = modelFor("image", imageIds.length > 1 ? "multiReference" : "reference", poster.model).selected;
  if (model && imageIds.length > model.maxReferences) return notify(`当前模型最多接收 ${model.maxReferences} 张参考图。`);

  const slot = `r${Date.now().toString(36).slice(-6)}`;
  const extraIds = {basePosterId: item.asset.id, kind: "refine"};
  const format = item.format;

  const input = {
    label: `海报微调 · ${posterFormatLabel(format)}`,
    size: `${format.width}x${format.height}`,
    imageIds,
    context: {
      formatId: format.id,
      variantSlot: slot,
      sourceAssetId: item.asset.id,
      posterPromptOnly: true
    },
    prompt: posterFullImagePrompt(format, imageIds, [
      `基于当前海报进行定向升级微调：\n【用户修改要求】${note}`,
      poster.title?.trim() ? `确保清晰呈现主标题「${poster.title.trim()}」。` : "",
      poster.subtitle?.trim() ? `确保清晰呈现卖点副标题「${poster.subtitle.trim()}」。` : "",
      "其余未要求改动的产品外观与良好元素保持一致，大幅提升整体平面设计感与商业质感。"
    ].filter(Boolean).join("\n"), extraIds)
  };

  return confirmImages("poster", model, [input], () => {
    poster.refineText = "";
    poster.refineOpen = false;
    poster.previewTab = "results";
    poster.focusedKey = "";
  }, null, `基于「${posterFormatLabel(format)} 第${item.version}版」微调`);
}

function extendPosterFormats(baseKey) {
  if (ui.uploading) return notify("正在添加素材，请稍等。");
  const baseItem = posterResult(baseKey);
  if (!baseItem?.asset) return notify("请先选择一张满意的海报作为视觉基准。");
  const poster = state.poster;
  const targets = Array.isArray(poster.extendTargets) ? poster.extendTargets : [];
  const selected = posterFormats.filter(f => targets.includes(f.id));
  if (!selected.length) return notify("请至少勾选 1 个要延展的目标尺寸。");
  if (!requireAccount(() => extendPosterFormats(baseKey))) return;

  const active = activePosterFormats();
  const formats = selected.filter(f => !active.has(f.id));
  if (!formats.length) return notify("所选尺寸均在生成中，请稍候。");

  const imageIds = posterExtendReferenceIds(baseItem.asset.id);
  const model = modelFor("image", imageIds.length > 1 ? "multiReference" : "reference", poster.model).selected;
  if (model && imageIds.length > model.maxReferences) return notify(`当前模型最多接收 ${model.maxReferences} 张参考图。`);

  const extraIds = {basePosterId: baseItem.asset.id, kind: "extend"};
  const token = Date.now().toString(36).slice(-4);

  const inputs = formats.map(format => {
    const slot = `e${token}`;
    const promptBody = [
      `这是已定稿主海报的多尺寸系列延展版本，目标用途为「${posterFormatLabel(format)}（${format.ratio}）」。`,
      "请严格延续基准主海报的视觉风格、配色方案、光影质感与标题文字设计语言，根据新画幅比例重新科学排布主体与文字位置，绝不拉伸或裁切主体与文字。",
      poster.title?.trim() ? `保持主标题「${poster.title.trim()}」` : "",
      poster.subtitle?.trim() ? `保持副标题「${poster.subtitle.trim()}」` : "",
      poster.date?.trim() ? `保持活动标签「${poster.date.trim()}」` : ""
    ].filter(Boolean).join("\n");
    return {
      label: `海报延展 · ${posterFormatLabel(format)}`,
      size: `${format.width}x${format.height}`,
      imageIds,
      context: {formatId: format.id, posterPromptOnly: true, variantSlot: slot, sourceAssetId: baseItem.asset.id},
      prompt: posterFullImagePrompt(format, imageIds, promptBody, extraIds)
    };
  });

  const skipped = selected.length - formats.length;
  return confirmImages("poster", model, inputs, () => {
    poster.extendOpen = false;
    poster.previewTab = "results";
    poster.focusedKey = "";
  }, null, `延展至 ${formats.map(f => posterFormatLabel(f)).join("、")}`,
    skipped ? `${skipped} 个尺寸已在生成中，本次已自动跳过。` : "");
}

function createPosterVisual(id) {
  if (ui.uploading) return notify("正在添加素材，请稍等。");
  const selected = id ? posterFormats.filter(item => item.id === id) : selectedPosterFormats();
  if (!selected.length) return notify("请先选择海报尺寸。");
  if (!requireAccount(() => createPosterVisual(id))) return;
  const active = activePosterFormats();
  const formats = selected.filter(format => !active.has(format.id));
  if (!formats.length) return notify("所选尺寸已提交，可在「生成任务」查看进度。");
  const poster = state.poster;
  const advisor = poster.mode === "advisor";
  if (advisor && poster.proposal?.promptVersion !== 2) return notify("请先整理设计方案。");
  const promptOnly = advisor || poster.promptOnly;
  const imageIds = posterReferences();
  const title = poster.title?.trim();
  const description = advisor ? poster.proposal.prompt?.trim() : poster.prompt?.trim() || (promptOnly ? "" : poster.subtitle?.trim() || title);
  if (advisor && !description) return notify("请填写完整生图提示词。");
  if (!description && !imageIds.length) return notify("请填写画面描述或海报文案，也可以添加参考图。");
  const model = modelFor("image", imageIds.length > 1 ? "multiReference" : imageIds.length ? "reference" : "generate", poster.model).selected;
  if (model && imageIds.length > model.maxReferences) return notify(`当前模型最多接收 ${model.maxReferences} 张参考图。`);
  const inputs = formats.map(format => {
    const input = {label: `海报 · ${format.name}`, size: `${format.width}x${format.height}`, imageIds};
    if (promptOnly) return {...input, context: {formatId: format.id, posterPromptOnly: true},
      prompt: posterFullImagePrompt(format, imageIds, description || "突出参考图中的商品")};
    const shot = posterPresetFor(poster, format);
    return {...input,
      context: {formatId: format.id, posterShot: shot, posterCopy: {
        title: shot === "studio" ? "" : poster.title || "", subtitle: shot === "studio" ? "" : poster.subtitle || "",
        date: shot === "studio" ? "" : poster.date || "", logoId: shot === "studio" ? "" : ui.file.logo?.id || "",
        qrId: shot === "studio" ? "" : ui.file.qr?.id || ""}},
      prompt: posterImagePrompt(format, poster, imageIds, description, shot)};
  });
  const skipped = selected.length - formats.length;
  return confirmImages("poster", model, inputs, () => { poster.previewTab = "results"; poster.focusedKey = ""; }, null,
    formats.map(format => format.name).join("、"), skipped ? `${skipped} 个尺寸已在排队或生成，本次不会重复提交。` : "");
}

async function saveSinglePoster(key) {
  if (!requireAccount()) return;
  if (ui.uploading) return notify("正在处理素材，请稍等。");
  const result = posterResult(key);
  if (!result?.asset) return notify("请先选择已生成的海报。");
  const poster = state.poster;
  const owner = identity;
  const descriptor = posterOutput(result.format, result.asset);
  ui.uploading = true;
  try {
    const blob = await workspaceMedia.getBlob(descriptor);
    if (owner !== identity || poster !== state.poster) return;
    const item = await storeFile(new File([blob], descriptor.filename, {type: "image/png"}), owner, true, "poster", result.asset.id);
    if (!item || owner !== identity || poster !== state.poster) return;
    poster.savedAssets = [...new Set([...(poster.savedAssets || []), item.id])];
    save();
    notify("已保存到「我的素材」。");
  } finally {
    if (owner === identity) ui.uploading = false;
  }
}

async function outputPosters(store, onlyApproved = false) {
  if (store && !requireAccount()) return;
  if (ui.uploading) return notify("正在处理素材，请稍等。");
  let results = posterResults(store ? selectedPosterFormats() : posterFormats).filter(item => item.asset);
  if (onlyApproved) {
    const approvedSet = new Set(Array.isArray(state.poster?.approvedKeys) ? state.poster.approvedKeys : []);
    results = results.filter(item => approvedSet.has(item.key) || approvedSet.has(item.asset.id));
  }
  if (!results.length) return notify(onlyApproved ? "还没有已定稿的海报。" : store ? "请选择已生成的海报尺寸。" : "还没有可下载的成品。");
  const poster = state.poster;
  const owner = identity;
  const title = posterFilename();
  const outputs = results.map(({format, asset}) => {
    return {parent: asset.id, descriptor: posterOutput(format, asset)};
  });
  ui.uploading = true;
  let done = 0;
  try {
    if (!store) {
      const entries = [];
      for (const {descriptor} of outputs) {
        const blob = await workspaceMedia.getBlob(descriptor);
        if (owner !== identity || poster !== state.poster) return;
        entries.push({name: descriptor.filename, blob});
      }
      const zip = await workspaceRaster.zip(entries);
      if (owner !== identity || poster !== state.poster) return;
      await workspaceMedia.download({filename: `${title}-${onlyApproved ? "已定稿物料" : "全部尺寸"}.zip`, render: () => zip});
      if (owner === identity) notify(`已打包 ${entries.length} 张海报。`);
      return;
    }
    for (const {parent, descriptor} of outputs) {
      if (owner !== identity || poster !== state.poster) return;
      const blob = await workspaceMedia.getBlob(descriptor);
      if (owner !== identity || poster !== state.poster) return;
      const item = await storeFile(new File([blob], descriptor.filename, {type: "image/png"}), owner, true, "poster", parent);
      if (!item || owner !== identity || poster !== state.poster) return;
      poster.savedAssets = [...new Set([...(poster.savedAssets || []), item.id])];
      save();
      done++;
    }
  } finally {
    if (owner === identity) ui.uploading = false;
  }
  notify(`已保存 ${done} 张海报。`);
}

async function posterAdvisor(plan = false) {
  if (!requireAccount() || pending.has("poster-advisor")) return;
  const poster = state.poster;
  const model = modelFor("chat", "text", poster.languageModel).selected;
  const message = (poster.message || "").trim();
  if (!model) return notify("请先在后台设置上架语言模型。");
  if (!plan && !message) return notify("请先输入要沟通的需求。");
  const discussion = poster.discussion || [];
  const searchMode = poster.searchMode || "auto";
  const owner = identity;
  const primaryId = posterPrimaryFormatId(poster);
  const request = {modelId: model.id, tokenRates: model.tokenRates, requestId: crypto.randomUUID(),
    sessionId: poster.advisorSessionId ||= crypto.randomUUID(),
    webSearch: searchMode === "auto" ? undefined : searchMode === "always",
    history: discussion.map(({question, reply}) => ({question, reply})),
    mode: plan ? "plan" : "discuss", message,
    prompt: [
      `出图方向：${(posterPresets[poster.preset] || posterPresets.auto).name}。`,
      "产品主图用于还原外观；场景图只用于风格。构图随尺寸变化。"
    ].filter(Boolean).join("\n"),
    ...posterOptimizationContext({preset: poster.preset, primaryFormat: primaryId}),
    formats: selectedPosterFormats().length ? selectedPosterFormats().map(format => format.id) : [primaryId],
    catalog: posterFormats.map(format => ({id: format.id, label: format.sceneName || format.name, size: `${format.width}×${format.height}`}))};
  save();
  pending.set("poster-advisor", true);
  workspaceCommercial.updateMemoryNotice("poster", request.sessionId);
  ui.posterReply = "";
  if (ui.route === "poster") render();
  const showProgress = text => {
    const target = ui.route === "poster" && content.querySelector("[data-poster-stream]");
    if (target) {
      const log = target.parentElement;
      const follow = log.scrollHeight - log.clientHeight - log.scrollTop < 40;
      target.textContent = text;
      if (follow) log.scrollTop = log.scrollHeight;
    }
  };
  const reveal = plan ? null : workspaceCommercial.revealText(text => {
    if (owner !== identity || poster !== state.poster) return;
    ui.posterReply = text;
    showProgress(text);
  });
  let raw = "";
  let planReady = false;
  try {
    const result = await streamLanguage("poster/advisor", request, delta => {
      if (owner !== identity || poster !== state.poster || plan) return;
      raw = (raw + delta).slice(0, 32000);
      reveal.set(raw);
    }, event => {
      if (owner !== identity || poster !== state.poster || poster.advisorSessionId !== request.sessionId) return;
      if (event.type === "memory") return workspaceCommercial.updateMemoryNotice("poster", request.sessionId, event);
      if (ui.route !== "poster") return;
      if (event.type === "started" && event.research) showProgress("正在查找公开资料…");
      if (event.type === "web-search") showProgress(event.result.sources.length ?
        "已获取联网来源，正在整理…" : "未取得可用联网资料，正在整理已有信息…");
    });
    if (reveal) await reveal.drain();
    if (owner !== identity || poster !== state.poster || !result) return;
    const sources = compactSearchResult(result.webSearch);
    if (plan) {
      poster.proposal = {...result.advice, webSearch: sources};
      const suggested = poster.proposal.formats || [];
      if (suggested.length) {
        poster.exports = suggested;
        poster.selected = suggested[0];
        poster.primaryFormat = suggested[0];
      }
      planReady = poster.proposal.promptVersion === 2;
    }
    else {
      poster.discussion = [...discussion, {question: message, reply: result.advice, webSearch: sources}];
      poster.message = "";
      delete poster.proposal;
    }
    save();
  } finally {
    reveal?.flush();
    if (owner === identity) {
      workspaceCommercial.finishMemoryNotice("poster", request.sessionId);
      pending.delete("poster-advisor");
      ui.posterReply = "";
      if (ui.route === "poster") {
        render();
        const log = content.querySelector(".poster-discussion");
        if (log) log.scrollTop = log.scrollHeight;
        if (planReady && poster === state.poster && poster.mode === "advisor") {
          content.querySelector("[data-poster-proposal]")?.scrollIntoView({block: "nearest"});
        }
      }
    }
  }
}

/* ==================== 统一多参考图素材池 & AI 套图策划引擎 ==================== */

const posterBatchRuntime = {
  queuedIds: [],
  paused: false,
  dispatching: false,
  owner: null,
  documentId: ""
};

const posterBatchStream = {
  active: false,
  mode: "plan",
  startedAt: 0,
  targetCount: 0,
  baseCount: 0,
  refinedDone: 0,
  refiningIds: new Set(),
  chars: 0,
  summary: "",
  stage: "",
  tail: "",
  timer: null
};

function startPosterBatchStreamTimer() {
  stopPosterBatchStreamTimer();
  posterBatchStream.timer = setInterval(() => {
    if (!posterBatchStream.active) return stopPosterBatchStreamTimer();
    const sec = ((Date.now() - posterBatchStream.startedAt) / 1000).toFixed(1);
    const el = typeof content !== "undefined" && content?.querySelector?.("[data-batch-stream-timer]");
    if (el) el.textContent = `${sec}s`;
    const btnTimer = typeof content !== "undefined" && content?.querySelector?.("[data-batch-btn-timer]");
    if (btnTimer) btnTimer.textContent = `${sec}s`;
  }, 100);
}

function stopPosterBatchStreamTimer() {
  if (posterBatchStream.timer) {
    clearInterval(posterBatchStream.timer);
    posterBatchStream.timer = null;
  }
}

function extractStreamingBatchProgress(rawText) {
  let summary = "";
  const sumMatch = rawText.match(/"summary"\s*:\s*"((?:[^"\\]|\\.)*)"/);
  if (sumMatch) {
    try { summary = JSON.parse(`"${sumMatch[1]}"`); } catch { summary = sumMatch[1]; }
  }
  const cards = [];
  const cardsKey = rawText.indexOf('"cards"');
  const arrStart = cardsKey >= 0 ? rawText.indexOf("[", cardsKey) : rawText.indexOf("[");
  if (arrStart >= 0) {
    let depth = 0;
    let inString = false;
    let escaped = false;
    let objStart = -1;
    for (let i = arrStart + 1; i < rawText.length; i++) {
      const ch = rawText[i];
      if (inString) {
        if (escaped) escaped = false;
        else if (ch === "\\") escaped = true;
        else if (ch === '"') inString = false;
        continue;
      }
      if (ch === '"') { inString = true; continue; }
      if (ch === "{") {
        if (depth === 0) objStart = i;
        depth++;
      } else if (ch === "}") {
        depth--;
        if (depth === 0 && objStart >= 0) {
          const chunk = rawText.slice(objStart, i + 1);
          try {
            const parsed = JSON.parse(chunk);
            if (parsed && typeof parsed === "object") cards.push(parsed);
          } catch {}
          objStart = -1;
        }
      } else if (ch === "]" && depth === 0) {
        break;
      }
    }
  }
  return {summary, cards};
}

function posterBatchStreamBanner() {
  if (!posterBatchStream.active) return "";
  const sec = ((Date.now() - posterBatchStream.startedAt) / 1000).toFixed(1);
  const isRefine = posterBatchStream.mode === "refine";
  const doneNow = isRefine
    ? posterBatchStream.refinedDone
    : Math.max(0, (state.poster?.batch?.cards?.length || 0) - posterBatchStream.baseCount);
  const total = Math.max(1, posterBatchStream.targetCount);
  const pct = Math.min(96, Math.max(8, Math.round(((doneNow + 0.35) / total) * 100)));
  return `<section class="poster-batch-stream-banner" aria-live="polite">
    <div class="poster-batch-stream-head">
      <div class="row">
        <span class="poster-live-badge"><i class="poster-live-dot"></i> <span data-batch-stream-stage>${esc(posterBatchStream.stage || "AI 正在识图并流式构思套图方案…")}</span></span>
        <span class="poster-stream-counter">${isRefine ? "已优化" : "已出"} <b>${doneNow}/${total}</b> 套</span>
      </div>
      <div class="row poster-stream-metrics">
        <span class="meta" data-batch-stream-chars>${posterBatchStream.chars ? `已输出 ${posterBatchStream.chars} 字` : "正在连接模型…"}</span>
        <span class="poster-stream-timer" data-batch-stream-timer>${sec}s</span>
      </div>
    </div>
    <div class="poster-gen-bar"><i style="width:${pct}%"></i></div>
    ${posterBatchStream.summary
      ? `<p class="poster-batch-stream-summary"><b>AI 识图洞察：</b>${esc(posterBatchStream.summary)}</p>`
      : `<p class="poster-batch-stream-tail" data-batch-stream-tail>${esc(posterBatchStream.tail || "正在深度识别参考图主体、界面内容与卖点…")}</p>`}
  </section>`;
}

function posterRefEntries() {
  return posterReferenceTargets
    .filter(slot => ui.file[slot]?.url)
    .map((slot, index) => ({slot, index: index + 1, file: ui.file[slot], isPrimary: slot === "poster-product"}));
}

function addPosterRefAsset(assetId) {
  const file = ui.files.find(item => item.id === assetId && item.mime?.startsWith("image/"));
  if (!file) return false;
  const existing = posterReferenceTargets.find(slot => ui.file[slot]?.id === file.id);
  if (existing) {
    notify(`「${file.name}」已在参考素材池中。`);
    return true;
  }
  const slot = posterReferenceTargets.find(target => !ui.file[target]);
  if (!slot) {
    notify(`参考素材最多支持 ${POSTER_MAX_REFERENCES} 张，请先移除一张。`);
    return false;
  }
  assignFile(slot, uploadDescriptor(file));
  save();
  render();
  notify(`已将「${file.name}」拖入海报参考素材池。`);
  return true;
}

function clearPosterSlot(slot) {
  delete ui.file[slot];
  delete state.uploads[slot];
}

function setPosterPrimarySlot(slot) {
  if (!slot || slot === "poster-product" || !ui.file[slot]) return;
  const prevPrimary = ui.file["poster-product"];
  const nextPrimary = ui.file[slot];
  assignFile("poster-product", nextPrimary);
  if (prevPrimary) assignFile(slot, prevPrimary);
  else clearPosterSlot(slot);
  save();
  render();
  notify(`已将「${nextPrimary.name}」设为第 1 主图。`);
}

function posterDocEntries() {
  return posterDocSlots
    .filter(slot => ui.file[slot]?.id)
    .map((slot, index) => ({slot, index: index + 1, file: ui.file[slot]}));
}

function posterDocIds() {
  return [...new Set(posterDocEntries().map(item => item.file.id).filter(Boolean))];
}

function posterBadgeState(poster = state.poster) {
  if (!poster.badge || typeof poster.badge !== "object") {
    poster.badge = {mode: "overlay", x: 0.76, y: 0.89, scale: 0.34, style: "blend", ratio: "3:4", pinPosition: false};
  }
  const b = poster.badge;
  if (!["overlay", "ai_fuse"].includes(b.mode)) b.mode = "overlay";
  if (!Number.isFinite(Number(b.x))) b.x = 0.76;
  if (!Number.isFinite(Number(b.y))) b.y = 0.89;
  if (!Number.isFinite(Number(b.scale))) b.scale = 0.34;
  if (!posterBadgeStyles.some(s => s.id === b.style)) b.style = "blend";
  if (!posterBadgeRatios.some(r => r.id === b.ratio)) b.ratio = "3:4";
  if (typeof b.pinPosition !== "boolean") b.pinPosition = false;
  return b;
}

function posterBadgeZoneDesc(badge) {
  const x = Math.round((badge.x ?? 0.76) * 100);
  const y = Math.round((badge.y ?? 0.89) * 100);
  const w = Math.round((badge.scale ?? 0.34) * 100);
  const horiz = x < 35 ? "左侧" : x > 65 ? "右侧" : "水平居中";
  const vert = y < 35 ? "上部" : y > 65 ? "底部" : "中部";
  return `${vert}${horiz}（画幅 ${badge.ratio || "3:4"}，中心约 X:${x}% Y:${y}%，宽度约 ${w}%）`;
}

function posterBadgeSection(poster = state.poster) {
  const badge = posterBadgeState(poster);
  const file = ui.file["poster-badge"];
  const isOverlay = badge.mode === "overlay";
  const showPlacer = isOverlay || badge.pinPosition;
  const ratioObj = posterBadgeRatios.find(r => r.id === badge.ratio) || posterBadgeRatios[0];
  const xPct = Math.round(badge.x * 100);
  const yPct = Math.round(badge.y * 100);
  const wPct = Math.round(badge.scale * 100);
  const sampleResults = posterResults().filter(item => item.asset);
  const bgUrl = sampleResults[0]?.asset?.url || "";

  const placerMarkup = `
    <div class="poster-badge-ratios">
      <span class="meta">画幅比例</span>
      <div class="row poster-badge-style-pills">
        ${posterBadgeRatios.map(r => `<button type="button" class="poster-badge-preset-btn${badge.ratio === r.id ? " is-active" : ""}" data-action="poster-badge-ratio" data-value="${r.id}">${r.label}</button>`).join("")}
      </div>
    </div>
    <div class="poster-badge-presets">
      <span class="meta">快捷定位</span>
      ${posterBadgePresets.map(p => `<button type="button" class="poster-badge-preset-btn" data-action="poster-badge-preset" data-value="${p.id}">${p.label}</button>`).join("")}
    </div>
    <div class="poster-badge-placer-wrap">
      <div class="poster-badge-placer${ratioObj.w > ratioObj.h ? " is-wide" : ""}" data-badge-placer style="aspect-ratio:${ratioObj.w} / ${ratioObj.h};${bgUrl ? `background-image:url('${esc(bgUrl)}')` : ""}">
        <div class="poster-badge-draggable" data-badge-drag style="left:${xPct}%;top:${yPct}%;width:${wPct}%">
          <img src="${esc(file?.url || "")}" alt="" draggable="false">
          <span class="poster-badge-resize" data-badge-resize title="拖动调整大小"></span>
        </div>
      </div>
      <div class="poster-badge-readout">
        <span>拖动定位 · 拖右下角改大小</span>
        <b data-badge-coords>X ${xPct}% · Y ${yPct}% · 宽 ${wPct}%</b>
      </div>
    </div>`;

  return `<div class="poster-badge-card" tabindex="0" data-drop-target="poster-badge" aria-label="二维码或品牌角标上传区，支持点击、拖入或 Ctrl+V 粘贴">
    <div class="poster-badge-head">
      <strong>二维码 / 品牌角标 <small class="meta">支持拖入或粘贴</small></strong>
      <div class="row">
        ${file ? `<button type="button" class="btn btn-ghost poster-ref-clear" data-action="detach-file" data-value="poster-badge">移除</button>` : ""}
        ${button(file ? "更换" : "+ 上传角标", "file", "poster-badge", "secondary", `aria-label="上传二维码或品牌角标图片"`)}
      </div>
    </div>
    ${file ? `
      <div class="poster-badge-mode-switch" role="radiogroup" aria-label="角标处理方式">
        <button type="button" class="poster-badge-mode-btn${!isOverlay ? " is-active" : ""}" data-action="poster-badge-mode" data-value="ai_fuse" aria-pressed="${!isOverlay}">
          <b>✨ AI 智能融合重绘</b>
          <small>AI 自动融合配色、字体与风格</small>
        </button>
        <button type="button" class="poster-badge-mode-btn${isOverlay ? " is-active" : ""}" data-action="poster-badge-mode" data-value="overlay" aria-pressed="${isOverlay}">
          <b>📌 原图精准贴片</b>
          <small>100% 保证扫码 · 自由拖放融合</small>
        </button>
      </div>
      ${isOverlay ? `
        <div class="poster-badge-overlay-config">
          ${placerMarkup}
          <div class="poster-badge-styles">
            <span class="meta">融合样式</span>
            <div class="row poster-badge-style-pills">
              ${posterBadgeStyles.map(s => `<button type="button" class="poster-badge-preset-btn${badge.style === s.id ? " is-active" : ""}" data-action="poster-badge-style" data-value="${s.id}">${s.label}</button>`).join("")}
            </div>
          </div>
        </div>
      ` : `
        <div class="poster-badge-overlay-config">
          <div class="poster-badge-ai-preview">
            <img src="${esc(file.url)}" alt="">
            <p class="meta">已启用 <b>AI 智能融合重绘</b>：自动将角标配色、字体与光影融入每张海报。</p>
          </div>
          <label class="poster-badge-pin-toggle">
            <input type="checkbox" data-action="poster-badge-pin-toggle" ${badge.pinPosition ? "checked" : ""}>
            <span>指定 AI 融合后的固定位置（不勾选则由 AI 自由构图）</span>
          </label>
          ${showPlacer ? placerMarkup : ""}
        </div>
      `}
    ` : `<p class="meta poster-ref-hint">拖入图片、选中此区按 <b>Ctrl+V 粘贴</b>或点击上传小程序码/角标，可选<b>「AI 智能融合重绘」</b>或<b>「原图精准贴片」</b>。</p>`}
  </div>`;
}

function posterRefPool(compact = false) {
  const entries = posterRefEntries();
  const docs = posterDocEntries();
  const full = entries.length >= POSTER_MAX_REFERENCES && docs.length >= POSTER_MAX_DOCS;
  const totalCount = entries.length + docs.length;
  return `<div class="upload-zone poster-ref-pool${compact ? " is-compact" : ""}" tabindex="0" aria-label="产品与参考素材池，支持多图、SVG、GIF、PDF、Word 等资料上传、粘贴或从右侧拖入" data-drop-target="poster-refs">
    <div class="upload-head">
      <strong>素材与参考资料 <small class="meta">图 ${entries.length}/${POSTER_MAX_REFERENCES}${docs.length ? ` · 文档 ${docs.length}/${POSTER_MAX_DOCS}` : ""}</small></strong>
      <div class="row">
        ${totalCount ? `<button type="button" class="btn btn-ghost poster-ref-clear" data-action="poster-clear-refs" title="清空所有参考图与文档">清空</button>` : ""}
        ${button("+ 添加素材/PDF", "file", "poster-refs", "secondary", `aria-label="添加图片、SVG、GIF 或 PDF/Word 参考资料" ${full ? "disabled" : ""}`)}
      </div>
    </div>
    ${entries.length ? `<div class="poster-ref-grid">${entries.map(item => `
      <div class="poster-ref-chip${item.isPrimary ? " is-primary" : ""}">
        <div class="poster-ref-thumb-wrap">
          ${uploadArtwork(item.file, "upload:" + item.slot, true, "poster-ref-thumb")}
          <span class="poster-ref-idx">图${item.index}${item.isPrimary ? "·主" : ""}</span>
          <button type="button" class="poster-ref-del" data-action="detach-file" data-value="${item.slot}" title="移除 ${esc(item.file.name)}" aria-label="移除 ${esc(item.file.name)}">×</button>
        </div>
        <div class="poster-ref-foot">
          <span class="poster-ref-name" title="${esc(item.file.name)}">${esc(item.file.name)}</span>
          ${!item.isPrimary ? `<button type="button" class="poster-ref-star" data-action="poster-set-primary" data-value="${item.slot}" title="设为第 1 主图">设主图</button>` : ""}
        </div>
      </div>`).join("")}</div>` : ""}
    ${docs.length ? `<div class="poster-doc-list">${docs.map(doc => `
      <div class="poster-doc-chip">
        <span class="poster-doc-icon" aria-hidden="true">📄</span>
        <span class="poster-doc-name" title="${esc(doc.file.name)}">${esc(doc.file.name)}</span>
        <button type="button" class="poster-doc-del" data-action="detach-file" data-value="${doc.slot}" title="移除 ${esc(doc.file.name)}" aria-label="移除 ${esc(doc.file.name)}">×</button>
      </div>`).join("")}</div>` : ""}
    ${!totalCount ? `<p class="meta poster-ref-hint">支持批量上传 <b>PNG / JPG / WebP / GIF / SVG</b> 及 <b>PDF / Word / PPT / TXT</b> 官方规范资料，也可 <b>Ctrl+V 粘贴</b>或把<b>右侧海报拖入</b>。</p>` : ""}
  </div>`;
}

function posterBatchState(poster = state.poster) {
  if (!poster.batch || typeof poster.batch !== "object") {
    poster.batch = {
      brief: "",
      strategy: "explore",
      count: 6,
      formatId: posterPrimaryFormatId(poster),
      summary: "",
      followUp: "",
      cards: []
    };
  }
  const b = poster.batch;
  if (!["explore", "styles", "selling_points", "custom"].includes(b.strategy)) b.strategy = "explore";
  if (!Number.isFinite(Number(b.count)) || Number(b.count) < 1) b.count = 6;
  if (!posterFormats.some(f => f.id === b.formatId)) b.formatId = posterPrimaryFormatId(poster);
  if (!Array.isArray(b.cards)) b.cards = [];
  return b;
}

function posterBatchQueueStats(poster = state.poster) {
  const batch = posterBatchState(poster);
  const jobsById = new Map((live.allJobs || []).map(job => [job.id, job]));
  let activeCount = 0;
  let queuedCount = 0;
  let doneCount = 0;
  let failedCount = 0;
  for (const card of batch.cards) {
    const job = card.jobId ? jobsById.get(card.jobId) : null;
    if (job && activeJob(job)) activeCount++;
    else if (posterBatchRuntime.documentId === poster.documentId && posterBatchRuntime.queuedIds.includes(card.id)) queuedCount++;
    else if (card.assetId || job?.assetId) doneCount++;
    else if (card.status === "failed" || job?.status === "failed") failedCount++;
  }
  return {activeCount, queuedCount, doneCount, failedCount, paused: posterBatchRuntime.paused};
}

function posterBatchPlannerPanel(poster, batch, refCount, busy) {
  const modelCap = refCount > 1 ? "multiReference" : refCount ? "reference" : "generate";
  const presets = [4, 6, 8];
  const hasCards = batch.cards.length > 0;
  return `<div class="stack poster-form-sections poster-batch-panel">
    <section class="poster-step-card">
      <div class="poster-step-title"><span class="poster-step-num">1</span><h3>批量产品素材与资料 <small class="meta">图片 / SVG / GIF / PDF</small></h3></div>
      ${posterRefPool(true)}
      ${posterBadgeSection(poster)}
    </section>

    <section class="poster-step-card">
      <div class="poster-step-title"><span class="poster-step-num">2</span><h3>告诉 AI 你的推广需求</h3></div>
      <label class="field">
        <textarea class="textarea poster-batch-brief" data-field="poster-batch-brief" maxlength="3000" rows="4" ${busy ? "disabled" : ""}
          placeholder="例如：我做了一个叫「草根的篮球」的约球小程序，主要给普通球友找人组局用，现在要在小红书和朋友圈做推广，帮我策划一组多种风格的宣传海报…">${esc(batch.brief || "")}</textarea>
      </label>
    </section>

    <section class="poster-step-card">
      <div class="poster-step-title"><span class="poster-step-num">3</span><h3>出图策略与套图数量</h3></div>
      <div class="poster-strategy-list" role="radiogroup" aria-label="套图出图策略">
        ${posterBatchStrategies.map(st => `
          <button type="button" class="poster-strategy-card${batch.strategy === st.id ? " is-selected" : ""}" data-action="poster-batch-strategy" data-value="${st.id}" aria-pressed="${batch.strategy === st.id}" ${busy ? "disabled" : ""}>
            <b>${st.name}</b>
            <small>${st.desc}</small>
          </button>`).join("")}
      </div>
      <div class="poster-batch-qty-row">
        <span class="meta">策划张数</span>
        <div class="row poster-batch-qty-controls">
          ${presets.map(n => `<button type="button" class="poster-qty-chip${Number(batch.count) === n ? " is-active" : ""}" data-action="poster-batch-preset-count" data-value="${n}" ${busy ? "disabled" : ""}>${n} 张</button>`).join("")}
          <label class="poster-qty-custom" title="可自定义任意张数，如 12、16、20">
            <input type="number" class="input" min="1" step="1" data-field="poster-batch-custom-count" value="${esc(String(batch.count))}" ${busy ? "disabled" : ""} aria-label="自定义策划张数">
            <span>张</span>
          </label>
        </div>
      </div>
      <label class="field poster-batch-fmt-field">
        <span class="poster-field-label">默认基准尺寸</span>
        <select class="input" data-field="poster-batch-format" ${busy ? "disabled" : ""}>
          ${posterFormats.map(f => `<option value="${f.id}"${batch.formatId === f.id ? " selected" : ""}>${esc(posterFormatLabel(f))}（${f.ratio} · ${f.width}×${f.height}）</option>`).join("")}
        </select>
      </label>
      ${hasCards ? `<div class="row poster-batch-plan-actions">
        <button type="button" class="btn btn-secondary" data-action="poster-batch-plan" ${busy ? "disabled" : ""}>
          ${busy ? "AI 策划中…" : `↻ 重新策划 ${batch.count} 套`}
        </button>
        <button type="button" class="btn btn-ghost" data-action="poster-batch-append" ${busy ? "disabled" : ""}>＋ AI 追加</button>
      </div>` : ""}
    </section>

    ${hasCards ? `<section class="poster-step-card poster-batch-followup-card">
      <div class="poster-step-title"><span class="poster-step-num">4</span><h3>追问与微调提案 <small class="meta">保留对话灵活度</small></h3></div>
      <textarea class="textarea" data-field="poster-batch-followup" rows="2" maxlength="1500" ${busy ? "disabled" : ""}
        placeholder="例如：第 2、4 张改年轻潮酷一点；或者再补 4 张偏线下球场拉新主题…">${esc(batch.followUp || "")}</textarea>
      <div class="row">
        <button type="button" class="btn btn-secondary" data-action="poster-batch-refine" ${busy ? "disabled" : ""}>✨ 按指令优化提案</button>
        <button type="button" class="btn btn-ghost" data-action="poster-batch-append-followup" ${busy ? "disabled" : ""}>＋ 按指令追加新卡</button>
      </div>
    </section>` : ""}

    <details class="poster-collapse">
      <summary><span>模型设置</span><small class="meta">语言模型 / 生图模型</small></summary>
      <div class="stack poster-collapse-body">
        ${modelSelect("poster-language-model", "chat", "text", poster.languageModel, "策划语言模型")}
        ${modelSelect("poster-model", "image", modelCap, poster.model, "批量生图模型")}
      </div>
    </details>
  </div>`;
}

function posterBatchCardAsset(card) {
  const jobsById = new Map((live.allJobs || []).map(job => [job.id, job]));
  const job = card.jobId ? jobsById.get(card.jobId) : null;
  const assetId = card.assetId || job?.assetId || "";
  const asset = assetId ? ui.files.find(file => file.id === assetId) : null;
  return {job, asset};
}

function posterBatchMatrixStage(poster, batch, planningBusy) {
  const cards = batch.cards || [];
  const refs = posterRefEntries();
  const stats = posterBatchQueueStats(poster);
  const selectedCards = cards.filter(c => c.selected !== false);
  const maxRefCount = selectedCards.reduce((max, c) => Math.max(max, (c.imageIndexes || []).length), 0);
  const modelCap = maxRefCount > 1 ? "multiReference" : maxRefCount ? "reference" : "generate";
  const currentModel = modelFor("image", modelCap, poster.model).selected;
  const estCost = currentModel ? points(currentModel.price * selectedCards.length) : "—";
  const queueRunning = stats.activeCount > 0 || stats.queuedCount > 0;
  const allSelected = cards.length > 0 && selectedCards.length === cards.length;
  const doneCards = cards.filter(c => Boolean(posterBatchCardAsset(c).asset));
  const selectedDoneCards = doneCards.filter(c => c.selected !== false);
  const downloadBatchCount = selectedDoneCards.length || doneCards.length;

  if (!cards.length && !posterBatchStream.active) {
    return `<div class="poster-batch-empty">
      <div class="poster-batch-empty-inner">
        <span class="poster-badge-ready">✨ AI 多维套图策划</span>
        <h3>一次批量扔入多张产品图，AI 自动出多套不同风格与视角的宣传海报</h3>
        <p class="meta">支持一次策划 4 / 6 / 8 张，或手动自定义 16 张以上（超出并发数自动排队生成）。先在右侧预览和微调每张提案卡，审核满意再一键批量出图！</p>
        <div class="poster-batch-empty-steps">
          <div><b>① 上传多图</b><span>产品实拍、小程序多屏截图、Logo 都可批量放左侧</span></div>
          <div><b>② AI 批量提案</b><span>自动识别每张图并分配不同创意维度与参考图组合</span></div>
          <div><b>③ 矩阵比稿定稿</b><span>右键直接复制图片、拖动到左侧复用、选中冠军稿一键延展多尺寸</span></div>
        </div>
        <div class="row">
          <button type="button" class="btn btn-primary" data-action="poster-batch-plan" ${planningBusy ? "disabled" : ""}>${planningBusy ? "AI 正在策划中…" : `✨ 立即生成 ${batch.count} 套提案`}</button>
          <button type="button" class="btn btn-secondary" data-action="poster-batch-add-manual">＋ 手动空白添加 1 张</button>
        </div>
      </div>
    </div>`;
  }

  const remainingSkeletons = posterBatchStream.active && posterBatchStream.mode !== "refine" && posterBatchStream.mode !== "reroll-card"
    ? Math.max(0, Math.min(8, posterBatchStream.baseCount + posterBatchStream.targetCount - cards.length))
    : 0;

  return `<div class="poster-batch-stage">
    ${posterBatchStreamBanner()}
    ${cards.length ? `<div class="poster-batch-bar">
      <div class="poster-batch-bar-left">
        ${batch.summary ? `<p class="poster-batch-summary"><b>AI 洞察：</b>${esc(batch.summary)}</p>` : ""}
        <div class="row poster-batch-meta-pills">
          <span class="poster-pill-subtle">共 ${cards.length} 套 · 已选 ${selectedCards.length} 张</span>
          <span class="poster-pill-subtle">预计 ${estCost} 积分</span>
          <span class="poster-pill-subtle">并发上限按后台任务设置自动调度</span>
          ${stats.doneCount ? `<span class="poster-pill-accent">已完成 ${stats.doneCount} 张</span>` : ""}
          ${stats.failedCount ? `<span class="poster-pill-warn">失败 ${stats.failedCount} 张</span>` : ""}
        </div>
      </div>
      <div class="row poster-batch-bar-actions">
        <button type="button" class="btn btn-ghost" data-action="poster-batch-select-all" data-value="${allSelected ? "0" : "1"}">${allSelected ? "取消全选" : "全选"}</button>
        <button type="button" class="btn btn-secondary" data-action="poster-batch-add-manual">＋ 加 1 张</button>
        ${downloadBatchCount ? `<button type="button" class="btn btn-secondary" data-action="poster-batch-download" ${ui.uploading ? "disabled" : ""}>📦 批量下载 (${downloadBatchCount})</button>` : ""}
        ${stats.failedCount ? `<button type="button" class="btn btn-secondary" data-action="poster-batch-retry-failed">↻ 重试失败 (${stats.failedCount})</button>` : ""}
        ${queueRunning
          ? `<button type="button" class="btn btn-secondary" data-action="poster-batch-toggle-pause">${stats.paused ? "▶ 继续队列" : "⏸ 暂停队列"}</button>
             <button type="button" class="btn btn-ghost" data-action="poster-batch-cancel-queue">取消排队</button>`
          : `<button type="button" class="btn btn-primary" data-action="poster-batch-run" ${!selectedCards.length || planningBusy ? "disabled" : ""}>🚀 一键生成选中 (${selectedCards.length} 张)</button>`}
        <button type="button" class="btn btn-ghost" data-action="poster-batch-clear" ${queueRunning ? "disabled" : ""}>清空</button>
      </div>
    </div>` : ""}

    <div class="poster-batch-grid">
      ${cards.map((card, idx) => {
        const format = posterFormatById(card.formatId || batch.formatId);
        const {job, asset} = posterBatchCardAsset(card);
        const isRunning = Boolean(job && activeJob(job));
        const queuePos = posterBatchRuntime.documentId === poster.documentId ? posterBatchRuntime.queuedIds.indexOf(card.id) : -1;
        const isQueued = !isRunning && queuePos >= 0;
        const isFailed = !isRunning && !isQueued && !asset && (card.status === "failed" || job?.status === "failed");
        const checked = card.selected !== false;
        const resultKey = asset ? `${format.id}:${asset.id}` : "";
        const approved = asset ? isPosterResultApproved({key: resultKey, asset}, poster) : false;
        const elapsed = isRunning && Number.isFinite(job.created) ? jobSeconds(job.created) : 0;
        const prog = isRunning ? posterProgressInfo(elapsed, job.status) : null;
        const showEditor = !asset || Boolean(card.editingPrompt);
        const isRefining = posterBatchStream.active && posterBatchStream.refiningIds.has(card.id);

        return `<article class="poster-batch-card${checked ? " is-selected" : ""}${isRunning ? " is-running" : ""}${isQueued ? " is-queued" : ""}${approved ? " is-approved" : ""}${isRefining ? " is-refining" : ""}" data-batch-card="${esc(card.id)}">
          <header class="poster-batch-card-head">
            <label class="poster-batch-check">
              <input type="checkbox" data-batch-toggle="${esc(card.id)}" ${checked ? "checked" : ""}>
              <span class="poster-batch-num">#${idx + 1}</span>
            </label>
            <input type="text" class="poster-batch-angle-input" data-batch-field="angle" data-card-id="${esc(card.id)}" maxlength="28" value="${esc(card.angle || `方向 ${idx + 1}`)}" aria-label="创意维度">
            <select class="poster-batch-fmt-select" data-batch-field="formatId" data-card-id="${esc(card.id)}" aria-label="海报尺寸">
              ${posterFormats.map(f => `<option value="${f.id}"${format.id === f.id ? " selected" : ""}>${f.ratio}</option>`).join("")}
            </select>
            <button type="button" class="poster-batch-icon-btn" data-action="poster-batch-reroll-card" data-value="${esc(card.id)}" title="让 AI 换一个新创意" ${planningBusy || isRunning ? "disabled" : ""}>🎲</button>
            <button type="button" class="poster-batch-icon-btn" data-action="poster-batch-remove-card" data-value="${esc(card.id)}" title="删除此方案" ${isRunning ? "disabled" : ""}>×</button>
          </header>

          ${asset ? `<div class="poster-batch-card-media" draggable="true" data-studio-asset="${esc(asset.id)}" title="右键可复制图片；按住可拖动到左侧作为参考图">
            <div data-poster-art="${format.id}" data-asset="${esc(asset.id)}">${posterArtwork(format, asset)}</div>
            <button type="button" class="poster-star-chip${approved ? " is-active" : ""}" data-action="poster-approve" data-value="${esc(resultKey)}" aria-pressed="${approved}">${approved ? "★ 已定稿" : "☆ 定稿"}</button>
          </div>` : isRunning ? `<div class="poster-batch-card-media is-pending">
            <div class="poster-gen-canvas">
              <div class="poster-gen-aurora" aria-hidden="true"></div>
              <div class="poster-gen-scanline" aria-hidden="true"></div>
              <div class="poster-gen-center">
                <div class="poster-gen-orb is-sm" aria-hidden="true"></div>
                <strong data-poster-stage-copy data-job-since="${job.created || ""}" data-job-status="${job.status || "running"}">${prog ? prog.stage : "正在生成…"}</strong>
                <div class="poster-gen-bar"><i data-poster-progress-fill data-job-since="${job.created || ""}" data-job-status="${job.status || "running"}" style="width:${prog ? prog.pct : 20}%"></i></div>
              </div>
            </div>
          </div>` : isQueued ? `<div class="poster-batch-card-media is-queued">
            <div class="poster-batch-queue-pill">⏳ 排队中（顺位 #${queuePos + 1}）</div>
            <p class="meta">前序任务完成后自动开始生成</p>
          </div>` : isFailed ? `<div class="poster-batch-card-media is-failed">
            <p class="poster-batch-error">${esc(card.error || job?.error || "生成失败，请重试")}</p>
            <button type="button" class="btn btn-secondary" data-action="poster-batch-run-single" data-value="${esc(card.id)}">↻ 重新生成</button>
          </div>` : ""}

          ${showEditor ? `<div class="poster-batch-card-body">
            <input type="text" class="input poster-batch-title-input" data-batch-field="title" data-card-id="${esc(card.id)}" maxlength="36" value="${esc(card.title || "")}" placeholder="主标题（必填或留空由 AI 发挥）">
            <input type="text" class="input poster-batch-sub-input" data-batch-field="subtitle" data-card-id="${esc(card.id)}" maxlength="64" value="${esc(card.subtitle || "")}" placeholder="副标题 / 卖点标签">
            ${refs.length ? `<div class="poster-batch-refs" aria-label="本张选配参考图">
              <span class="meta">选图:</span>
              ${refs.map(ref => {
                const picked = (card.imageIndexes || []).includes(ref.index);
                return `<button type="button" class="poster-batch-ref-pill${picked ? " is-picked" : ""}" data-action="poster-batch-toggle-ref" data-value="${esc(card.id)}:${ref.index}" aria-pressed="${picked}" title="${esc(ref.file.name)}">
                  <img src="${esc(ref.file.url)}" alt=""><span>图${ref.index}</span>
                </button>`;
              }).join("")}
            </div>` : ""}
            <textarea class="textarea poster-batch-prompt-input" data-batch-field="prompt" data-card-id="${esc(card.id)}" rows="3" maxlength="2000" placeholder="画面构图、场景氛围与排版指令…">${esc(card.prompt || "")}</textarea>
          </div>` : `<div class="poster-batch-card-caption">
            <strong title="${esc(card.title || "")}">${esc(card.title || card.angle || `方案 #${idx + 1}`)}</strong>
            ${card.subtitle ? `<small>${esc(card.subtitle)}</small>` : ""}
          </div>`}

          <footer class="poster-batch-card-foot">
            ${asset ? `
              <button type="button" class="btn btn-secondary" data-action="poster-focus-from-batch" data-value="${esc(resultKey)}">大图精看</button>
              <button type="button" class="btn btn-ghost" data-action="poster-batch-run-single" data-value="${esc(card.id)}" ${isRunning ? "disabled" : ""}>↻ 重绘</button>
              <button type="button" class="btn btn-ghost" data-action="poster-extend-from-batch" data-value="${esc(resultKey)}">延展</button>
              <button type="button" class="btn btn-ghost" data-action="poster-batch-toggle-edit" data-value="${esc(card.id)}">${card.editingPrompt ? "收起" : "改词"}</button>
              <button type="button" class="btn btn-ghost" data-action="poster-download" data-value="${esc(resultKey)}">下载</button>
            ` : `
              <button type="button" class="btn btn-secondary" data-action="poster-batch-run-single" data-value="${esc(card.id)}" ${isRunning || isQueued ? "disabled" : ""}>${isRunning ? "生成中…" : isQueued ? "排队中…" : "单独生成"}</button>
              <span class="meta">${format.ratio} · ${(card.imageIndexes || []).length ? `用 ${(card.imageIndexes || []).length} 张参考图` : "纯文生图"}</span>
            `}
          </footer>
        </article>`;
      }).join("")}
      ${Array.from({length: remainingSkeletons}, (_, sIdx) => {
        const num = cards.length + sIdx + 1;
        return `<article class="poster-batch-card is-skeleton" aria-busy="true">
          <div class="poster-batch-skel-head">
            <span class="poster-batch-num">#${num}</span>
            <span class="poster-batch-skel-bar" style="width:52%"></span>
          </div>
          <div class="poster-batch-card-media is-pending">
            <div class="poster-gen-canvas">
              <div class="poster-gen-aurora" aria-hidden="true"></div>
              <div class="poster-gen-scanline" aria-hidden="true"></div>
              <div class="poster-gen-center">
                <div class="poster-gen-orb is-sm" aria-hidden="true"></div>
                <strong>${sIdx === 0 ? `正在流式构思方案 #${num}…` : `等待构思方案 #${num}`}</strong>
              </div>
            </div>
          </div>
          <div class="poster-batch-skel-lines">
            <span class="poster-batch-skel-bar" style="width:76%"></span>
            <span class="poster-batch-skel-bar" style="width:92%"></span>
          </div>
        </article>`;
      }).join("")}
    </div>
  </div>`;
}

function posterBatchCardPrompt(card, format, imageIds) {
  const styleCard = posterStyleCards.find(item => item.id === card.styleKey) || posterStyleCards[0];
  const parts = [
    `【设计定位】商业宣传成品海报（${card.angle || "创意方案"}），目标用途：${posterFormatLabel(format)}（${format.ratio}）。`,
    `【视觉风格参考】${styleCard.name}——${styleCard.artDirection}。`,
    card.prompt?.trim() ? `【画面构图与视觉呈现】${card.prompt.trim()}` : ""
  ];
  const copyLines = [
    card.title?.trim() ? `- 主标题（视觉焦点，大字醒目，中文笔画精准无错字）：「${card.title.trim()}」` : "",
    card.subtitle?.trim() ? `- 副标题 / 核心卖点：「${card.subtitle.trim()}」` : "",
    card.badge?.trim() ? `- 行动角标 / 标签：「${card.badge.trim()}」` : ""
  ].filter(Boolean);
  if (copyLines.length) {
    parts.push(`【海报必现文字与专业排版】\n${copyLines.join("\n")}`);
  }
  const badgeFile = ui.file["poster-badge"];
  const badge = posterBadgeState();
  if (badgeFile?.id) {
    if (badge.mode === "ai_fuse") {
      const pinNote = badge.pinPosition ? `请务必将其固定放置在海报的${posterBadgeZoneDesc(badge)}，不要随意挪动位置；` : "";
      parts.push(`【品牌角标 / 二维码融合要求】已附带二维码/品牌角标素材，${pinNote}请将其自然融入海报构图与配色体系中：保留核心二维码/标志识别特征，同时调整周边卡片底色、文字风格与光影氛围，使其与新海报高度协调统一。`);
    } else if (badge.mode === "overlay") {
      parts.push(`【贴片区域光影协调】后续会在海报${posterBadgeZoneDesc(badge)}无损叠加真实可扫码角标。请不要自己绘制假二维码，而是让该区域附近的背景色彩、光影与留白层次自然柔和过渡（避开人物面部与核心大标题），使贴片叠上去后自然融合，绝不留生硬大白框。`);
    }
  }
  return posterFullImagePrompt(format, imageIds, parts.filter(Boolean).join("\n"), {isBatch: true});
}

function posterBatchCardImageIds(card, model = null) {
  const refs = posterRefEntries();
  const indexes = Array.isArray(card.imageIndexes) ? card.imageIndexes : [];
  let ids = indexes.map(i => refs[i - 1]?.file?.id).filter(Boolean);
  const badgeFile = ui.file["poster-badge"];
  const badge = posterBadgeState();
  if (badgeFile?.id && badge.mode === "ai_fuse" && !ids.includes(badgeFile.id)) {
    ids.push(badgeFile.id);
  }
  ids = [...new Set(ids)];
  if (model?.maxReferences && ids.length > model.maxReferences) {
    ids = ids.slice(0, model.maxReferences);
  }
  return ids;
}

async function posterBatchPlan(mode = "plan", targetCardId = null) {
  if (!requireAccount(() => posterBatchPlan(mode, targetCardId))) return;
  if (pending.has("poster-batch-plan")) return;
  const poster = state.poster;
  const batch = posterBatchState(poster);
  const refs = posterRefEntries();
  const badgeFile = ui.file["poster-badge"];
  const badge = posterBadgeState(poster);
  const assetIds = [...refs.map(r => r.file.id)];
  if (badgeFile?.id && badge.mode === "ai_fuse" && !assetIds.includes(badgeFile.id) && assetIds.length < POSTER_MAX_REFERENCES) {
    assetIds.push(badgeFile.id);
  }
  const docIds = posterDocIds();
  const brief = (batch.brief || "").trim();
  const instruction = (batch.followUp || "").trim();
  if (!brief && !assetIds.length && !docIds.length && !instruction) {
    return notify("请先在左侧上传产品参考图/参考资料，或输入你的推广需求。");
  }
  const chatModel = modelFor("chat", assetIds.length ? "vision" : "text", poster.languageModel).selected
    || modelFor("chat", "text", poster.languageModel).selected;
  if (!chatModel) return notify("请先在后台设置上架语言模型。");

  const owner = identity;
  const format = posterFormatById(batch.formatId);
  const totalRequested = mode === "reroll-card"
    ? 1
    : mode === "refine"
      ? Math.max(1, batch.cards.length || Math.floor(Number(batch.count) || 6))
      : Math.max(1, Math.floor(Number(batch.count) || 6));
  const targetCount = mode === "append" ? Math.min(6, Math.max(1, totalRequested)) : totalRequested;
  const chunkSize = 8;

  pending.set("poster-batch-plan", true);
  poster.previewTab = "batch";
  const isRefineMode = mode === "refine" && batch.cards.length > 0;
  const initialBaseCards = mode === "plan" ? [] : [...batch.cards];
  if (mode === "plan") {
    batch.cards = [];
    batch.summary = "";
  }
  Object.assign(posterBatchStream, {
    active: true,
    mode,
    startedAt: Date.now(),
    targetCount: isRefineMode ? batch.cards.length : targetCount,
    baseCount: initialBaseCards.length,
    refinedDone: 0,
    refiningIds: new Set(),
    chars: 0,
    summary: mode === "plan" ? "" : (batch.summary || ""),
    stage: isRefineMode
      ? `正在按指令原地优化全部 ${batch.cards.length} 套方案…`
      : (assetIds.length ? `正在识图分析 ${assetIds.length} 张参考素材并流式构思…` : "AI 正在流式构思套图方案…"),
    tail: ""
  });
  startPosterBatchStreamTimer();
  if (ui.route === "poster") render();

  const normalizeStreamCard = (item, fallbackIdx, keepCard = null) => ({
    id: keepCard?.id || crypto.randomUUID(),
    angle: String(item.angle || item.tag || keepCard?.angle || `方向 ${fallbackIdx}`).slice(0, 28),
    title: String(item.title || keepCard?.title || "").slice(0, 36),
    subtitle: String(item.subtitle || keepCard?.subtitle || "").slice(0, 64),
    badge: String(item.badge || item.date || keepCard?.badge || "").slice(0, 32),
    styleKey: posterStyleCards.some(s => s.id === item.styleKey) ? item.styleKey : (keepCard?.styleKey || "campaign"),
    formatId: posterFormats.some(f => f.id === item.formatId) ? item.formatId : (keepCard?.formatId || format.id),
    imageIndexes: Array.isArray(item.imageIndexes) && item.imageIndexes.length
      ? [...new Set(item.imageIndexes.map(Number).filter(n => Number.isInteger(n) && n >= 1 && n <= assetIds.length))]
      : (keepCard?.imageIndexes || (assetIds.length ? [((fallbackIdx - 1) % assetIds.length) + 1] : [])),
    prompt: String(item.prompt || keepCard?.prompt || "").slice(0, 2000),
    selected: keepCard ? keepCard.selected !== false : true,
    status: keepCard?.assetId ? keepCard.status : "draft",
    jobId: keepCard?.jobId || "",
    assetId: keepCard?.assetId || "",
    error: "",
    editingPrompt: Boolean(keepCard?.editingPrompt)
  });

  try {
    if (isRefineMode) {
      const refineChunkSize = 6;
      const totalCards = batch.cards.length;
      for (let offset = 0; offset < totalCards; offset += refineChunkSize) {
        if (owner !== identity || poster !== state.poster) return;
        const slice = batch.cards.slice(offset, offset + refineChunkSize);
        posterBatchStream.refiningIds = new Set(slice.map(c => c.id));
        posterBatchStream.stage = `正在按指令优化第 ${offset + 1}~${offset + slice.length} / ${totalCards} 套方案…`;
        if (ui.route === "poster") render();

        const payload = {
          modelId: chatModel.id,
          tokenRates: chatModel.tokenRates,
          requestId: crypto.randomUUID(),
          brief,
          instruction,
          strategy: batch.strategy,
          mode: "refine",
          count: slice.length,
          defaultFormat: format.id,
          formatLabel: `${posterFormatLabel(format)}（${format.ratio}）`,
          assetIds,
          docIds,
          badgeMode: badgeFile?.id ? badge.mode : "none",
          badgeAssetId: badgeFile?.id && badge.mode === "ai_fuse" ? badgeFile.id : "",
          badgeZone: badgeFile?.id && (badge.mode === "overlay" || (badge.mode === "ai_fuse" && badge.pinPosition)) ? posterBadgeZoneDesc(badge) : "",
          productId: ui.file["poster-product"]?.id || null,
          existingCards: slice.map(c => ({
            angle: c.angle, title: c.title, subtitle: c.subtitle,
            styleKey: c.styleKey, imageIndexes: c.imageIndexes, prompt: c.prompt
          }))
        };

        let rawStream = "";
        let streamedCount = 0;
        const onDelta = delta => {
          if (owner !== identity || poster !== state.poster) return;
          rawStream += delta;
          posterBatchStream.chars += delta.length;
          const cleanTail = rawStream.replace(/[\r\n\s]+/g, " ").slice(-90);
          posterBatchStream.tail = cleanTail;
          const charsEl = typeof content !== "undefined" && content?.querySelector?.("[data-batch-stream-chars]");
          if (charsEl) charsEl.textContent = `已输出 ${posterBatchStream.chars} 字`;
          const tailEl = typeof content !== "undefined" && content?.querySelector?.("[data-batch-stream-tail]");
          if (tailEl) tailEl.textContent = cleanTail;

          const prog = extractStreamingBatchProgress(rawStream);
          let shouldRender = false;
          if (prog.summary && offset === 0 && prog.summary !== posterBatchStream.summary) {
            posterBatchStream.summary = prog.summary;
            batch.summary = prog.summary;
            shouldRender = true;
          }
          if (prog.cards.length > streamedCount) {
            while (streamedCount < prog.cards.length && streamedCount < slice.length) {
              const targetIdx = offset + streamedCount;
              const orig = batch.cards[targetIdx];
              batch.cards[targetIdx] = normalizeStreamCard(prog.cards[streamedCount], targetIdx + 1, orig);
              posterBatchStream.refiningIds.delete(orig.id);
              streamedCount++;
              posterBatchStream.refinedDone = offset + streamedCount;
            }
            shouldRender = true;
          }
          if (shouldRender && ui.route === "poster") render();
        };

        const result = typeof streamLanguage === "function"
          ? await streamLanguage("poster/plan-batch", payload, onDelta)
          : await api("poster/plan-batch", "POST", payload);

        if (owner !== identity || poster !== state.poster) return;
        if (result?.billing) updateWallet(result.billing);
        const plan = result?.plan;
        if (plan?.summary && offset === 0) batch.summary = plan.summary;
        if (plan?.cards?.length) {
          for (let i = 0; i < Math.min(plan.cards.length, slice.length); i++) {
            const targetIdx = offset + i;
            batch.cards[targetIdx] = normalizeStreamCard(plan.cards[i], targetIdx + 1, batch.cards[targetIdx]);
          }
          posterBatchStream.refinedDone = offset + Math.min(plan.cards.length, slice.length);
        }
        save();
        if (ui.route === "poster") render();
      }
      batch.followUp = "";
      save();
      notify(`已按指令原地优化全部 ${batch.cards.length} 套方案！`);
      return;
    }

    let remaining = targetCount;
    let accumulated = [...initialBaseCards];
    let firstSummary = posterBatchStream.summary;
    const existingForPrompt = () => accumulated.map(c => ({
      angle: c.angle, title: c.title, subtitle: c.subtitle, styleKey: c.styleKey
    }));

    while (remaining > 0) {
      if (owner !== identity || poster !== state.poster) return;
      const sliceCount = Math.min(chunkSize, remaining);
      const effectiveMode = mode === "reroll-card"
        ? "append"
        : (mode === "plan" && accumulated.length > 0 ? "append" : mode);
      const payload = {
        modelId: chatModel.id,
        tokenRates: chatModel.tokenRates,
        requestId: crypto.randomUUID(),
        brief,
        instruction: mode === "reroll-card"
          ? "请换一个与当前列表完全不同的全新创意视角和视觉构图，输出 1 套高质量提案。"
          : instruction,
        strategy: batch.strategy,
        mode: effectiveMode,
        count: sliceCount,
        defaultFormat: format.id,
        formatLabel: `${posterFormatLabel(format)}（${format.ratio}）`,
        assetIds,
        docIds,
        badgeMode: badgeFile?.id ? badge.mode : "none",
        badgeAssetId: badgeFile?.id && badge.mode === "ai_fuse" ? badgeFile.id : "",
        badgeZone: badgeFile?.id && (badge.mode === "overlay" || (badge.mode === "ai_fuse" && badge.pinPosition)) ? posterBadgeZoneDesc(badge) : "",
        productId: ui.file["poster-product"]?.id || null,
        existingCards: existingForPrompt()
      };

      let rawStream = "";
      let streamedCount = 0;
      let streamedCards = [];
      const onDelta = delta => {
        if (owner !== identity || poster !== state.poster) return;
        rawStream += delta;
        posterBatchStream.chars += delta.length;
        const cleanTail = rawStream.replace(/[\r\n\s]+/g, " ").slice(-90);
        posterBatchStream.tail = cleanTail;
        const charsEl = typeof content !== "undefined" && content?.querySelector?.("[data-batch-stream-chars]");
        if (charsEl) charsEl.textContent = `已输出 ${posterBatchStream.chars} 字`;
        const tailEl = typeof content !== "undefined" && content?.querySelector?.("[data-batch-stream-tail]");
        if (tailEl) tailEl.textContent = cleanTail;

        const prog = extractStreamingBatchProgress(rawStream);
        let shouldRender = false;
        if (prog.summary && prog.summary !== posterBatchStream.summary) {
          posterBatchStream.summary = prog.summary;
          if (!firstSummary) firstSummary = prog.summary;
          batch.summary = firstSummary;
          shouldRender = true;
        }
        if (mode !== "reroll-card" && prog.cards.length > streamedCount) {
          while (streamedCount < prog.cards.length) {
            streamedCards.push(normalizeStreamCard(prog.cards[streamedCount], accumulated.length + streamedCount + 1));
            streamedCount++;
          }
          batch.cards = [...accumulated, ...streamedCards];
          posterBatchStream.stage = `已流式生成 ${batch.cards.length - initialBaseCards.length}/${targetCount} 套方案，继续构思中…`;
          shouldRender = true;
        }
        if (shouldRender && ui.route === "poster") render();
      };

      const result = typeof streamLanguage === "function"
        ? await streamLanguage("poster/plan-batch", payload, onDelta, event => {
            if (event?.type === "started") {
              posterBatchStream.stage = assetIds.length
                ? `模型已响应，正在读取 ${assetIds.length} 张参考图…`
                : "模型已响应，正在流式输出方案…";
              const stageEl = typeof content !== "undefined" && content?.querySelector?.("[data-batch-stream-stage]");
              if (stageEl) stageEl.textContent = posterBatchStream.stage;
            }
          })
        : await api("poster/plan-batch", "POST", payload);

      if (owner !== identity || poster !== state.poster) return;
      if (result?.billing) updateWallet(result.billing);
      const plan = result?.plan;
      if (!plan?.cards?.length) break;
      if (plan.summary && !firstSummary) firstSummary = plan.summary;

      const mapped = plan.cards.map((item, idx) => ({
        id: streamedCards[idx]?.id || crypto.randomUUID(),
        angle: item.angle,
        title: item.title,
        subtitle: item.subtitle,
        badge: item.badge || "",
        styleKey: item.styleKey || "campaign",
        formatId: item.formatId || format.id,
        imageIndexes: Array.isArray(item.imageIndexes) ? item.imageIndexes : [],
        prompt: item.prompt || "",
        selected: true,
        status: "draft",
        jobId: "",
        assetId: "",
        error: "",
        editingPrompt: false
      }));

      if (mode === "reroll-card" && targetCardId) {
        const idx = batch.cards.findIndex(c => c.id === targetCardId);
        if (idx >= 0) {
          batch.cards[idx] = {...mapped[0], id: targetCardId};
        }
        remaining = 0;
      } else {
        accumulated = [...accumulated, ...mapped];
        batch.cards = accumulated;
        batch.summary = firstSummary || plan.summary || batch.summary;
        remaining -= mapped.length;
      }
      save();
      if (ui.route === "poster") render();
      if (mapped.length < sliceCount) break;
    }

    if (mode === "refine") batch.followUp = "";
    save();
    notify(mode === "reroll-card"
      ? "已为你换了一个全新创意方案。"
      : `已规划完成，当前共 ${batch.cards.length} 套海报提案，审核后可一键批量生成！`);
  } catch (error) {
    notify(error.message || "AI 批量策划失败，请稍后重试。");
  } finally {
    if (owner === identity) {
      posterBatchStream.active = false;
      stopPosterBatchStreamTimer();
      pending.delete("poster-batch-plan");
      if (ui.route === "poster") render();
    }
  }
}

function posterBatchAddManualCard() {
  const poster = state.poster;
  const batch = posterBatchState(poster);
  const refs = posterRefEntries();
  const num = batch.cards.length + 1;
  batch.cards.push({
    id: crypto.randomUUID(),
    angle: `自定义方案 ${num}`,
    title: "",
    subtitle: "",
    badge: "",
    styleKey: "campaign",
    formatId: batch.formatId || posterPrimaryFormatId(poster),
    imageIndexes: refs.length ? [1] : [],
    prompt: "",
    selected: true,
    status: "draft",
    jobId: "",
    assetId: "",
    error: "",
    editingPrompt: true
  });
  poster.previewTab = "batch";
  save();
  render();
}

function posterBatchStartQueue(singleCardId = null) {
  if (ui.uploading) return notify("正在添加素材，请稍等。");
  if (!requireAccount(() => posterBatchStartQueue(singleCardId))) return;
  const poster = state.poster;
  const batch = posterBatchState(poster);
  const jobsById = new Map((live.allJobs || []).map(job => [job.id, job]));
  const targets = (singleCardId
    ? batch.cards.filter(c => c.id === singleCardId)
    : batch.cards.filter(c => c.selected !== false)
  ).filter(c => !(c.jobId && activeJob(jobsById.get(c.jobId) || {})));
  if (!targets.length) return notify("请先勾选至少 1 张未在生成中的海报提案。");

  const maxRefs = targets.reduce((max, c) => Math.max(max, posterBatchCardImageIds(c).length), 0);
  const modelCap = maxRefs > 1 ? "multiReference" : maxRefs ? "reference" : "generate";
  const model = modelFor("image", modelCap, poster.model).selected;
  if (!model) return notify("当前操作需要先在后台设置上架适用的图片模型。");

  const totalCost = model.price * targets.length;
  if (totalCost > available()) return notify(`积分余额不足（需要约 ${points(totalCost)} 积分）。`);

  const enqueue = () => {
    if (posterBatchRuntime.documentId !== poster.documentId || posterBatchRuntime.owner !== identity) {
      posterBatchRuntime.queuedIds = [];
      posterBatchRuntime.owner = identity;
      posterBatchRuntime.documentId = poster.documentId || (poster.documentId = crypto.randomUUID());
    }
    posterBatchRuntime.paused = false;
    for (const card of targets) {
      card.status = "queued";
      card.error = "";
      card.jobId = "";
      card.assetId = "";
      card.editingPrompt = false;
      if (!posterBatchRuntime.queuedIds.includes(card.id)) {
        posterBatchRuntime.queuedIds.push(card.id);
      }
    }
    poster.previewTab = "batch";
    save();
    render();
    posterBatchPumpQueue();
  };

  if (singleCardId) return enqueue();
  openModal(
    "确认批量生成套图",
    `共 ${targets.length} 张 · ${model.name} · 预计 ${points(totalCost)} 积分`,
    "将直接提交至全站绘图队列，按后台「任务设置」中的同时生成上限自动并发执行，超出上限自动排队，成品自动存入作品画廊。",
    `确认生成 ${targets.length} 张`,
    enqueue
  );
}

async function posterBatchPumpQueue() {
  if (posterBatchRuntime.dispatching || posterBatchRuntime.paused) return;
  const poster = state.poster;
  if (!poster || poster.documentId !== posterBatchRuntime.documentId || identity !== posterBatchRuntime.owner) return;
  if (!posterBatchRuntime.queuedIds.length) return;
  const batch = posterBatchState(poster);

  posterBatchRuntime.dispatching = true;
  try {
    const ownerId = account?.id;
    if (!ownerId) return;
    let totalDispatched = 0;

    while (posterBatchRuntime.queuedIds.length && !posterBatchRuntime.paused) {
      if (identity !== posterBatchRuntime.owner || poster !== state.poster) return;
      const sliceIds = posterBatchRuntime.queuedIds.splice(0, POSTER_JOBS_PER_REQUEST);
      const requests = [];
      const sliceCards = [];
      let sliceCost = 0;

      for (const cardId of sliceIds) {
        const card = batch.cards.find(c => c.id === cardId);
        if (!card) continue;
        const format = posterFormatById(card.formatId || batch.formatId);
        const rawIds = posterBatchCardImageIds(card);
        const modelCap = rawIds.length > 1 ? "multiReference" : rawIds.length ? "reference" : "generate";
        const model = modelFor("image", modelCap, poster.model).selected;
        if (!model) {
          card.status = "failed";
          card.error = "未找到可用的图片模型";
          continue;
        }
        if (sliceCost + model.price > available()) {
          posterBatchRuntime.queuedIds.unshift(cardId, ...sliceIds.slice(sliceIds.indexOf(cardId) + 1));
          posterBatchRuntime.paused = true;
          notify("积分余额不足，剩余排队任务已自动暂停。");
          break;
        }
        sliceCost += model.price;
        const imageIds = posterBatchCardImageIds(card, model);
        requests.push({
          label: `套图 · ${card.angle || posterFormatLabel(format)}`,
          size: `${format.width}x${format.height}`,
          imageIds,
          prompt: posterBatchCardPrompt(card, format, imageIds),
          scope: "poster",
          modelId: model.id,
          unitPrice: model.price,
          requestId: crypto.randomUUID(),
          context: {
            documentId: poster.documentId,
            formatId: format.id,
            posterPromptOnly: true,
            variantSlot: `b${card.id.slice(0, 6)}`,
            batchCardId: card.id,
            batchAngle: card.angle || ""
          }
        });
        sliceCards.push(card);
      }

      if (!requests.length) break;
      try {
        const result = await api("jobs", "POST", {ownerId, requests});
        if (identity !== posterBatchRuntime.owner || poster !== state.poster) return;
        updateWallet(result);
        const createdJobs = result?.jobs || [];
        const tracked = new Map((poster.tracked || []).map(item => [item.id, item]));
        for (let i = 0; i < createdJobs.length; i++) {
          const job = createdJobs[i];
          const card = sliceCards[i];
          if (!live.jobs.some(item => item.id === job.id)) live.jobs.unshift(job);
          if (!live.allJobs.some(item => item.id === job.id)) live.allJobs.unshift(job);
          if (!tracked.has(job.id)) tracked.set(job.id, {id: job.id, ...job.context});
          if (card) {
            card.jobId = job.id;
            card.status = job.status === "queued" ? "queued" : "running";
            card.error = "";
          }
          totalDispatched++;
        }
        poster.tracked = [...tracked.values()];
        if (!state.projects.includes("poster")) state.projects.push("poster");
      } catch (error) {
        for (const card of sliceCards) {
          card.status = "failed";
          card.error = error.message || "提交任务失败";
        }
      }
      save();
      if (ui.route === "poster") render();
    }

    if (typeof poll === "function" && totalDispatched > 0) poll();
  } finally {
    posterBatchRuntime.dispatching = false;
  }
}

function syncPosterBatchQueue(jobs) {
  const poster = state?.poster;
  if (!poster?.batch?.cards?.length) return;
  const jobsById = new Map((jobs || []).map(job => [job.id, job]));
  let changed = false;
  for (const card of poster.batch.cards) {
    if (!card.jobId) continue;
    const job = jobsById.get(card.jobId);
    if (!job) continue;
    if (job.status === "succeeded" && job.assetId && card.assetId !== job.assetId) {
      card.assetId = job.assetId;
      card.status = "succeeded";
      card.error = "";
      changed = true;
    } else if (job.status === "failed" && card.status !== "failed") {
      card.status = "failed";
      card.error = job.error || "生成失败";
      changed = true;
    }
  }
  if (changed) {
    save();
    if (ui.route === "poster") render();
  }
  if (posterBatchRuntime.queuedIds.length && !posterBatchRuntime.paused && posterBatchRuntime.documentId === poster.documentId) {
    posterBatchPumpQueue();
  }
}

async function downloadPosterBatchZip() {
  if (ui.uploading) return notify("正在处理素材，请稍等。");
  const poster = state.poster;
  const batch = posterBatchState(poster);
  const ready = batch.cards
    .map((card, idx) => ({card, idx: idx + 1, ...posterBatchCardAsset(card)}))
    .filter(item => item.asset);
  if (!ready.length) return notify("本套还没有已生成的海报可供下载。");
  const picked = ready.filter(item => item.card.selected !== false);
  const targets = picked.length ? picked : ready;
  const owner = identity;
  ui.uploading = true;
  if (ui.route === "poster") render();
  try {
    const entries = [];
    const usedNames = new Set();
    for (const {card, idx, asset} of targets) {
      const format = posterFormatById(card.formatId || batch.formatId);
      const descriptor = posterOutput(format, asset);
      const blob = await workspaceMedia.getBlob(descriptor);
      if (owner !== identity || poster !== state.poster) return;
      const cleanPart = s => String(s || "").replace(/[\\/:*?"<>|]/g, "_").trim().slice(0, 24);
      const base = [String(idx).padStart(2, "0"), cleanPart(card.angle), cleanPart(card.title)].filter(Boolean).join("-");
      let name = `${base || `海报-${idx}`}.png`;
      let suffix = 2;
      while (usedNames.has(name)) {
        name = `${base || `海报-${idx}`}-${suffix++}.png`;
      }
      usedNames.add(name);
      entries.push({name, blob});
    }
    const zip = await workspaceRaster.zip(entries);
    if (owner !== identity || poster !== state.poster) return;
    await workspaceMedia.download({filename: `${posterFilename()}-套图-${entries.length}张.zip`, render: () => zip});
    notify(`已打包下载 ${entries.length} 张套图海报。`);
  } catch (error) {
    notify(error.message || "打包下载套图失败，请稍后重试。");
  } finally {
    if (owner === identity) {
      ui.uploading = false;
      if (ui.route === "poster") render();
    }
  }
}
