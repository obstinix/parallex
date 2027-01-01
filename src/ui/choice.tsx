'use client';

import { useId } from 'react';
import styles from './choice.module.css';

type Props<Value extends string | number> = {
  legend: string;
  options: readonly { id: Value; name: string }[];
  value: Value;
  onChange: (value: Value) => void;
  hideLegend?: boolean;
};

export function Choice<Value extends string | number>({ legend, options, value, onChange, hideLegend = false }: Props<Value>) {
  const name = useId();
  return (
    <fieldset className={styles.choice}>
      <legend className={hideLegend ? 'visually-hidden' : styles.legend}>{legend}</legend>
      <div className={styles.options}>
        {options.map((option) => (
          <label key={option.id} className={styles.option}>
            <input type="radio" name={name} checked={option.id === value} onChange={() => onChange(option.id)} />
            <span>{option.name}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
