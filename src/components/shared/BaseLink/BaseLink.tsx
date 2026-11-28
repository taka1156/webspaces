import Link from 'next/link';
import clsx from 'clsx';
import { styles } from './BaseLink.css';

type BaseLinkProps = {
  /** リンク先のURL */
  href: string;
  /** true にすると内部リンクも新しいタブで開く(外部リンクは常に新しいタブ) */
  enableNewTab?: boolean;
} & Omit<React.ComponentPropsWithoutRef<'a'>, 'href'>;

/**
 * next/link を使う(= 自サイト内の相対パス)なら true
 *
 * - `/about` `about` `#sec` `?q=1` → true
 * - `https://` `http://` `//hoge.com` `mailto:` `tel:` → false
 * - 自サイトを絶対URLで書いた場合も false(内部リンクは相対パスで書く運用)
 */
const enableNextLink = (href: string) => {
  // スキーム付き(`http:foo` など)は相対パス扱いされうるので先に除外する
  if (/^[a-z][a-z\d+.-]*:/i.test(href)) {
    return false;
  }

  // .invalid は RFC 2606 で予約されたTLDなので、実在のドメインとは衝突しない
  const BASE = 'http://internal.invalid';
  try {
    return new URL(href, BASE).origin === BASE;
  } catch {
    return false;
  }
};

/**
 * リンクを表示するコンポーネント
 *
 * 自サイト内のリンクは next/link、それ以外は <a> を使い、新しいタブで開く。
 */
export function BaseLink({
  href,
  className,
  enableNewTab,
  ...props
}: BaseLinkProps) {
  const classes = clsx(styles.link, className);

  if (!enableNextLink(href)) {
    return (
      <a
        {...props}
        href={href}
        target='_blank'
        rel='noopener noreferrer'
        className={classes}
      />
    );
  }

  const newTabProps = enableNewTab
    ? { target: '_blank', rel: 'noopener noreferrer' }
    : {};

  return <Link {...props} {...newTabProps} href={href} className={classes} />;
}
