// This file has been automatically migrated to valid ESM format by Storybook.
import { fileURLToPath } from 'url';
import type { StorybookConfig } from '@storybook/nextjs-vite';
import { vanillaExtractPlugin } from '@vanilla-extract/vite-plugin';
import path, { dirname } from 'path';
import { loadEnv } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-links', '@storybook/addon-docs'],
  framework: {
    name: '@storybook/nextjs-vite',
    options: {
      nextConfigPath: path.resolve(__dirname, '../next.config.mjs'),
      builder: {
        viteConfigPath: path.resolve(__dirname, 'vite.config.story.ts')
      }
    }
  },
  // --host 0.0.0.0 で起動するため、Storybookサーバー全体のホスト検証を有効に保つ（Codespaces の転送URLのみ許可）
  // NOTE: プレビューのモジュール配信は Vite が別途検証するため、viteFinal の server.allowedHosts にも同じ値が必要
  core: {
    allowedHosts: ['.app.github.dev']
  },
  staticDirs: ['../public'],
  // NOTE: Codespacesの場合、CORSで動かない
  previewHead: (head) => {
    // Web Componentsのogp-cardを利用するために、ogp-card.es.jsを読み込む
    const env = loadEnv(
      process.env.NODE_ENV || 'development',
      process.cwd(),
      'NEXT_PUBLIC_'
    );

    return `
    ${head}
    <script src="${env.NEXT_PUBLIC_OGP_BACKEND_URL}/lib/ogp-card.es.js" type='module'></script>
  `;
  },
  viteFinal: async (config) => {
    config.base = './';
    config.plugins = [
      ...(config.plugins || []),
      vanillaExtractPlugin(),
      // NOTE: GitHub Pagesはサブパス(/webspaces/)配信のため、ルート絶対パスの画像を相対パスに変換する
      {
        name: 'storybook-relative-public-path',
        enforce: 'pre',
        transform(code, id) {
          if (!id.includes('/src/') || !/\.(ts|tsx)$/.test(id)) {
            return;
          }
          if (!/(['"`])\/img\//.test(code)) {
            return;
          }
          return {
            code: code.replace(/(['"`])\/img\//g, '$1./img/'),
            map: null
          };
        }
      }
    ];

    config.resolve!.alias = {
      ...config.resolve?.alias,
      '@': path.resolve(__dirname, '../src')
    };

    config.server = {
      ...config.server,
      allowedHosts: ['localhost', '.app.github.dev'],
      ws: {
        ...config.server?.ws,
        clientPort: 443
      }
    };

    return config;
  }
};

export default config;
