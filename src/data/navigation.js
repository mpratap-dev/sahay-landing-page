import { PRIVACY_URL, TERMS_URL } from './store';

export const NAV_LINKS = [
  { label: 'Why ZAHAYY', href: '#why-zahayy' },
  { label: 'Features', href: '#features' },
  { label: 'Sources', href: '#sources' },
  { label: "What's Next", href: '#whats-next' },
  { label: 'FAQ', href: '#faq' },
];

export const FOOTER_LINKS = [
  { label: 'Why ZAHAYY', href: '#why-zahayy' },
  { label: 'Features', href: '#features' },
  { label: 'Sources', href: '#sources' },
  { label: "What's Next", href: '#whats-next' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Privacy Policy', href: PRIVACY_URL },
  { label: 'Terms & Conditions', href: TERMS_URL },
  { label: 'Delete Account', href: '/delete-account' },
  { label: 'Contact', href: '/contact' },
];

/** Hash anchors live on the marketing home; prefix so they work from secondary routes. */
export function toHomeHash(href) {
  if (href.startsWith('#')) {
    return `/${href}`;
  }
  return href;
}
