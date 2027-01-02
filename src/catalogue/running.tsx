'use client';

import { useEffect, useRef, useState } from 'react';
import type { Recorded } from '@/stage/runtime.ts';
import { heat } from '@/machine/forge.ts';
import { useGround } from '@/ui/ground.ts';
import { arrangementOf } from './arrange.ts';
import { askToPlay, isTired, leaveStage, watchPace } from './pace.ts';
import { takeTurn } from './queue.ts';
import styles from './running.module.css';

export const PHONE = '(width < 760px)';
const AFTER = 900;
const ENOUGH = 0.5;
const WHOLE = 0.95;

const lengthOf = (take: Recorded[]) => (take.at(-1)?.at ?? 0) + AFTER;

export function Running({ id, name, bare }: { id: string; name: string; bare?: boolean }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const room = useRef<HTMLSpanElement>(null);
  const turn = useRef<ReturnType<typeof takeTurn> | null>(null);
  const ground = useGround();
  const shown = useRef(ground);
  const [called, setCalled] = useState(false);
  const [ready, setReady] = useState(false);
  const { boxed, scrolls, moment, solid } = arrangementOf(id);

  useEffect(() => {
    const place = room.current!.parentElement!;
    const box = place.getBoundingClientRect();
    const call = () => setCalled(true);
    const mine = takeTurn(solid ? () => void heat().then(call, call) : call, box.bottom > 0 && box.top < innerHeight);
    turn.current = mine;
    place.addEventListener('pointerenter', mine.hurry);
    return () => {
      place.removeEventListener('pointerenter', mine.hurry);
      mine.leave();
    };
  }, []);

  useEffect(() => {
    shown.current = ground;
    frame.current?.contentWindow?.stage?.ground(ground);
  }, [ground]);

  useEffect(() => {
    if (!called) return;
    watchPace();
    const element = frame.current!;
    const place = element.parentElement!;
    const quit = new AbortController();
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stage = () => element.contentWindow?.stage;
    let prepared = false;
    let share = 0;

    const scrub = () => {
      const box = element.getBoundingClientRect();
      const passed = (innerHeight * 0.84 - box.top - box.height / 2) / (innerHeight * 0.62);
      stage()?.scrub(Math.min(1, Math.max(0, passed)));
    };

    const show = () => {
      if (!prepared || scrolls) return;
      if (place.matches(':hover')) {
        leaveStage(element);
        stage()?.yield();
      } else if (!share) {
        leaveStage(element);
        stage()?.hold();
      } else if (share >= ENOUGH && !calm) askToPlay(element, () => void stage()?.play().finally(() => leaveStage(element)));
    };

    const pose = async () => {
      if (scrolls) {
        scrub();
        addEventListener('scroll', scrub, { passive: true, signal: quit.signal });
        return;
      }
      if (calm) return;
      const view = matchMedia(PHONE).matches ? 'phone' : 'wide';
      const answer = await fetch(`/stills/${id}.${view}.json`, { signal: quit.signal }).catch(() => null);
      if (!answer?.ok) return;
      const take = (await answer.json()) as Recorded[];
      await stage()?.pose(take, isTired() ? 0 : moment * lengthOf(take), () => share >= WHOLE || place.matches(':hover'));
    };

    const begin = async () => {
      const own = stage();
      if (!own || prepared) return;
      own.ground(shown.current);
      await pose().catch(() => undefined);
      if (quit.signal.aborted) return;
      prepared = true;
      setReady(true);
      turn.current?.leave();
      show();
    };

    const look = new IntersectionObserver(([entry]) => {
      share = entry!.intersectionRatio;
      show();
    }, { threshold: [0, ENOUGH, WHOLE] });
    look.observe(place);
    place.addEventListener('pointerenter', show, { signal: quit.signal });
    if (element.contentDocument?.documentElement?.dataset.ready !== undefined) void begin();
    else element.addEventListener('load', () => void begin(), { signal: quit.signal });
    return () => {
      quit.abort();
      leaveStage(element);
      look.disconnect();
    };
  }, [called, id, moment, scrolls]);

  return (
    <>
      <span ref={room} hidden />
      {called ? (
        <iframe
          ref={frame}
          className={styles.frame}
          data-running
          data-ready={ready || undefined}
          data-scrolls={scrolls || undefined}
          src={`/stage/${id}/react.html${boxed && !bare ? '' : '?bare'}`}
          title={`${name}, running`}
          tabIndex={-1}
        />
      ) : null}
    </>
  );
}
