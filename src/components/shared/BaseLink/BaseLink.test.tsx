import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BaseLink } from './BaseLink';

vi.mock('next/link', () => ({
  default: ({
    href,
    children,
    ...props
  }: {
    href: string;
    children: React.ReactNode;
    [key: string]: unknown;
  }) => (
    <a href={href} data-nextlink='true' {...props}>
      {children}
    </a>
  )
}));

describe('BaseLink', () => {
  describe('自サイト内の相対パス', () => {
    it('Next.js Link（data-nextlink 属性付き）を描画する', () => {
      const { container } = render(<BaseLink href='/about'>About</BaseLink>);
      expect(container.querySelector('[data-nextlink="true"]')).toBeInTheDocument();
    });

    it('通常は target="_blank" を持たない', () => {
      const { container } = render(<BaseLink href='/about'>About</BaseLink>);
      expect(container.querySelector('a')).not.toHaveAttribute('target', '_blank');
    });

    it('enableNewTab=true のとき target="_blank" と rel を設定する', () => {
      const { container } = render(
        <BaseLink href='/about' enableNewTab>
          About
        </BaseLink>
      );
      const a = container.querySelector('a');
      expect(a).toHaveAttribute('target', '_blank');
      expect(a).toHaveAttribute('rel', 'noopener noreferrer');
    });
  });

  describe('外部リンク・絶対URL', () => {
    it('target="_blank" と rel を自動で設定する', () => {
      const { container } = render(
        <BaseLink href='https://example.com'>外部</BaseLink>
      );
      const a = container.querySelector('a');
      expect(a).toHaveAttribute('target', '_blank');
      expect(a).toHaveAttribute('rel', 'noopener noreferrer');
    });

    it('href が正しく設定される', () => {
      const { container } = render(
        <BaseLink href='https://example.com'>外部</BaseLink>
      );
      expect(container.querySelector('a')).toHaveAttribute(
        'href',
        'https://example.com'
      );
    });

    it('Next.js Link を使わない（data-nextlink なし）', () => {
      const { container } = render(
        <BaseLink href='https://example.com'>外部</BaseLink>
      );
      expect(
        container.querySelector('[data-nextlink="true"]')
      ).not.toBeInTheDocument();
    });
  });

  it('children を表示する', () => {
    render(<BaseLink href='/test'>リンクテキスト</BaseLink>);
    expect(screen.getByText('リンクテキスト')).toBeInTheDocument();
  });

  it('外部リンクは enableNewTab=false でも新しいタブで開く', () => {
    render(
      <BaseLink href='https://example.com' enableNewTab={false}>
        外部
      </BaseLink>
    );
    expect(screen.getByRole('link')).toHaveAttribute('target', '_blank');
  });

  it('外部リンクでは渡した rel が上書きされる(現仕様)', () => {
    render(
      <BaseLink href='https://example.com' rel='nofollow'>
        外部
      </BaseLink>
    );
    expect(screen.getByRole('link')).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('className は既存のスタイルと合成される', () => {
    render(
      <BaseLink href='/about' className='custom'>
        About
      </BaseLink>
    );
    const link = screen.getByRole('link');
    expect(link).toHaveClass('custom');
    expect(link.classList.length).toBeGreaterThan(1);
  });

  it('その他の props(aria-label など)が渡る', () => {
    render(
      <BaseLink href='/about' aria-label='概要'>
        About
      </BaseLink>
    );
    expect(screen.getByRole('link', { name: '概要' })).toBeInTheDocument();
  });

  it.each(['/about', 'about', '/blog/http-guide', '#section', '?q=1'])(
    '%s は next/link を使う',
    (href) => {
      const { container } = render(<BaseLink href={href}>link</BaseLink>);
      expect(container.querySelector('[data-nextlink="true"]')).toBeInTheDocument();
    }
  );

  it.each([
    'http://example.com',
    'https://example.com',
    '//hoge.com',
    'mailto:a@example.com',
    'tel:000-0000-0000',
    // ベースと同じスキームで // なしだと new URL が相対パスとして解釈する
    'http:foo',
    // new URL が例外を投げる不正なURL
    'http://'
  ])('%s は next/link を使わず新しいタブで開く', (href) => {
    const { container } = render(<BaseLink href={href}>link</BaseLink>);
    expect(
      container.querySelector('[data-nextlink="true"]')
    ).not.toBeInTheDocument();
    expect(container.querySelector('a')).toHaveAttribute('target', '_blank');
  });
});
