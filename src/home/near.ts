'use client';

import { type RefObject, useEffect, useState } from 'react';

export function useNear(root: RefObject<Element | null>, margin = '30% 0px') {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => {
      setNear(entry!.isIntersecting);
    }, { rootMargin: margin });
    watch.observe(root.current!);
    return () => watch.disconnect();
  }, [root, margin]);
  return near;
}
