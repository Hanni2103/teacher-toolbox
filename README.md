# 大学老师 · AI 工作台

一个面向大学老师的 AI 工具站：输入条件，AI 直接生成能用的成品（试卷、教案、公文、评语、综述、申报书等），不引导去第三方。

## 功能

- **27 个 AI 工具**，分 5 组：教学 / 科研 / 职称评审 / 行政 / 通用
- **流式输出**：边生成边显示
- **多格式下载**：Word / TXT / MD / PDF
- **多模型自动切换**：智谱（免费）→ DeepSeek（兜底）
- **生图**：智谱 CogView-4

## 技术栈

- Astro 5（SSR 模式）+ Zeabur 部署
- 大模型 API：智谱 GLM-4-Flash（免费）+ DeepSeek

## 本地运行

```bash
pnpm install
# 复制 .env.example 为 .env，填入 API Key
pnpm dev        # 开发模式
pnpm build      # 生产构建
pnpm preview    # 预览生产构建
```

## 部署到 Zeabur

1. 推送到 GitHub 仓库
2. Zeabur 创建项目 → 导入该仓库（自动识别 Astro）
3. 在「环境变量」里配置 `ZHIPU_API_KEY` 和 `DEEPSEEK_API_KEY`
4. 绑定域名，完成

## 环境变量

| 变量 | 说明 |
|------|------|
| `ZHIPU_API_KEY` | 智谱 API Key（免费对话 + 生图） |
| `ZHIPU_BASE_URL` | 智谱 API 地址（默认已填） |
| `DEEPSEEK_API_KEY` | DeepSeek API Key（兜底） |
| `DEEPSEEK_BASE_URL` | DeepSeek API 地址（默认已填） |
