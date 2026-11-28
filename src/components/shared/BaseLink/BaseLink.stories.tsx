import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, within } from 'storybook/test';
import { BaseLink } from './BaseLink';

const meta = {
  component: BaseLink,
  tags: ['autodocs'],
  args: { href: '/internal-link', children: '内部リンク' }
} satisfies Meta<typeof BaseLink>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 内部リンク(同じタブで遷移) */
export const Internal: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('link')).not.toHaveAttribute(
      'target'
    );
  }
};

/** 内部リンクを新しいタブで開く */
export const InternalNewTab: Story = {
  args: { enableNewTab: true, children: '内部リンク(新しいタブ)' },
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link');
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  }
};

/** 外部リンク(常に新しいタブで開く) */
export const External: Story = {
  args: { href: 'https://example.com', children: '外部リンク' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('link')).toHaveAttribute(
      'target',
      '_blank'
    );
  }
};
