import { useEffect, useRef, type CSSProperties } from 'react';

interface Props { sheets?: number; relief?: number; scale?: number; top?: string; deep?: string; className?: string; style?: CSSProperties }

const VERTEX = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const fragment = (sheets: number) => `#extension GL_OES_standard_derivatives:enable
precision highp float;uniform vec2 size,eye;uniform float t,zoom,relief;uniform vec3 top,deep;
vec2 g(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453)*2.-1.;}
float n(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(dot(g(i),f),dot(g(i+vec2(1,0)),f-vec2(1,0)),u.x),mix(dot(g(i+vec2(0,1)),f-vec2(0,1)),dot(g(i+vec2(1,1)),f-vec2(1,1)),u.x),u.y);}
float land(vec2 p){return n(p+vec2(t,t*.6))+.32*n(p*2.3-t);}
void main(){vec2 p=gl_FragCoord.xy/size.y*zoom;vec3 c=deep;const float N=${sheets.toFixed(1)};
  for(float i=N-1.;i>=0.;i--){
    float cut=mix(-.2,.36,(i+.5)/N);vec2 q=p+eye*relief*i*.055;
    float h=land(q),shade=land(q+(eye*.5+vec2(-.35,.6))*relief*.16);
    c*=mix(1.,.62,smoothstep(cut+.1,cut-.02,shade)*min(1.,relief*3.));
    float w=fwidth(h)+1e-4;vec3 sheet=mix(top,deep,pow(i/N,1.25)*.82);
    c=mix(c,sheet,smoothstep(cut+w,cut-w,h));}
  gl_FragColor=vec4(c,1.);}`;

/** Cuts a landscape into stacked sheets of card, lit by the pointer. Give the parent a height. */
export default function PaperRelief({ sheets = 7, relief = 55, scale = 2.5, top = 'var(--surface, #fff)', deep = 'var(--accent, #00b140)', className, style }: Props) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    // A new canvas each time: one that has lost its context cannot get it back.
    const canvas = document.createElement('canvas');
    Object.assign(canvas.style, { position: 'absolute', inset: '0', width: '100%', height: '100%' });
    canvas.setAttribute('aria-hidden', 'true');
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
    if (!gl) return;
    gl.getExtension('OES_standard_derivatives');
    const program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment(sheets)]] as const) { const s = gl.createShader(type)!; gl.shaderSource(s, source); gl.compileShader(s); gl.attachShader(program, s); }
    gl.bindAttribLocation(program, 0, 'p');
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const rgb = (name: string) => { const p = document.createElement('canvas').getContext('2d')!; p.fillStyle = getComputedStyle(el).getPropertyValue(name); p.fillRect(0, 0, 1, 1); return [...p.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => v / 255); };
    const u = (name: string) => gl.getUniformLocation(program, name), eye = [0, 0], aim = [0, 0], time = u('t'), look = u('eye');
    gl.uniform3fv(u('top'), rgb('--relief-top')); gl.uniform3fv(u('deep'), rgb('--relief-deep'));
    gl.uniform1f(u('zoom'), scale); gl.uniform1f(u('relief'), relief / 100);
    let frame = 0;
    const draw = (now: number) => { eye.forEach((v, i) => { eye[i] = v + (aim[i]! - v) * 0.07; }); gl.uniform2fv(look, eye); gl.uniform1f(time, 3 + now / 26000); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    const fit = () => { const d = Math.min(1.5, devicePixelRatio); canvas.width = el.clientWidth * d; canvas.height = el.clientHeight * d; gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(u('size'), canvas.width, canvas.height); draw(0); };
    const loop = (now: number) => { draw(now); frame = requestAnimationFrame(loop); };
    el.append(canvas);
    const size = new ResizeObserver(fit);
    size.observe(el); fit();
    const move = (e: PointerEvent) => { aim[0] = (e.clientX / innerWidth) * 2 - 1; aim[1] = 1 - (e.clientY / innerHeight) * 2; };
    let seen: IntersectionObserver | undefined;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      addEventListener('pointermove', move);
      seen = new IntersectionObserver(([e]) => { cancelAnimationFrame(frame); if (e?.isIntersecting) frame = requestAnimationFrame(loop); });
      seen.observe(el);
    }
    return () => { cancelAnimationFrame(frame); size.disconnect(); seen?.disconnect(); removeEventListener('pointermove', move); gl.getExtension('WEBGL_lose_context')?.loseContext(); canvas.remove(); };
  }, [sheets, relief, scale, top, deep]);
  const mix = (n: number) => `color-mix(in oklab,var(--relief-deep) ${n}%,var(--relief-top))`;
  return <div ref={root} className={className} style={{ '--relief-top': top, '--relief-deep': deep, position: 'relative', height: '100%', minHeight: 240, overflow: 'hidden', background: `radial-gradient(ellipse at 62% 44%,var(--relief-deep) 24%,${mix(66)} 24.2% 40%,${mix(33)} 40.2% 58%,var(--relief-top) 58.2%)`, ...style } as CSSProperties} />;
}
