// AI 工具定义：字段配置 + 分组。前端据此渲染表单与工具卡片。
export interface FieldDef {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'select';
  placeholder?: string;
  options?: string[];
  required?: boolean;
}

export interface AiTool {
  id: string;
  name: string;
  tagline: string;
  icon: string;
  group: 'teach' | 'research' | 'admin' | 'title' | 'general';
  fields: FieldDef[];
}

export interface ToolGroup {
  id: 'teach' | 'research' | 'admin' | 'title' | 'general';
  label: string;
  desc: string;
  color: string;
}

export const TOOL_GROUPS: ToolGroup[] = [
  { id: 'teach',     label: '教学', desc: '备课、出卷、评语、成绩', color: 'var(--line-teach)' },
  { id: 'research',  label: '科研', desc: '文献、论文、申报、翻译', color: 'var(--line-research)' },
  { id: 'title',     label: '职称评审', desc: '述职、业绩、申报、答辩', color: 'var(--line-mentor)' },
  { id: 'admin',     label: '行政', desc: '公文、纪要、报销', color: 'var(--line-admin)' },
  { id: 'general',   label: '通用', desc: '配图、代码', color: 'var(--line-ai)' },
];

export const AI_TOOLS: AiTool[] = [
  // ===== 教学 =====
  {
    id: 'exam', name: '出卷', group: 'teach', icon: '卷',
    tagline: '输入范围与教材，生成可直接使用的试卷。',
    fields: [
      { key: 'subject', label: '课程 / 科目', type: 'text', placeholder: '如：高等数学', required: true },
      { key: 'textbook', label: '参考教材', type: 'text', placeholder: '如：同济《高等数学》第七版' },
      { key: 'scope', label: '出题范围', type: 'text', placeholder: '如：第 1-3 章，极限与导数', required: true },
      { key: 'types', label: '题型', type: 'select', options: ['选择、填空、简答', '选择、判断、计算', '选择、简答、论述', '填空、计算、证明'] },
      { key: 'difficulty', label: '难度', type: 'select', options: ['简单', '中等', '较难', '中等偏难'] },
      { key: 'count', label: '题目数量', type: 'select', options: ['5 道', '10 道', '15 道', '20 道'] },
    ],
  },
  {
    id: 'lesson', name: '教案', group: 'teach', icon: '案',
    tagline: '输入课程与章节，生成完整教案。',
    fields: [
      { key: 'subject', label: '课程', type: 'text', placeholder: '如：大学物理', required: true },
      { key: 'topic', label: '章节 / 主题', type: 'text', placeholder: '如：第 4 章 刚体转动', required: true },
      { key: 'hours', label: '课时', type: 'select', options: ['1 课时', '2 课时', '3 课时'] },
      { key: 'audience', label: '授课对象', type: 'select', options: ['本科生', '研究生', '专科生'] },
    ],
  },
  {
    id: 'syllabus', name: '教学大纲', group: 'teach', icon: '纲',
    tagline: '输入课程信息，生成课程教学大纲。',
    fields: [
      { key: 'subject', label: '课程名称', type: 'text', placeholder: '如：数据结构', required: true },
      { key: 'hours', label: '总学时', type: 'text', placeholder: '如：64 学时（48 理论 + 16 实验）' },
      { key: 'audience', label: '授课对象', type: 'select', options: ['本科生', '研究生', '专科生'] },
      { key: 'requirement', label: '前置课程（可选）', type: 'text', placeholder: '如：C 语言程序设计' },
    ],
  },
  {
    id: 'courseware', name: '课件大纲', group: 'teach', icon: '课',
    tagline: '输入主题，生成 PPT 逐页大纲。',
    fields: [
      { key: 'subject', label: '课程 / 主题', type: 'text', placeholder: '如：宏观经济学的供需理论', required: true },
      { key: 'pages', label: '页数', type: 'select', options: ['10 页左右', '15 页左右', '20 页左右'] },
      { key: 'style', label: '风格', type: 'select', options: ['理论讲授', '案例教学', '互动讨论'] },
    ],
  },
  {
    id: 'exercise', name: '练习题生成', group: 'teach', icon: '练',
    tagline: '输入知识点，生成配套练习题与答案。',
    fields: [
      { key: 'subject', label: '课程', type: 'text', placeholder: '如：线性代数', required: true },
      { key: 'knowledge', label: '知识点', type: 'text', placeholder: '如：矩阵的秩', required: true },
      { key: 'count', label: '题目数量', type: 'select', options: ['5 道', '10 道', '15 道'] },
      { key: 'difficulty', label: '难度', type: 'select', options: ['基础', '中等', '提高'] },
    ],
  },
  {
    id: 'parse', name: '试题解析', group: 'teach', icon: '解',
    tagline: '粘贴题目，给出答案与详细讲解。',
    fields: [
      { key: 'question', label: '题目内容', type: 'textarea', placeholder: '粘贴题目，可含公式、图表描述…', required: true },
      { key: 'detail', label: '讲解详细度', type: 'select', options: ['简答（给答案）', '标准（答案+步骤）', '详细（逐步讲解）'] },
    ],
  },
  {
    id: 'comment', name: '学生评语', group: 'teach', icon: '评',
    tagline: '输入学生特点，批量生成个性化评语。',
    fields: [
      { key: 'names', label: '学生姓名（每行一个）', type: 'textarea', placeholder: '张三\n李四\n王五', required: true },
      { key: 'traits', label: '学生特点（可选，对应每行）', type: 'textarea', placeholder: '认真但内向\n活泼进步大\n（可留空）' },
      { key: 'tone', label: '风格', type: 'select', options: ['鼓励为主', '客观中肯', '严格鞭策'] },
      { key: 'length', label: '长度', type: 'select', options: ['一句话', '两三句', '一段话'] },
    ],
  },
  {
    id: 'grade', name: '成绩分析', group: 'teach', icon: '绩',
    tagline: '粘贴成绩，生成统计分析与教学建议。',
    fields: [
      { key: 'subject', label: '课程名称', type: 'text', placeholder: '如：高等数学', required: true },
      { key: 'data', label: '成绩数据', type: 'textarea', placeholder: '每行一个分数，或「姓名,分数」', required: true },
      { key: 'focus', label: '分析重点', type: 'select', options: ['整体分布', '及格率与薄弱点', '教学建议', '综合分析'] },
    ],
  },

  // ===== 科研 =====
  {
    id: 'review', name: '文献综述', group: 'research', icon: '综',
    tagline: '输入主题，生成文献综述大纲与框架。',
    fields: [
      { key: 'topic', label: '研究主题', type: 'text', placeholder: '如：人工智能在高等教育中的应用', required: true },
      { key: 'scope', label: '综述范围（可选）', type: 'text', placeholder: '如：近五年国内外研究' },
    ],
  },
  {
    id: 'proposal', name: '开题报告', group: 'research', icon: '开',
    tagline: '输入选题，生成开题报告框架。',
    fields: [
      { key: 'title', label: '论文题目', type: 'text', placeholder: '如：基于大语言模型的个性化学习路径研究', required: true },
      { key: 'background', label: '背景简述（可选）', type: 'textarea', placeholder: '简要说明研究背景与要解决的问题' },
    ],
  },
  {
    id: 'apply', name: '课题申报书', group: 'research', icon: '申',
    tagline: '输入课题，生成申报书框架。',
    fields: [
      { key: 'title', label: '课题名称', type: 'text', placeholder: '如：生成式人工智能赋能高校教学改革研究', required: true },
      { key: 'background', label: '背景简述（可选）', type: 'textarea', placeholder: '简要说明立项背景与目标' },
    ],
  },
  {
    id: 'polish', name: '论文润色', group: 'research', icon: '润',
    tagline: '粘贴论文段落，AI 润色改写。',
    fields: [
      { key: 'mode', label: '处理方式', type: 'select', options: ['润色', '改写', '扩写', '缩写'], required: true },
      { key: 'text', label: '文本内容', type: 'textarea', placeholder: '粘贴需要处理的文本…', required: true },
    ],
  },
  {
    id: 'translate', name: '翻译', group: 'research', icon: '译',
    tagline: '中英互译，学术语体更稳。',
    fields: [
      { key: 'direction', label: '方向', type: 'select', options: ['中文 → 英文', '英文 → 中文'], required: true },
      { key: 'text', label: '文本内容', type: 'textarea', placeholder: '粘贴需要翻译的文本…', required: true },
    ],
  },
  {
    id: 'abstract', name: '论文摘要', group: 'research', icon: '摘',
    tagline: '粘贴论文，生成规范摘要。',
    fields: [
      { key: 'text', label: '论文内容 / 要点', type: 'textarea', placeholder: '粘贴论文正文或核心要点…', required: true },
      { key: 'lang', label: '摘要语言', type: 'select', options: ['中文', '英文', '中英双语'] },
    ],
  },

  // ===== 行政 =====
  {
    id: 'gongwen', name: '公文写作', group: 'admin', icon: '文',
    tagline: '输入事由，生成规范公文。',
    fields: [
      { key: 'type', label: '文种', type: 'select', options: ['通知', '请示', '报告', '函'], required: true },
      { key: 'subject', label: '事由', type: 'text', placeholder: '如：关于举办教学研讨会的通知', required: true },
      { key: 'to', label: '主送对象', type: 'text', placeholder: '如：各教研室' },
      { key: 'details', label: '具体事项', type: 'textarea', placeholder: '时间、地点、议程等' },
    ],
  },
  {
    id: 'meeting', name: '会议纪要', group: 'admin', icon: '会',
    tagline: '输入议题决议，整理成规范纪要。',
    fields: [
      { key: 'title', label: '会议名称', type: 'text', placeholder: '如：2026 年度教学工作会议', required: true },
      { key: 'time', label: '时间', type: 'text', placeholder: '如：2026 年 8 月 15 日' },
      { key: 'content', label: '议题 / 讨论内容', type: 'textarea', placeholder: '如：讨论了下学期课程安排…', required: true },
      { key: 'decisions', label: '决议事项（可选）', type: 'textarea', placeholder: '如：确定由张老师负责大纲修订' },
    ],
  },
  {
    id: 'reimburse', name: '行政报销', group: 'admin', icon: '报',
    tagline: '输入费用明细，整理报销清单。',
    fields: [
      { key: 'type', label: '报销类型', type: 'select', options: ['差旅费', '会议费', '材料费', '版面费', '其他'], required: true },
      { key: 'details', label: '费用明细', type: 'textarea', placeholder: '如：8 月 10 日北京出差，机票 1200、住宿 800…', required: true },
      { key: 'budget', label: '预算科目', type: 'text', placeholder: '如：课题 A · 差旅费' },
    ],
  },

  // ===== 职称评审 =====
  {
    id: 'shuzhi', name: '述职报告', group: 'title', icon: '述',
    tagline: '输入工作业绩，生成述职报告。',
    fields: [
      { key: 'period', label: '述职周期', type: 'select', options: ['年度述职', '聘期述职'], required: true },
      { key: 'title', label: '现任职称', type: 'text', placeholder: '如：讲师 / 副教授', required: true },
      { key: 'teaching', label: '教学业绩', type: 'textarea', placeholder: '如：承担 4 门课程，年均 300 学时，学生评教 95 分…' },
      { key: 'research', label: '科研业绩', type: 'textarea', placeholder: '如：主持课题 2 项，发表论文 5 篇，其中 SCI 2 篇…' },
      { key: 'other', label: '其他工作（可选）', type: 'textarea', placeholder: '如：班主任、竞赛指导、社会服务…' },
    ],
  },
  {
    id: 'yeji', name: '业绩总结', group: 'title', icon: '绩',
    tagline: '输入成果，生成业绩综述。',
    fields: [
      { key: 'title', label: '申报职称', type: 'text', placeholder: '如：副教授', required: true },
      { key: 'achievements', label: '成果清单', type: 'textarea', placeholder: '论文、项目、获奖、专利等，逐条列出…', required: true },
      { key: 'focus', label: '侧重点', type: 'select', options: ['教学业绩', '科研业绩', '教学科研并重'] },
    ],
  },
  {
    id: 'shenbao', name: '职称申报书', group: 'title', icon: '申',
    tagline: '生成职称申报材料框架。',
    fields: [
      { key: 'title', label: '申报职称', type: 'text', placeholder: '如：副教授', required: true },
      { key: 'dept', label: '学科 / 院系', type: 'text', placeholder: '如：计算机学院' },
      { key: 'achievements', label: '主要成果（可选）', type: 'textarea', placeholder: '简要列出代表性成果…' },
    ],
  },
  {
    id: 'tuijian', name: '专家推荐信', group: 'title', icon: '荐',
    tagline: '生成职称评审推荐信。',
    fields: [
      { key: 'name', label: '被推荐人姓名', type: 'text', placeholder: '如：张某某', required: true },
      { key: 'title', label: '申报职称', type: 'text', placeholder: '如：副教授', required: true },
      { key: 'relation', label: '推荐人关系', type: 'select', options: ['学术导师', '同行专家', '院系领导'] },
      { key: 'strengths', label: '被推荐人优点（可选）', type: 'textarea', placeholder: '如：教学认真、科研扎实、师德良好…' },
    ],
  },
  {
    id: 'dabian', name: '答辩陈述稿', group: 'title', icon: '辩',
    tagline: '生成职称评审答辩陈述稿。',
    fields: [
      { key: 'title', label: '申报职称', type: 'text', placeholder: '如：副教授', required: true },
      { key: 'achievements', label: '核心业绩', type: 'textarea', placeholder: '答辩要突出的教学与科研成果…', required: true },
      { key: 'duration', label: '陈述时长', type: 'select', options: ['5 分钟', '8 分钟', '10 分钟', '15 分钟'] },
    ],
  },

  // ===== 通用 =====
  {
    id: 'image', name: '配图生成', group: 'general', icon: '图',
    tagline: '输入描述，生成课件配图。',
    fields: [
      { key: 'purpose', label: '用途', type: 'select', options: ['课件配图', '示意图/图表', '封面图', '教学场景插画', '图标/logo'], required: true },
      { key: 'prompt', label: '图片描述', type: 'textarea', placeholder: '如：一个斜面，上面放着一个木块', required: true },
      { key: 'size', label: '尺寸', type: 'select', options: ['1024x1024 方形', '1536x1024 横版', '1024x1536 竖版'] },
    ],
  },
  {
    id: 'code', name: '代码生成', group: 'general', icon: '码',
    tagline: '描述需求，生成数据处理代码。',
    fields: [
      { key: 'language', label: '语言', type: 'select', options: ['Python', 'R', 'MATLAB'], required: true },
      { key: 'requirement', label: '需求描述', type: 'textarea', placeholder: '如：读取 CSV 文件，计算各列均值并画柱状图', required: true },
    ],
  },
];
