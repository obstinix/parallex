export type Group =
  | 'Field'
  | 'Cloth'
  | 'Text'
  | 'Cursor'
  | 'Gallery'
  | 'Carousel and ticker'
  | 'Scroll'
  | 'Page transitions'
  | 'Layout and lists'
  | 'Buttons and switches'
  | 'Overlays'
  | 'Forms and numbers'
  | 'Loading and 3D';

export type Input = 'pointer' | 'scroll' | 'drag' | 'keyboard' | 'time';

export type Part = {
  name: string;
  selector: string;
  react: string[];
  html: string[];
};

export type Option = {
  prop: string;
  name: string;
  react: string;
  html: string;
  min: number;
  max: number;
  step: number;
  unit?: string;
};

export type Prop = { name: string; type: string; standard?: string; does: string };

export type Meta = {
  id: string;
  name: string;
  exported: string;
  group: Group;
  sentence: string;
  how: string;
  behaviours: string[];
  inputs: Input[];
  dependencies: string[];
  props: Prop[];
  demo: Record<string, string | number | boolean>;
  usage?: string;
  parts: Part[];
  options: Option[];
  spring?: { stiffness: string; damping: string };
  traced: string;
  keys: { press: string; does: string }[];
  calm: string;
  cleanUp: string;
  mustNotBreak: string[];
  related: string[];
};
