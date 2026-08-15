import type { APIRoute } from 'astro';
import { generate, generateStream } from '../../lib/ai';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const { tool, input, stream } = body;
    if (!tool || !input || typeof input !== 'object') {
      return new Response(JSON.stringify({ ok: false, error: '缺少 tool 或 input 参数' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // 流式：返回 SSE，边生成边推送
    if (stream) {
      const encoder = new TextEncoder();
      let done = false;
      const streamBody = new ReadableStream({
        async start(controller) {
          const send = (data: unknown) => {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
          };
          const result = await generateStream({ tool, input }, (chunk) => {
            send({ type: 'chunk', content: chunk });
          });
          done = true;
          if (result.ok) {
            send({ type: 'done', content: result.content });
          } else {
            send({ type: 'error', error: result.error });
          }
          controller.close();
        },
      });
      return new Response(streamBody, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
        },
      });
    }

    // 非流式
    const result = await generate({ tool, input });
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
