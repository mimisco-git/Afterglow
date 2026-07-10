import { useEffect, useRef, useState } from "react";

const FRAG = `
precision mediump float;
uniform float uTime;
uniform vec2 uRes;
uniform vec2 uMouse;
uniform vec3 uA; uniform vec3 uB; uniform vec3 uC;

float wave(vec2 p, vec2 dir, float speed, float freq){
  return sin(dot(p, dir) * freq + uTime * speed);
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes.xy;
  vec2 p = uv * 2.0 - 1.0;
  p.x *= uRes.x / uRes.y;
  vec2 m = (uMouse * 2.0 - 1.0) * 0.35;

  float t = uTime * 0.06;
  float n = 0.0;
  n += wave(p + m, vec2(0.8, 0.6), 0.35, 1.6);
  n += wave(p - m, vec2(-0.5, 0.9), 0.28, 2.3) * 0.7;
  n += wave(p, vec2(0.2, -1.0), 0.22, 1.1) * 0.5;
  n = n * 0.5 + 0.5;

  float d1 = length(p - vec2(-0.7 + sin(t) * 0.25, 0.55 + cos(t * 1.3) * 0.2));
  float d2 = length(p - vec2(0.75 + cos(t * 0.8) * 0.3, 0.1 + sin(t) * 0.25) - m);
  float d3 = length(p - vec2(0.0 + sin(t * 0.6) * 0.4, -0.75));

  vec3 col = vec3(0.027, 0.027, 0.051);
  col += uA * smoothstep(1.15, 0.0, d1) * (0.45 + n * 0.25);
  col += uB * smoothstep(1.05, 0.0, d2) * (0.4 + n * 0.3);
  col += uC * smoothstep(1.2, 0.0, d3) * (0.35 + n * 0.25);

  float vig = smoothstep(1.9, 0.4, length(p));
  col *= mix(0.55, 1.0, vig);
  col = mix(col, vec3(0.027, 0.027, 0.051), 0.25);

  gl_FragColor = vec4(col, 1.0);
}`;

const VERT = `attribute vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }`;

function hexToVec(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

/**
 * The living backdrop: a fluid gradient shader that breathes and leans
 * toward the cursor. Falls back to the CSS aurora when WebGL or motion
 * isn't available.
 */
export default function AuroraShader({ colors = ["#a24a1f", "#58248f", "#8f2450"] }) {
  const canvasRef = useRef(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canvas = canvasRef.current;
    const gl = !reduced && canvas ? canvas.getContext("webgl", { antialias: false, alpha: false }) : null;
    if (!gl) { setFallback(true); return; }

    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    };
    let prog;
    try {
      prog = gl.createProgram();
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("link failed");
    } catch { setFallback(true); return; }

    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(prog, "uTime");
    const uRes = gl.getUniformLocation(prog, "uRes");
    const uMouse = gl.getUniformLocation(prog, "uMouse");
    gl.uniform3fv(gl.getUniformLocation(prog, "uA"), hexToVec(colors[0]));
    gl.uniform3fv(gl.getUniformLocation(prog, "uB"), hexToVec(colors[1]));
    gl.uniform3fv(gl.getUniformLocation(prog, "uC"), hexToVec(colors[2]));

    let mouse = [0.5, 0.5], target = [0.5, 0.5];
    const onMove = (e) => { target = [e.clientX / innerWidth, 1 - e.clientY / innerHeight]; };
    window.addEventListener("pointermove", onMove, { passive: true });

    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      canvas.width = innerWidth * dpr * 0.6;   // render at 60% + upscale: silky and cheap
      canvas.height = innerHeight * dpr * 0.6;
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener("resize", resize);

    let raf, start = performance.now();
    const frame = (now) => {
      mouse[0] += (target[0] - mouse[0]) * 0.04;
      mouse[1] += (target[1] - mouse[1]) * 0.04;
      gl.uniform1f(uTime, (now - start) / 1000);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform2f(uMouse, mouse[0], mouse[1]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", resize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [colors.join(",")]);

  if (fallback) {
    return (
      <div id="bg" aria-hidden="true">
        <div className="blob b1" /><div className="blob b2" /><div className="blob b3" />
      </div>
    );
  }
  return (
    <div id="bg" aria-hidden="true">
      <canvas ref={canvasRef} className="shader" />
      <div className="bg-veil" />
    </div>
  );
}
