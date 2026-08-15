// 服务端 AI 生成逻辑：多 provider 自动切换，含各工具的 prompt 模板。
// 只在服务端运行，API Key 不暴露给前端。
// 顺序：智谱（免费）→ DeepSeek（兜底）。某家未配置 key / 额度不足 / 报错则自动切下一家。

interface Provider {
  name: string;
  apiKey: string | undefined;
  baseUrl: string;
  model: string;
}

// 对话 provider 链：免费优先，付费兜底
const CHAT_PROVIDERS: Provider[] = [
  {
    name: '智谱',
    apiKey: import.meta.env.ZHIPU_API_KEY,
    baseUrl: (import.meta.env.ZHIPU_BASE_URL || 'https://open.bigmodel.cn/api/paas/v4') + '/chat/completions',
    model: 'glm-4-flash', // 永久免费
  },
  {
    name: 'DeepSeek',
    apiKey: import.meta.env.DEEPSEEK_API_KEY,
    baseUrl: (import.meta.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com') + '/chat/completions',
    model: 'deepseek-chat',
  },
].filter((p) => p.apiKey);

interface GenerateParams {
  tool: string;          // 工具标识：exam / lesson / gongwen / meeting / polish
  input: Record<string, string>;
}

interface PromptDef {
  system: string;
  buildUser: (input: Record<string, string>) => string;
  temperature: number;
}

// 各工具的 prompt 模板
const PROMPTS: Record<string, PromptDef> = {
  exam: {
    system: '你是一名高校教师，擅长按照教学大纲和教材出规范的试卷。',
    buildUser: (i) => {
      const lines: string[] = ['请根据以下条件出一份试卷：'];
      lines.push(`- 课程/科目：${i.subject || '（未填写）'}`);
      lines.push(`- 参考教材：${i.textbook || '（未填写）'}`);
      lines.push(`- 出题范围：${i.scope || '（未填写）'}`);
      lines.push(`- 题型：${i.types || '选择、填空、简答'}`);
      lines.push(`- 难度：${i.difficulty || '中等'}`);
      lines.push(`- 题目数量：${i.count || '10 道'}`);
      lines.push('');
      lines.push('要求：');
      lines.push('1. 试卷结构完整，含标题、说明、各题分值、总分');
      lines.push('2. 每道题给出参考答案和分值');
      lines.push('3. 题目紧扣出题范围，难度符合要求');
      lines.push('4. 用 Markdown 格式输出，方便直接复制到 Word');
      return lines.join('\n');
    },
    temperature: 0.4,
  },
  lesson: {
    system: '你是一名高校教师，擅长编写规范的教学设计和教案。',
    buildUser: (i) => {
      const lines: string[] = ['请根据以下条件写一份教案：'];
      lines.push(`- 课程：${i.subject || '（未填写）'}`);
      lines.push(`- 章节/主题：${i.topic || '（未填写）'}`);
      lines.push(`- 课时：${i.hours || '2 课时'}`);
      lines.push(`- 授课对象：${i.audience || '本科生'}`);
      lines.push('');
      lines.push('要求：含教学目标、教学重难点、教学过程（导入/讲授/练习/小结）、板书设计、课后作业。用 Markdown 输出。');
      return lines.join('\n');
    },
    temperature: 0.5,
  },
  gongwen: {
    system: '你是一名高校行政人员，精通公文写作规范。',
    buildUser: (i) => {
      const lines: string[] = [`请写一份「${i.type || '通知'}」：`];
      lines.push(`- 事由：${i.subject || '（未填写）'}`);
      lines.push(`- 主送对象：${i.to || '（未填写）'}`);
      if (i.details) lines.push(`- 具体事项：${i.details}`);
      lines.push('');
      lines.push('要求：格式规范（标题、主送、正文、落款、日期），语言符合公文语体，可直接使用。');
      return lines.join('\n');
    },
    temperature: 0.3,
  },
  meeting: {
    system: '你是一名高校行政人员，擅长整理规范的会议纪要。',
    buildUser: (i) => {
      const lines: string[] = ['请根据以下信息整理一份会议纪要：'];
      lines.push(`- 会议名称：${i.title || '（未填写）'}`);
      lines.push(`- 时间：${i.time || '（未填写）'}`);
      lines.push(`- 议题/讨论内容：${i.content || '（未填写）'}`);
      if (i.decisions) lines.push(`- 决议事项：${i.decisions}`);
      lines.push('');
      lines.push('要求：含会议信息、议题、讨论要点、决议事项（含责任人与时限）、待办。用 Markdown 输出。');
      return lines.join('\n');
    },
    temperature: 0.3,
  },
  polish: {
    system: '你是一名学术写作助手，擅长润色和改写学术文本。',
    buildUser: (i) => {
      const mode = i.mode || '润色';
      return `请对以下文本进行「${mode}」：\n\n${i.text || '（未填写）'}\n\n直接输出处理后的文本，不要额外解释。`;
    },
    temperature: 0.5,
  },
  translate: {
    system: '你是一名专业的学术翻译，中英文互译准确，术语规范。',
    buildUser: (i) => {
      const direction = i.direction || '中文 → 英文';
      return `请将以下文本${direction}：\n\n${i.text || '（未填写）'}\n\n直接输出翻译结果，不要额外解释。`;
    },
    temperature: 0.3,
  },
  syllabus: {
    system: '你是一名高校教师，擅长编写规范的课程教学大纲。',
    buildUser: (i) => {
      const lines: string[] = [`请编写「${i.subject || ''}」课程教学大纲：`];
      lines.push(`- 总学时：${i.hours || '（未填写）'}`);
      lines.push(`- 授课对象：${i.audience || '本科生'}`);
      if (i.requirement) lines.push(`- 前置课程：${i.requirement}`);
      lines.push('');
      lines.push('要求：含课程性质与目标、教学内容与学时分配、教学方法、考核方式、参考教材。用 Markdown 输出，含学时分配表。');
      return lines.join('\n');
    },
    temperature: 0.4,
  },
  courseware: {
    system: '你是一名高校教师，擅长设计课件结构。',
    buildUser: (i) => {
      const lines: string[] = [`请为「${i.subject || ''}」设计课件大纲：`];
      lines.push(`- 页数：${i.pages || '15 页左右'}`);
      lines.push(`- 风格：${i.style || '理论讲授'}`);
      lines.push('');
      lines.push('要求：逐页列出标题和每页要点，标注哪些页需要配图/动画/互动。用 Markdown 输出。');
      return lines.join('\n');
    },
    temperature: 0.4,
  },
  exercise: {
    system: '你是一名高校教师，擅长出练习题并附答案。',
    buildUser: (i) => {
      const lines: string[] = [`请为「${i.subject || ''}」的「${i.knowledge || ''}」知识点出练习题：`];
      lines.push(`- 数量：${i.count || '10 道'}`);
      lines.push(`- 难度：${i.difficulty || '中等'}`);
      lines.push('');
      lines.push('要求：每道题附参考答案；题型多样（选择/填空/计算/简答）；紧扣知识点。用 Markdown 输出。');
      return lines.join('\n');
    },
    temperature: 0.4,
  },
  abstract: {
    system: '你是一名学术写作助手，擅长撰写规范的论文摘要。',
    buildUser: (i) => {
      const lang = i.lang || '中文';
      return `请为以下内容撰写${lang}论文摘要：\n\n${i.text || ''}\n\n要求：含研究目的、方法、结果、结论四要素，200-300 字。直接输出摘要。`;
    },
    temperature: 0.4,
  },
  apply: {
    system: '你是一名高校教师/研究者，熟悉课题申报书的规范。',
    buildUser: (i) => {
      const lines: string[] = [`请为「${i.title || ''}」生成一份课题申报书框架：`];
      if (i.background) lines.push(`背景简述：${i.background}`);
      lines.push('');
      lines.push('要求包含：立项依据、研究目标与内容、创新点、研究方法与技术路线、可行性分析、预期成果、进度与经费安排。用 Markdown 输出，每部分给框架和写作提示。');
      return lines.join('\n');
    },
    temperature: 0.4,
  },
  code: {
    system: '你是一名程序员，擅长写数据处理和分析代码，代码可运行、有注释。',
    buildUser: (i) => {
      return `请用 ${i.language || 'Python'} 实现以下需求：\n\n${i.requirement || ''}\n\n要求：代码完整可运行、有中文注释、说明依赖库。用 Markdown 代码块输出。`;
    },
    temperature: 0.3,
  },
  reimburse: {
    system: '你是一名高校财务助理，熟悉高校报销政策与票据整理规范。',
    buildUser: (i) => {
      const lines: string[] = ['请帮我整理以下报销信息：'];
      lines.push(`- 报销类型：${i.type || '（未填写）'}`);
      lines.push(`- 费用明细：${i.details || '（未填写）'}`);
      lines.push(`- 经费来源/预算科目：${i.budget || '（未填写）'}`);
      lines.push('');
      lines.push('要求：给出报销所需材料清单、填单要点、以及整理成台账的格式建议。用 Markdown 输出。');
      return lines.join('\n');
    },
    temperature: 0.3,
  },
  comment: {
    system: '你是一名高校教师/班主任，擅长为学生撰写真诚、贴切、个性化的评语。',
    buildUser: (i) => {
      const names = (i.names || '').split('\n').map((s) => s.trim()).filter(Boolean);
      const traits = (i.traits || '').split('\n').map((s) => s.trim());
      const lines: string[] = ['请为以下学生撰写期末评语：'];
      names.forEach((n, idx) => {
        const t = traits[idx] || '（无特别说明，请根据常见学生类型合理生成）';
        lines.push(`${idx + 1}. ${n}：${t}`);
      });
      lines.push('');
      lines.push(`风格：${i.tone || '鼓励为主'}；长度：${i.length || '两三句'}。`);
      lines.push('要求：');
      lines.push('1. 每位学生独立成段，标注姓名');
      lines.push('2. 评语具体、真诚、有针对性，避免空洞套话');
      lines.push('3. 用 Markdown 列表输出，方便复制');
      return lines.join('\n');
    },
    temperature: 0.6,
  },
  grade: {
    system: '你是一名高校教师，擅长做成绩统计与教学分析。',
    buildUser: (i) => {
      const lines: string[] = [`请分析「${i.subject || '本课程'}」的成绩数据：`];
      lines.push('');
      lines.push(i.data || '');
      lines.push('');
      lines.push(`分析重点：${i.focus || '综合分析'}。`);
      lines.push('要求：');
      lines.push('1. 先做基本统计：人数、最高分、最低分、平均分、中位数');
      lines.push('2. 分段统计：优秀(≥90)、良好(80-89)、中等(70-79)、及格(60-69)、不及格(<60) 的人数与比例');
      lines.push('3. 及格率、平均分的解读');
      lines.push('4. 结合分析重点给出教学建议');
      lines.push('5. 用 Markdown 输出，含表格');
      return lines.join('\n');
    },
    temperature: 0.3,
  },
  parse: {
    system: '你是一名高校教师，擅长为学生讲解题目，讲解清晰、步骤完整。',
    buildUser: (i) => {
      const detailMap: Record<string, string> = {
        '简答（给答案）': '只给出答案，简要说明',
        '标准（答案+步骤）': '给出答案和关键解题步骤',
        '详细（逐步讲解）': '逐步详细讲解，说明每一步的原理和依据',
      };
      return `请解析以下题目：\n\n${i.question || ''}\n\n讲解详细度：${detailMap[i.detail] || '标准'}。\n\n要求：\n1. 先给答案，再给解题过程\n2. 步骤清晰，公式用文本表示（如 x^2）\n3. 用 Markdown 输出`;
    },
    temperature: 0.3,
  },
  review: {
    system: '你是一名高校教师/研究者，擅长撰写文献综述。',
    buildUser: (i) => {
      const lines: string[] = [`请为研究主题「${i.topic || ''}」生成文献综述框架：`];
      if (i.scope) lines.push(`综述范围：${i.scope}`);
      lines.push('');
      lines.push('要求：');
      lines.push('1. 给出综述的整体结构（引言、各主题部分、总结与展望）');
      lines.push('2. 每个部分列出应涵盖的核心议题和关键词');
      lines.push('3. 指出该领域的主要研究方向和代表性成果类型');
      lines.push('4. 用 Markdown 输出，层级清晰');
      return lines.join('\n');
    },
    temperature: 0.4,
  },
  proposal: {
    system: '你是一名高校教师/研究者，熟悉开题报告的规范。',
    buildUser: (i) => {
      const lines: string[] = [`请为「${i.title || ''}」生成一份开题报告框架：`];
      if (i.background) lines.push(`背景简述：${i.background}`);
      lines.push('');
      lines.push('要求包含：选题背景与意义、国内外研究现状、研究内容与方法、技术路线、预期成果、进度安排、参考文献方向。');
      lines.push('用 Markdown 输出，每个部分给出框架和写作提示。');
      return lines.join('\n');
    },
    temperature: 0.4,
  },
  shuzhi: {
    system: '你是一名高校教师，熟悉教师述职报告的规范与写法。',
    buildUser: (i) => {
      const lines: string[] = [`请为我写一份${i.period || '年度述职'}报告：`];
      lines.push(`- 现任职称：${i.title || '（未填写）'}`);
      if (i.teaching) lines.push(`- 教学业绩：${i.teaching}`);
      if (i.research) lines.push(`- 科研业绩：${i.research}`);
      if (i.other) lines.push(`- 其他工作：${i.other}`);
      lines.push('');
      lines.push('要求：');
      lines.push('1. 结构完整：思想政治表现、教学工作、科研工作、其他工作、不足与努力方向');
      lines.push('2. 语言朴实、实事求是，用第一人称');
      lines.push('3. 未提供的部分用「〔待补充〕」占位提示');
      lines.push('4. 用 Markdown 输出');
      return lines.join('\n');
    },
    temperature: 0.4,
  },
  yeji: {
    system: '你是一名高校教师，擅长整理和提炼业绩成果。',
    buildUser: (i) => {
      const lines: string[] = [`请为申报「${i.title || '职称'}」整理一份业绩总结：`];
      lines.push('');
      lines.push('我的成果清单：');
      lines.push(i.achievements || '（未填写）');
      lines.push('');
      lines.push(`侧重点：${i.focus || '教学科研并重'}。`);
      lines.push('要求：');
      lines.push('1. 分类归纳（教学、科研、其他），提炼代表性成果');
      lines.push('2. 用数据说话，突出贡献与影响');
      lines.push('3. 语言正式，适合写入申报材料');
      lines.push('4. 用 Markdown 输出');
      return lines.join('\n');
    },
    temperature: 0.4,
  },
  shenbao: {
    system: '你是一名高校教师，熟悉职称评审申报材料的规范。',
    buildUser: (i) => {
      const lines: string[] = [`请为申报「${i.title || '职称'}」生成申报材料框架：`];
      if (i.dept) lines.push(`- 学科/院系：${i.dept}`);
      if (i.achievements) lines.push(`- 主要成果：${i.achievements}`);
      lines.push('');
      lines.push('要求：');
      lines.push('1. 列出申报所需的全部材料清单（按类别）');
      lines.push('2. 给出每类材料的填写要点和注意事项');
      lines.push('3. 提示常见遗漏项');
      lines.push('4. 用 Markdown 输出');
      return lines.join('\n');
    },
    temperature: 0.3,
  },
  tuijian: {
    system: '你是一名高校资深教师/专家，擅长撰写客观、得体的职称推荐信。',
    buildUser: (i) => {
      const lines: string[] = [`请为「${i.name || '（未填写）'}」写一封申报「${i.title || '职称'}」的专家推荐信：`];
      lines.push(`- 推荐人与被推荐人关系：${i.relation || '同行专家'}`);
      if (i.strengths) lines.push(`- 被推荐人优点：${i.strengths}`);
      lines.push('');
      lines.push('要求：');
      lines.push('1. 从学术水平、教学能力、师德师风等方面客观评价');
      lines.push('2. 语气得体、不浮夸，符合推荐信规范');
      lines.push('3. 落款留空（推荐人签名、日期）');
      lines.push('4. 用 Markdown 输出');
      return lines.join('\n');
    },
    temperature: 0.4,
  },
  dabian: {
    system: '你是一名高校教师，擅长撰写职称评审答辩陈述稿。',
    buildUser: (i) => {
      const lines: string[] = [`请为我写一份申报「${i.title || '职称'}」的答辩陈述稿：`];
      lines.push(`- 陈述时长：${i.duration || '10 分钟'}`);
      lines.push('- 核心业绩：');
      lines.push(i.achievements || '（未填写）');
      lines.push('');
      lines.push('要求：');
      lines.push('1. 结构：开场问候、自我介绍、教学业绩、科研业绩、未来规划、结束语');
      lines.push('2. 口语化、自然流畅，适合现场宣读');
      lines.push('3. 突出重点成果，控制篇幅匹配时长');
      lines.push('4. 用 Markdown 输出');
      return lines.join('\n');
    },
    temperature: 0.4,
  },
};

export async function generate(params: GenerateParams): Promise<{ ok: boolean; content?: string; error?: string }> {
  if (CHAT_PROVIDERS.length === 0) {
    return { ok: false, error: '未配置任何 API Key' };
  }
  const prompt = PROMPTS[params.tool];
  if (!prompt) {
    return { ok: false, error: `未知工具: ${params.tool}` };
  }

  const userMessage = prompt.buildUser(params.input);
  const errors: string[] = [];

  // 依次尝试各 provider，失败则切换下一个
  for (const p of CHAT_PROVIDERS) {
    try {
      const res = await fetch(p.baseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${p.apiKey}`,
        },
        body: JSON.stringify({
          model: p.model,
          messages: [
            { role: 'system', content: prompt.system },
            { role: 'user', content: userMessage },
          ],
          temperature: prompt.temperature,
          max_tokens: 4000,
        }),
      });

      if (!res.ok) {
        const errText = await res.text();
        errors.push(`${p.name} 错误 ${res.status}: ${errText.slice(0, 120)}`);
        continue; // 切下一个 provider
      }

      const data = await res.json();
      const content = data.choices?.[0]?.message?.content;
      if (!content) {
        errors.push(`${p.name} 返回为空`);
        continue;
      }
      return { ok: true, content };
    } catch (e) {
      errors.push(`${p.name} 网络错误: ${(e as Error).message}`);
      continue;
    }
  }

  return { ok: false, error: `所有 provider 均失败：${errors.join('；')}` };
}

// 流式生成：边生成边回调。返回最终完整文本。多 provider 自动切换。
export async function generateStream(
  params: GenerateParams,
  onChunk: (text: string) => void,
): Promise<{ ok: boolean; content?: string; error?: string }> {
  if (CHAT_PROVIDERS.length === 0) {
    return { ok: false, error: '未配置任何 API Key' };
  }
  const prompt = PROMPTS[params.tool];
  if (!prompt) {
    return { ok: false, error: `未知工具: ${params.tool}` };
  }

  const userMessage = prompt.buildUser(params.input);
  const errors: string[] = [];

  for (const p of CHAT_PROVIDERS) {
    try {
      const res = await fetch(p.baseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${p.apiKey}`,
        },
        body: JSON.stringify({
          model: p.model,
          messages: [
            { role: 'system', content: prompt.system },
            { role: 'user', content: userMessage },
          ],
          temperature: prompt.temperature,
          max_tokens: 4000,
          stream: true,
        }),
      });

      if (!res.ok) {
        const errText = await res.text();
        errors.push(`${p.name} 错误 ${res.status}: ${errText.slice(0, 120)}`);
        continue;
      }

      // 解析 SSE 流
      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let full = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        // 按 \n\n 分割 SSE 事件
        const parts = buffer.split('\n\n');
        buffer = parts.pop() || '';
        for (const part of parts) {
          const dataLine = part.split('\n').find((l) => l.startsWith('data:'));
          if (!dataLine) continue;
          const payload = dataLine.slice(5).trim();
          if (payload === '[DONE]') continue;
          try {
            const json = JSON.parse(payload);
            const delta = json.choices?.[0]?.delta?.content;
            if (delta) {
              full += delta;
              onChunk(delta);
            }
          } catch {
            // 忽略解析失败的片段
          }
        }
      }

      if (full) {
        return { ok: true, content: full };
      }
      errors.push(`${p.name} 流式返回为空`);
    } catch (e) {
      errors.push(`${p.name} 网络错误: ${(e as Error).message}`);
      continue;
    }
  }

  return { ok: false, error: `所有 provider 均失败：${errors.join('；')}` };
}

// 生图：智谱 CogView-4（同一 key）。失败返回错误信息。
export async function generateImage(prompt: string, size = '1024x1024'): Promise<{ ok: boolean; url?: string; error?: string }> {
  const key = import.meta.env.ZHIPU_API_KEY;
  const base = import.meta.env.ZHIPU_BASE_URL || 'https://open.bigmodel.cn/api/paas/v4';
  if (!key) {
    return { ok: false, error: '未配置智谱 API Key（生图需要智谱 key）' };
  }
  try {
    const res = await fetch(`${base}/images/generations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: 'cogview-4',
        prompt,
        size,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      return { ok: false, error: `生图 API 错误 ${res.status}: ${errText.slice(0, 300)}` };
    }

    const data = await res.json();
    // CogView 返回 { data: [{ url: ... }] }
    const url = data.data?.[0]?.url;
    if (!url) {
      return { ok: false, error: '生图返回为空（可能免费额度已用完）' };
    }
    return { ok: true, url };
  } catch (e) {
    return { ok: false, error: `生图网络错误: ${(e as Error).message}` };
  }
}
