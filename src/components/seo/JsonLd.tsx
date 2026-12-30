import React from 'react';

/**
 * Renders schema.org JSON-LD. The data is built by our own code from database fields, and every
 * "<" is escaped so a title like "</script><script>..." can never break out of the tag.
 */
export function JsonLd({ data }: { data: object | object[] }) {
  const json = JSON.stringify(data).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
