import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { SplashAnimation } from './SplashAnimation';

// 見切れ確認用に、実際の利用が多い画面サイズを定義する
const VIEWPORTS = {
  sp: {
    name: 'SP (390x844)',
    styles: { width: '390px', height: '844px' },
    type: 'mobile'
  },
  tabletPortrait: {
    name: 'Tablet Portrait (768x1024)',
    styles: { width: '768px', height: '1024px' },
    type: 'tablet'
  },
  tabletLandscape: {
    name: 'Tablet Landscape (1024x768)',
    styles: { width: '1024px', height: '768px' },
    type: 'tablet'
  },
  pc: {
    name: 'PC (1440x900)',
    styles: { width: '1440px', height: '900px' },
    type: 'desktop'
  },
  pcWide: {
    name: 'PC Wide (1920x600)',
    styles: { width: '1920px', height: '600px' },
    type: 'desktop'
  }
} as const;

type ViewportKey = keyof typeof VIEWPORTS;

const meta: Meta<typeof SplashAnimation> = {
  component: SplashAnimation,
  // スプラッシュは body 直下に fixed で描画され、data-theme もグローバルに書き換えるため Docs では並べない
  tags: ['!autodocs'],
  parameters: {
    layout: 'fullscreen',
    viewport: { options: VIEWPORTS }
  },
  args: {
    children: <p>スプラッシュ終了後に表示されるコンテンツ</p>
  },
  decorators: [
    (Story, { parameters }) => {
      // 表示済みフラグを消して、ストーリーを開くたびにスプラッシュを再生する
      localStorage.removeItem('animation');
      localStorage.removeItem('animationStartedAt');
      // ロゴ画像とCSS変数は <html data-theme> で切り替わる
      document.documentElement.dataset.theme = parameters.theme ?? 'light';
      return <Story />;
    }
  ]
};

export default meta;

type Story = StoryObj<typeof SplashAnimation>;

const createStory = (viewport: ViewportKey, theme: 'light' | 'dark'): Story => ({
  globals: { viewport: { value: viewport, isRotated: false } },
  parameters: { theme }
});

export const SP: Story = createStory('sp', 'light');
export const TabletPortrait: Story = createStory('tabletPortrait', 'light');
export const TabletLandscape: Story = createStory('tabletLandscape', 'light');
export const PC: Story = createStory('pc', 'light');
export const PCWide: Story = createStory('pcWide', 'light');

export const SPDark: Story = createStory('sp', 'dark');
export const TabletPortraitDark: Story = createStory('tabletPortrait', 'dark');
export const PCDark: Story = createStory('pc', 'dark');
