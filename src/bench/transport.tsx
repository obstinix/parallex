'use client';

import { Choice } from '@/ui/choice.tsx';
import { Icon, type IconName } from '@/ui/icons.tsx';
import styles from './transport.module.css';

export const rates = [
  { id: 1, name: '1' },
  { id: 0.5, name: '0.5' },
  { id: 0.25, name: '0.25' },
  { id: 0.1, name: '0.1' },
] as const;

export type Width = 'full' | 'tablet' | 'phone';

const widths = [
  { id: 'full', name: 'Full' },
  { id: 'tablet', name: 'Tablet' },
  { id: 'phone', name: 'Phone' },
] as const;

type Props = {
  ready: boolean;
  paused: boolean;
  rate: number;
  tracing: boolean;
  canReplay: boolean;
  width: Width | null;
  onPause: () => void;
  onStep: () => void;
  onReplay: () => void;
  onTrace: () => void;
  onRate: (rate: number) => void;
  onWidth: (width: Width) => void;
};

export function Transport(props: Props) {
  const { ready, paused, rate, tracing, canReplay, width } = props;
  return (
    <div className={styles.transport} role="group" aria-label="Playback">
      <div className={styles.buttons}>
        <Press icon={paused ? 'play' : 'pause'} label={paused ? 'Play' : 'Pause'} disabled={!ready} onPress={props.onPause} />
        <Press icon="step" label="Step one frame" disabled={!ready} onPress={props.onStep} />
        <Press icon="replay" label="Replay the last interaction" disabled={!canReplay} onPress={props.onReplay} />
        <Press icon="trace" label="Trace the moving part" pressed={tracing} disabled={!ready} onPress={props.onTrace} />
      </div>
      <div className={styles.rate}>
        <span aria-hidden="true">Speed</span>
        <Choice legend="Speed" hideLegend options={rates} value={rate} onChange={props.onRate} />
      </div>
      <div className={styles.width}>
        <Choice legend="Stage width" hideLegend options={widths} value={width ?? ('' as Width)} onChange={props.onWidth} />
      </div>
    </div>
  );
}

type PressProps = { icon: IconName; label: string; pressed?: boolean; disabled?: boolean; onPress: () => void };

function Press({ icon, label, pressed, disabled, onPress }: PressProps) {
  return (
    <button type="button" className={styles.press} aria-label={label} title={label} aria-pressed={pressed} disabled={disabled} onClick={onPress}>
      <Icon name={icon} filled={icon === 'play'} />
    </button>
  );
}
