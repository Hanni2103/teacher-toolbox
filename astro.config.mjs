import { defineConfig } from 'astro/config';
import zeabur from '@zeabur/astro-adapter/serverless';

// 部署到 Zeabur（SSR 模式，AI 工具需要服务端）
export default defineConfig({
  site: 'https://YOUR-DOMAIN.zeabur.app',
  output: 'server',
  adapter: zeabur(),
});
