import { Typewriter } from './react.tsx';

const letter = 'Dear Mr Pike,\nthe watch loses four minutes a day.\nSo do I. Please repair the watch.\nE. Vane';

export const Demo = (props: object) => <Typewriter {...props} text={letter} />;
