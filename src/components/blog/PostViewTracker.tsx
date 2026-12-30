'use client';

import { useEffect } from 'react';
import { api } from '../../lib/api';

/** Counts one read per browser tab (the database also de-duplicates). Renders nothing. */
export function PostViewTracker({ postId }: { postId: string }) {
  useEffect(() => {
    api.recordView(postId);
  }, [postId]);
  return null;
}
