import React from 'react';
import OpenInApp from '../../../views/OpenInApp/OpenInApp';

export const metadata = {
  title: 'Open in ZAHAYY',
  description: 'Open this story in the ZAHAYY app.',
};

export function generateStaticParams() {
  return [{ id: 'app' }];
}

export default function FeedDeepLinkPage() {
  return <OpenInApp />;
}
