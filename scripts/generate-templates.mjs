// 模板文件生成脚本：构建前运行，产出 public/templates/ 下的可下载文件。
// 文档类 → .docx（docx 库）；表格类 → .csv（UTF-8 BOM，Excel/WPS 双击打开不乱码）。
import { Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType } from 'docx';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const outDir = join(__dirname, '..', 'public', 'templates');
mkdirSync(outDir, { recursive: true });

// 中文字体（docx 需显式 eastAsia 才正确渲染中文）
const CN = { ascii: 'Calibri', hAnsi: 'Calibri', eastAsia: '宋体' };

function para(text, opts = {}) {
  return new Paragraph({
    children: [new TextRun({ text, font: CN, ...opts })],
    spacing: { after: 120 },
  });
}
function heading(text, level = HeadingLevel.HEADING_1) {
  return new Paragraph({
    heading: level,
    children: [new TextRun({ text, font: CN, bold: true })],
    spacing: { before: 240, after: 160 },
  });
}
function labelValueTable(rows) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: rows.map(([label, value]) => new TableRow({
      children: [
        new TableCell({
          width: { size: 30, type: WidthType.PERCENTAGE },
          shading: { fill: 'F2F0EA' },
          children: [new Paragraph({ children: [new TextRun({ text: label, font: CN, bold: true })] })],
        }),
        new TableCell({
          children: [new Paragraph({ children: [new TextRun({ text: value, font: CN })] })],
        }),
      ],
    })),
  });
}

// ---------- 文档类模板 ----------

// 1. 会议纪要
async function meetingMinutes() {
  const doc = new Document({
    sections: [{
      children: [
        heading('会议纪要', HeadingLevel.TITLE),
        para('会议名称：＿＿＿＿＿＿＿＿＿＿＿＿＿＿'),
        para('时间：＿＿＿＿ 年 ＿＿ 月 ＿＿ 日 ＿＿ 时'),
        para('地点：＿＿＿＿＿＿＿＿＿＿＿＿'),
        para('主持人：＿＿＿＿＿＿　记录人：＿＿＿＿＿＿'),
        para('参会人员：＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿'),
        heading('一、议题', HeadingLevel.HEADING_2),
        para('1. ＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿'),
        para('2. ＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿'),
        heading('二、决议事项', HeadingLevel.HEADING_2),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({ children: ['议题', '决议', '责任人', '截止时间'].map((h) => new TableCell({
              shading: { fill: 'F2F0EA' },
              children: [new Paragraph({ children: [new TextRun({ text: h, font: CN, bold: true })] })],
            })) }),
            ...Array.from({ length: 4 }, () => new TableRow({
              children: Array.from({ length: 4 }, () => new TableCell({ children: [new Paragraph('')] })),
            })),
          ],
        }),
        heading('三、待办事项', HeadingLevel.HEADING_2),
        para('＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿'),
      ],
    }],
  });
  writeFileSync(join(outDir, 'meeting-minutes-template.docx'), await Packer.toBuffer(doc));
}

// 2. 公文写作（请示 / 报告 / 通知）
async function officialDoc() {
  const doc = new Document({
    sections: [{
      children: [
        heading('公文写作模板', HeadingLevel.TITLE),
        para('提示：红头文件版式以单位模板为准，此处为正文结构参考。'),
        heading('一、请示', HeadingLevel.HEADING_2),
        para('关于＿＿＿＿＿＿的请示'),
        para('＿＿＿＿＿＿（主送机关）：'),
        para('　　现将＿＿＿＿＿＿（事由）请示如下：＿＿＿＿＿＿（缘由与事项）。'),
        para('　　妥否，请批示。'),
        para('　　　　　　　　　　　　　　　　　（落款单位）'),
        para('　　　　　　　　　　　　　　　　　＿＿年＿＿月＿＿日'),
        heading('二、报告', HeadingLevel.HEADING_2),
        para('关于＿＿＿＿＿＿的报告'),
        para('＿＿＿＿＿＿（主送机关）：'),
        para('　　现将＿＿＿＿＿＿（工作情况）报告如下：＿＿＿＿＿＿。'),
        para('　　特此报告。'),
        para('　　　　　　　　　　　　　　　　　（落款单位）'),
        para('　　　　　　　　　　　　　　　　　＿＿年＿＿月＿＿日'),
        heading('三、通知', HeadingLevel.HEADING_2),
        para('关于＿＿＿＿＿＿的通知'),
        para('＿＿＿＿＿＿（主送对象）：'),
        para('　　现将＿＿＿＿＿＿（事项）通知如下：＿＿＿＿＿＿。'),
        para('　　特此通知。'),
        para('　　　　　　　　　　　　　　　　　（落款单位）'),
        para('　　　　　　　　　　　　　　　　　＿＿年＿＿月＿＿日'),
      ],
    }],
  });
  writeFileSync(join(outDir, 'official-doc-template.docx'), await Packer.toBuffer(doc));
}

// 3. 组会记录
async function groupMeeting() {
  const doc = new Document({
    sections: [{
      children: [
        heading('组会记录', HeadingLevel.TITLE),
        para('时间：＿＿＿＿＿＿＿＿　地点：＿＿＿＿＿＿＿＿'),
        para('主持：＿＿＿＿＿＿＿＿　出席：＿＿＿＿＿＿＿＿'),
        heading('一、学生汇报', HeadingLevel.HEADING_2),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({ children: ['姓名', '进展', '问题', '下周计划'].map((h) => new TableCell({
              shading: { fill: 'F2F0EA' },
              children: [new Paragraph({ children: [new TextRun({ text: h, font: CN, bold: true })] })],
            })) }),
            ...Array.from({ length: 5 }, () => new TableRow({
              children: Array.from({ length: 4 }, () => new TableCell({ children: [new Paragraph('')] })),
            })),
          ],
        }),
        heading('二、讨论要点', HeadingLevel.HEADING_2),
        para('＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿'),
        heading('三、下次组会', HeadingLevel.HEADING_2),
        para('时间：＿＿＿＿＿＿＿＿　议题：＿＿＿＿＿＿＿＿'),
      ],
    }],
  });
  writeFileSync(join(outDir, 'group-meeting-template.docx'), await Packer.toBuffer(doc));
}

// 4. 竞赛申报书
async function competition() {
  const doc = new Document({
    sections: [{
      children: [
        heading('竞赛项目申报书', HeadingLevel.TITLE),
        labelValueTable([
          ['项目名称', ''],
          ['参赛类别', ''],
          ['负责人', ''],
          ['团队成员', ''],
          ['指导教师', ''],
        ]),
        heading('一、项目背景与痛点', HeadingLevel.HEADING_2),
        para('＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿'),
        heading('二、创新点', HeadingLevel.HEADING_2),
        para('＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿'),
        heading('三、可行性分析', HeadingLevel.HEADING_2),
        para('＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿'),
        heading('四、团队分工', HeadingLevel.HEADING_2),
        para('＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿'),
        heading('五、进度计划', HeadingLevel.HEADING_2),
        para('＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿'),
      ],
    }],
  });
  writeFileSync(join(outDir, 'competition-application-template.docx'), await Packer.toBuffer(doc));
}

// 5. 通知（群发）
async function notice() {
  const doc = new Document({
    sections: [{
      children: [
        heading('通知模板', HeadingLevel.TITLE),
        para('关于＿＿＿＿＿＿的通知'),
        para('各位＿＿＿＿＿＿（同学 / 老师）：'),
        para('　　现将＿＿＿＿＿＿（事项）通知如下：'),
        para('　　1. ＿＿＿＿＿＿＿＿＿＿＿＿'),
        para('　　2. ＿＿＿＿＿＿＿＿＿＿＿＿'),
        para('　　请于＿＿月＿＿日前＿＿＿＿＿＿（完成事项 / 回复）。'),
        para('　　特此通知。'),
        para('　　　　　　　　　　　　　　　　　（落款）'),
        para('　　　　　　　　　　　　　　　　　＿＿年＿＿月＿＿日'),
        heading('附：回执（可复制到表单工具）', HeadingLevel.HEADING_2),
        para('姓名：＿＿＿＿　学号 / 工号：＿＿＿＿　是否参加：＿＿＿＿'),
      ],
    }],
  });
  writeFileSync(join(outDir, 'notice-template.docx'), await Packer.toBuffer(doc));
}

// ---------- 表格类模板（CSV + BOM） ----------

function csv(name, header, sampleRows) {
  const lines = [header.join(',')];
  for (const r of sampleRows) lines.push(r.map((c) => `"${c}"`).join(','));
  writeFileSync(join(outDir, name), '\uFEFF' + lines.join('\r\n'), 'utf8');
}

function reimbursementLedger() {
  csv('reimbursement-ledger.csv',
    ['日期', '用途', '金额', '发票号', '预算科目', '状态'],
    [
      ['2026-01-05', '示例：会议差旅', '1200.00', 'FP-001', '课题A·差旅费', '待提交'],
      ['', '', '', '', '', ''],
      ['', '', '', '', '', ''],
    ]);
}

function achievementLibrary() {
  csv('achievement-library.csv',
    ['成果类型', '名称', '时间', '角色', '级别', '备注'],
    [
      ['论文', '示例：某某研究', '2025-06', '第一作者', 'SCI', ''],
      ['项目', '', '', '主持', '省部级', ''],
      ['获奖', '', '', '', '', ''],
      ['授课', '', '', '', '', ''],
    ]);
}

function thesisBoard() {
  csv('thesis-progress-board.csv',
    ['学生姓名', '学号', '选题', '开题', '中期', '初稿', '答辩', '备注'],
    [
      ['示例：张三', '2024xxxx', '已定', '已过', '待完成', '未交', '未到', ''],
      ['', '', '', '', '', '', '', ''],
      ['', '', '', '', '', '', '', ''],
    ]);
}

await meetingMinutes();
await officialDoc();
await groupMeeting();
await competition();
await notice();
reimbursementLedger();
achievementLibrary();
thesisBoard();

console.log('模板文件已生成到 public/templates/');
