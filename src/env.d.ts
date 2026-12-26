declare module 'virtual:index' {
  type Component = import('./core').Component;
  export type Entry = Omit<Component, 'css' | 'js' | 'html'> & { script: boolean; bytes: number };
  const index: Entry[];
  export default index;
  export const faces: string;
}
