import type { AnchorHTMLAttributes } from 'react';
import styles from './LinkButton.module.css';

interface Props extends AnchorHTMLAttributes<HTMLAnchorElement> {
  readonly variant?: 'primary' | 'ghost';
}

/** Enlace con forma de botón. Los enlaces externos abren en pestaña nueva y sin `opener`. */
export const LinkButton = ({ variant = 'ghost', className, href, children, ...rest }: Props) => {
  const external = href?.startsWith('http') ?? false;
  return (
    <a
      {...rest}
      href={href}
      className={[styles.btn, variant === 'primary' ? styles.primary : '', className ?? ''].join(' ')}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {children}
    </a>
  );
};
