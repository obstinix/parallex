'use client';

import { useEffect, useRef } from 'react';
import { useGround } from '@/ui/ground.ts';
import styles from './preview.module.css';

export function Preview({ id, name }: { id: string; name: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const ground = useGround();

  useEffect(() => {
    const element = frame.current!;
    const dress = () => element.contentWindow?.stage?.ground(ground);
    dress();
    element.addEventListener('load', dress);
    return () => element.removeEventListener('load', dress);
  }, [ground, id]);

  return <iframe ref={frame} key={id} className={styles.preview} src={`/stage/${id}/react.html`} title={`${name}, running`} />;
}
