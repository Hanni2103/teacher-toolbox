import type { APIRoute } from 'astro';
import { generateImage } from '../../lib/ai';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const { prompt, purpose, size } = body;
    if (!prompt || typeof prompt !== 'string') {
      return new Response(JSON.stringify({ ok: false, error: '缺少 prompt 参数' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    // 按用途增强提示词，提高生成质量
    const STYLE_MAP: Record<string, string> = {
      '课件配图': '清晰的示意图，白色或浅色背景，简洁的矢量风格，颜色协调，适合用于教学课件',
      '示意图/图表': '清晰的专业示意图，线条分明，标注清楚，白底黑字，简洁的图解风格',
      '封面图': '精美的封面设计，构图大气，色彩和谐，有设计感，高清',
      '教学场景插画': '温馨的教学场景插画，柔和的光线，写实风格，细节丰富',
      '图标/logo': '简洁的图标设计，扁平化风格，几何形状，单一主色调，白色背景',
    };
    const styleHint = STYLE_MAP[purpose] || STYLE_MAP['课件配图'];
    const enhancedPrompt = `${prompt}，${styleHint}`;
    const sizeVal = (size || '1024x1024').split(' ')[0];
    const result = await generateImage(enhancedPrompt, sizeVal);
    return new Response(JSON.stringify(result), {
      status: result.ok ? 200 : 500,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: `请求解析失败: ${(e as Error).message}` }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
