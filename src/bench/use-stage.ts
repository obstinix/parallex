'use client';

import { type RefObject, useCallback, useEffect, useRef, useState } from 'react';
import type { Mark, Stage } from '@/stage/runtime.ts';
import { useGround } from '@/ui/ground.ts';
import { reportCost } from './cost.ts';

export function useStage(frame: RefObject<HTMLIFrameElement | null>, address: string, starting: () => Record<number, string>) {
  const stage = useRef<Stage>(null);
  const first = useRef(starting);
  const [ready, setReady] = useState(false);
  const [canReplay, setCanReplay] = useState(false);
  const [overPart, setOverPart] = useState<string | null>(null);
  const [marks, setMarks] = useState<Mark[]>([]);
  const ground = useGround();

  useEffect(() => {
    first.current = starting;
  });

  const attach = useCallback(() => {
    const inner = frame.current?.contentWindow;
    if (!inner?.stage) return;
    const made = inner.stage;
    stage.current = made;
    const check = () => {
      setReady(inner.document.documentElement.dataset.ready !== undefined);
      setCanReplay(made.canReplay);
    };
    made.ears.state = check;
    made.ears.part = setOverPart;
    made.ears.marks = (next) => setMarks([...next]);
    check();
  }, [frame]);

  useEffect(() => {
    setReady(false);
    setMarks([]);
    const element = frame.current;
    if (!element) return;
    element.addEventListener('load', attach);
    if (element.contentDocument?.readyState === 'complete') attach();
    return () => {
      element.removeEventListener('load', attach);
      stage.current = null;
    };
  }, [frame, address, attach]);

  useEffect(() => {
    if (!ready) return;
    const changed = first.current();
    if (Object.keys(changed).length) stage.current?.change(changed);
  }, [ready]);

  useEffect(() => {
    if (ready) stage.current?.ground(ground);
  }, [ready, ground]);

  useEffect(() => {
    const timer = setInterval(() => reportCost(stage.current?.cost ?? null), 600);
    return () => {
      clearInterval(timer);
      reportCost(null);
    };
  }, []);

  return { stage, ready, canReplay, overPart, marks };
}
