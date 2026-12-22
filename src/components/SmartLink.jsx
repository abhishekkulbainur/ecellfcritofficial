import { isExternal } from '../utils';

// A link that opens external addresses in a new tab and falls back to another
// on-page section when `href` is empty (so buttons are never dead).
export default function SmartLink({ href, fallback = '#contact', children, ...rest }) {
  const target = href || fallback;
  const external = isExternal(target);
  return (
    <a href={target} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...rest}>
      {children}
    </a>
  );
}
