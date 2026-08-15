# teacher-toolbox

STATE          no-visual-authority
MODE           operate (home/index：导航与检索，任务 = 找到工具去用)；detail 页 = read
SCENE          办公室电脑、白天亮光、时间紧（课间/改卷间隙），技术水平参差（会用 AI 到只会 Office）
JOB            离开前能：① 从「我要做什么」场景入口或六大模块找到目标工具；② 点进详情页看懂「解决什么 / 怎么用 / 多少钱 / AI 替代方案」

TRUE           （本站自有事实，非第三方工具事实）
               - 定位文案「职业办公工具箱 · 按职业聚合工具与技能」，自述
               - 六大模块分类结构（教学/科研/行政/学生指导/个人效率/AI），本站自定
               - 工具「免费/付费」属性若写，须为可查证事实（如 Zotero 免费、知网收费）
ASPIRATIONAL   暂无「最好/最全/最权威」类比较级宣称；一律不渲染为 claim

CONTENT        内容单元 = 工具/技能（一页一个）
               字段：name, tagline, module, scenarios[], difficulty(1-3), price, platforms[], rating, ai_alt, tutorial(markdown), faq[]
               重复集：每模块工具 min≈5 / typical≈12 / max≈25；每工具场景标签 1-5 个
STATES         首页实际出现的：empty（某模块暂无工具）、loading（搜索）、no-result（搜索无结果）、overflow（工具多时）

UNINVENTABLE   真实第三方工具的：价格档位、评分数字、用户量/下载量、「最佳/第一」排名、功能承诺、证书编号、benchmark 数据
ILLUSTRATIVE   可编写：教程步骤、用法、场景映射（如实）；本站定位文案；演示数据需标 data-illustrative

UNTOUCHABLE    无（全新站：无域名/logo/法律文本/既有组件/数据契约）
WRONG-EVEN-IF-POLISHED   大厂 SaaS 营销页（渐变背景 + 卡片卖点 + CTA 按钮）；炫技动效/粒子背景；冷冰冰纯数据表格

INFERRED       - 浅色、桌面优先、信息密度高、动效近零（由 MODE+SCENE 推出）
               - 断点集 390 / 834 / 1024 / 1440 / 1920
OPEN           站点名/品牌名未定；域名未定

---

# DIRECTION CONTRACT  (seed: teacher-toolbox:2026-08-15  →  A=18 Beck Underground  B=33 Ceefax)

RUT           工具导航站默认脸：渐变 hero + 三列卡片墙（emoji 图标 + 标题 + 两行灰字 + 彩色 pill），16px 圆角软阴影幽灵卡。排除。
COUNTER       黑底终端风：纯黑、全 mono、荧光字、直角。排除。

THESIS        工具目录不是卡片墙，而是一张大学老师能一眼读完的分类地图：模块是线路，工具是站点，AI 是贯穿全图的虚线。
OWN-WORLD     Beck 伦敦地铁图（0/45/90 度拓扑、站点圆点、线路彩色、换乘交汇）× Ceefax 图文电视（受限七色、2×3 像素块图标、紧凑字符网格）。底子用简报定的浅色纸面，不借 Ceefax 黑底荧光。
STORY         首屏是一张浅色线路图；点一条线路（模块）或一个换乘站（场景），视图沿 45 度折线行进到工具站点，展开为站点信息牌（详情页）。
FIRST VIEWPORT  浅色纸面；顶部「大学老师」站名 + 搜索框；六条彩线的线路图，AI 虚线贯穿全图，交点即场景换乘站。
FORM          地图层作导航，工具沿线路排成行而非卡片；详情页是站点信息牌；点阵图标统一 2×3 像素块。
TELL          每个工具图标用像素块拼的点阵图（非 emoji / 非圆角 SVG）；AI 替代方案 = 通向 AI 虚线的支线，同一规则无处不在。
