'use client';

import type { ReactNode } from 'react';
import { Dial } from '../../.generated/standing/dial.tsx';
import { PolaritySwitch } from '../../.generated/standing/polarity-switch.tsx';
import { SnapCarousel } from '../../.generated/standing/snap-carousel.tsx';
import { SortableList } from '../../.generated/standing/sortable-list.tsx';
import { Volume } from '../../.generated/standing/volume.tsx';
import type { Pole } from '@/field/field.ts';
import type { Drawing } from '@/field/shapes.ts';
import styles from './pieces.module.css';
import { ToolCard, tools } from './tools.tsx';

export type Given = Record<string, number>;

export type Piece = {
  id: string;
  name: string;
  line: string;
  radius: number;
  drawing: Drawing;
  poles: (root: Element) => Pole[];
  taken: (root: Element) => Given;
  show: (given: Given) => ReactNode;
};

const all = (root: Element, selector: string) => [...root.querySelectorAll(selector)];

const sized = (root: Element, selector: string) => root.querySelector<HTMLElement>(selector)!;

const temperName = (degrees: number) => {
  if (degrees < 225) return 'Still bright';
  if (degrees < 245) return 'Straw';
  if (degrees < 265) return 'Bronze';
  if (degrees < 285) return 'Plum';
  if (degrees < 305) return 'Peacock';
  return 'Pale blue';
};

export const pieces: Piece[] = [
  {
    id: 'polarity-switch',
    name: 'Switch',
    line: 'Flip the switch. Every sliver on the sheet answers to it.',
    radius: 999,
    drawing: { line: '.polarity-track', solid: '.polarity-knob' },
    poles(root) {
      const track = root.querySelector('.polarity-track')!;
      const knob = root.querySelector('.polarity-knob')!;
      const box = track.getBoundingClientRect();
      const ball = knob.getBoundingClientRect();
      const at = (ball.left + ball.width / 2 - box.left) / box.width;
      return [
        { element: track, x: at, strength: 190 },
        { element: track, x: 1 - at, strength: -190 },
      ];
    },
    taken: (root) => ({ size: sized(root, '.polarity-track').offsetHeight, reach: 0 }),
    show: (given) => <PolaritySwitch label="Reverse the field" size="clamp(118px, min(13.6vw, 23svh), 212px)" reach={0} {...given} />,
  },
  {
    id: 'dial',
    name: 'Dial',
    line: 'Turn the dial. The lines of force swing round with it.',
    radius: 999,
    drawing: { solid: '.dial' },
    poles(root) {
      const dial = root.querySelector('.dial')!;
      const notch = root.querySelector('.dial-notch')!.getBoundingClientRect();
      const box = dial.getBoundingClientRect();
      const x = (notch.left + notch.width / 2 - box.left) / box.width;
      const y = (notch.top + notch.height / 2 - box.top) / box.height;
      return [
        { element: dial, x, y, strength: 230 },
        { element: dial, x: 1 - x, y: 1 - y, strength: -230 },
      ];
    },
    taken: (root) => ({ max: 330, size: sized(root, '.dial').offsetWidth }),
    show: (given) => (
      <Dial label="Tempering oven" min={200} max={330} defaultValue={236} format={(value: number) => `${value} °C`} size="clamp(216px, min(24vw, 40svh), 380px)" {...given}>
        {(value: number) => (
          <span className={styles.reading}>
            <strong>{value}°</strong>
            <span>{temperName(value)}</span>
          </span>
        )}
      </Dial>
    ),
  },
  {
    id: 'snap-carousel',
    name: 'Carousel',
    line: 'Throw the cards. Each one carries a pole.',
    radius: 20,
    drawing: { line: '.snap, .snap-item[data-current]', art: '.snap-item[data-current] svg' },
    poles(root) {
      const frame = root.querySelector('.snap')!;
      const box = frame.getBoundingClientRect();
      return all(root, '.snap-item').flatMap((card, index) => {
        const own = card.getBoundingClientRect();
        const at = (own.left + own.width / 2 - box.left) / box.width;
        const inside = Math.max(0, 1 - Math.max(0, Math.abs(at - 0.5) - 0.36) * 4);
        return inside ? [{ element: frame, x: at, strength: (index % 2 ? -170 : 170) * inside }] : [];
      });
    },
    taken: (root) => ({
      width: sized(root, '.snap').offsetWidth,
      height: sized(root, '.snap').offsetHeight,
      item: sized(root, '.snap-item').offsetWidth,
    }),
    show: (given) => (
      <SnapCarousel
        label="Tools by temper"
        defaultIndex={2}
        width="clamp(318px, 41vw, 640px)"
        height="clamp(212px, min(23vw, 40svh), 380px)"
        item="clamp(170px, 18.5vw, 288px)"
        {...given}
      >
        {tools.map((tool) => (
          <ToolCard key={tool.name} {...tool} />
        ))}
      </SnapCarousel>
    ),
  },
  {
    id: 'sortable-list',
    name: 'List',
    line: 'Put the steps in order. Every row is a bar magnet.',
    radius: 12,
    drawing: { line: '.sortable-row' },
    poles: (root) =>
      all(root, '.sortable-row').flatMap((element, index) => {
        const held = element.hasAttribute('data-held') ? 1.9 : 1;
        const sign = index % 2 ? -1 : 1;
        return [
          { element, x: 0.03, strength: 92 * sign * held },
          { element, x: 0.97, strength: -92 * sign * held },
        ];
      }),
    taken: (root) => ({ width: sized(root, '.sortable-box').offsetWidth }),
    show: (given) => (
      <SortableList
        label="Hardening a chisel, in order"
        items={['Quench in oil', 'Forge the edge', 'Temper to straw', 'Heat to cherry red', 'Polish it bright']}
        width="clamp(300px, 29vw, 440px)"
        {...given}
      />
    ),
  },
  {
    id: 'volume',
    name: 'Volume',
    line: 'Push it up. The louder it gets, the harder the sheet pulls.',
    radius: 36,
    drawing: { line: '.volume', solid: '.volume-level' },
    poles(root) {
      const pill = root.querySelector('.volume')!;
      const level = Number(pill.getAttribute('aria-valuenow')) / 100;
      const strength = 60 + 320 * level;
      return [
        { element: pill, y: 1 - Math.max(0.06, level), strength },
        { element: pill, y: 0.98, strength: -strength },
      ];
    },
    taken: (root) => ({ width: sized(root, '.volume').offsetWidth, height: sized(root, '.volume').offsetHeight }),
    show: (given) => (
      <Volume
        key={given.defaultValue}
        label="Volume"
        defaultValue={62}
        width="clamp(112px, 11vw, 168px)"
        height="clamp(240px, min(29vw, 42svh), 430px)"
        {...given}
      />
    ),
  },
];
