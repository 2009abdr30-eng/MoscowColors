"use client";

import { useEffect, useRef } from "react";

/**
 * Water-caustics shader in brand colours. Hero fallback when no video exists. Plain WebGL 1, no library.
 * - Lazy: starts only once the hero is near the viewport, in an idle slot after first paint.
 * - Non-blocking compile: with KHR_parallel_shader_compile the link status is polled once per frame instead of
 *   waited on, so the GPU's shader compile never stalls the main thread (it did with a library that checks it at once).
 * - Paused when off-screen or when the tab is hidden. DPR capped at 1.5.
 * - Reduced motion: renders one still frame.
 * - Software-rendered WebGL (no GPU: blocklisted drivers, VMs, headless browsers) would draw this full-screen
 *   shader on the CPU and stall the main thread, so those devices keep the CSS gradient.
 * - The CSS gradient behind it is the no-WebGL fallback (canvas fades in on first frame, and back out if the context is lost).
 */
const frag = /* glsl */ `
precision highp float;
uniform float uTime;
uniform vec2 uRes;
uniform vec3 uBg;
uniform vec3 uA;
uniform vec3 uB;
uniform vec3 uC;
uniform vec3 uLine;
uniform float uLineAmt;
varying vec2 vUv;

// Warped sine field. Thin bright ridges where the field crosses zero read as caustic light.
float field(vec2 p, float t) {
  vec2 q = p;
  for (int k = 0; k < 4; k++) {
    float fk = float(k);
    q += 0.42 * vec2(sin(q.y * 1.31 + t * 0.55 + fk * 1.7), cos(q.x * 1.17 - t * 0.47 + fk * 2.3));
  }
  return sin(q.x * 1.6) * cos(q.y * 1.45);
}
float ridges(vec2 p, float t) {
  float f = field(p, t);
  return pow(1.0 - min(abs(f) * 2.2, 1.0), 5.0);
}
void main() {
  vec2 uv = vUv;
  vec2 p = (gl_FragCoord.xy / uRes.y) * 2.6;
  float t = uTime * 0.12;
  // soft colour masses
  vec3 col = uBg;
  col = mix(col, uA, smoothstep(0.95, 0.0, distance(uv, vec2(0.86, 0.82))) * 0.85);
  col = mix(col, uB, smoothstep(0.85, 0.0, distance(uv, vec2(0.08, 0.06))) * 0.6);
  col = mix(col, uC, smoothstep(0.7, 0.0, distance(uv, vec2(0.62, 0.02))) * 0.28);
  // two layers of caustic light, different scales and speeds
  float c = ridges(p, t) * 0.7 + ridges(p * 1.85 + 3.1, t * 1.3) * 0.45;
  // keep the left (headline) side calmer for legibility
  float calm = smoothstep(0.08, 0.75, uv.x) * 0.75 + 0.25;
  col += uLine * c * uLineAmt * calm;
  // gentle vignette
  col *= 1.0 - 0.06 * pow(distance(uv, vec2(0.5)), 2.0);
  gl_FragColor = vec4(col, 1.0);
}
`;
// One triangle that covers the viewport: (-1,-1) (3,-1) (-1,3).
const vert = /* glsl */ `
attribute vec2 position;
varying vec2 vUv;
void main() { vUv = position * 0.5 + 0.5; gl_Position = vec4(position, 0.0, 1.0); }
`;

type RGB = [number, number, number];
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as RGB;
const palettes = {
  light: { bg: hex("#F7F3EE"), a: hex("#EBCFC6"), b: hex("#E2CFAE"), c: hex("#B9CEC5"), line: hex("#FFFFFF"), amt: 0.42 },
  dark: { bg: hex("#17110F"), a: hex("#4A2430"), b: hex("#3B2F1F"), c: hex("#1F3A33"), line: hex("#E6C9A0"), amt: 0.16 },
};
const UNIFORMS = ["uTime", "uRes", "uBg", "uA", "uB", "uC", "uLine", "uLineAmt"] as const;

/** Chrome and Safari mask gl.RENDERER ("WebKit WebGL"); Firefox exposes a sanitised name there and warns on the debug extension. */
const isSoftwareGL = (gl: WebGLRenderingContext) => {
  let name = String(gl.getParameter(gl.RENDERER));
  if (/^webkit webgl$/i.test(name)) {
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    if (info) name = String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
  }
  return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
};

export function Caustics({ className = "" }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let disposed = false;
    let cleanup = () => {};

    const start = () => {
      if (disposed) return;
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "low-power" });
      if (!gl) return; // no WebGL → CSS gradient stays
      if (isSoftwareGL(gl)) { gl.getExtension("WEBGL_lose_context")?.loseContext(); return; }
      canvas.setAttribute("aria-hidden", "true");
      canvas.className = "caustics-canvas";

      // Queue the compile and link; nothing below waits for them.
      const shader = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
      const program = gl.createProgram()!;
      gl.attachShader(program, shader(gl.VERTEX_SHADER, vert));
      gl.attachShader(program, shader(gl.FRAGMENT_SHADER, frag));
      gl.linkProgram(program);
      const parallel = gl.getExtension("KHR_parallel_shader_compile");

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const u = {} as Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>;
      let raf = 0, poll = 0, visible = true, running = false, linked = false;
      const t0 = performance.now() - 18000; // start mid-pattern

      const isDark = () => {
        const d = document.documentElement.dataset.theme;
        return d ? d === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
      };
      const applyTheme = () => {
        if (!linked) return;
        const p = isDark() ? palettes.dark : palettes.light;
        gl.uniform3fv(u.uBg, p.bg); gl.uniform3fv(u.uA, p.a); gl.uniform3fv(u.uB, p.b); gl.uniform3fv(u.uC, p.c);
        gl.uniform3fv(u.uLine, p.line); gl.uniform1f(u.uLineAmt, p.amt);
      };
      const resize = () => {
        const { width, height } = el.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        canvas.width = Math.max(1, Math.round(width * dpr));
        canvas.height = Math.max(1, Math.round(height * dpr));
        gl.viewport(0, 0, canvas.width, canvas.height);
        if (linked) gl.uniform2f(u.uRes, canvas.width, canvas.height);
      };
      const draw = (now: number) => {
        if (!linked) return;
        gl.uniform1f(u.uTime, (now - t0) / 1000);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        if (!el.dataset.ready) el.dataset.ready = "1";
      };
      const loop = (now: number) => { draw(now); raf = requestAnimationFrame(loop); };
      const play = () => {
        if (!linked) return;
        if (reduced) { draw(performance.now()); return; }
        if (!running && visible && !document.hidden) { running = true; raf = requestAnimationFrame(loop); }
      };
      const pause = () => { running = false; cancelAnimationFrame(raf); };

      // Poll until the GPU has linked the program (without the extension the first check simply waits, as before).
      const finish = () => {
        if (disposed) return;
        if (parallel && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) { poll = requestAnimationFrame(finish); return; }
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
          if (process.env.NODE_ENV !== "production") console.warn(gl.getProgramInfoLog(program));
          return;
        }
        linked = true;
        gl.useProgram(program);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const pos = gl.getAttribLocation(program, "position");
        gl.enableVertexAttribArray(pos);
        gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
        for (const name of UNIFORMS) u[name] = gl.getUniformLocation(program, name);
        applyTheme();
        resize();
        el.appendChild(canvas);
        play();
      };
      poll = requestAnimationFrame(finish);

      const ro = new ResizeObserver(() => { resize(); if (reduced || !running) draw(performance.now()); });
      ro.observe(el);
      const io = new IntersectionObserver(([entry]) => { visible = !!entry?.isIntersecting; if (visible) play(); else pause(); });
      io.observe(el);
      const onVis = () => (document.hidden ? pause() : play());
      document.addEventListener("visibilitychange", onVis);
      const mo = new MutationObserver(() => { applyTheme(); if (reduced || !running) draw(performance.now()); });
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      const onMq = () => { applyTheme(); if (reduced || !running) draw(performance.now()); };
      mq.addEventListener("change", onMq);
      // A lost context (GPU reset, too many contexts) fades back to the CSS gradient.
      const onLost = (e: Event) => { e.preventDefault(); pause(); linked = false; delete el.dataset.ready; };
      canvas.addEventListener("webglcontextlost", onLost);

      cleanup = () => {
        pause(); cancelAnimationFrame(poll); ro.disconnect(); io.disconnect(); mo.disconnect();
        document.removeEventListener("visibilitychange", onVis);
        mq.removeEventListener("change", onMq);
        canvas.removeEventListener("webglcontextlost", onLost);
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        canvas.remove();
      };
    };

    // Lazy-init when near the viewport, after first paint.
    const gate = new IntersectionObserver(([e]) => {
      if (e?.isIntersecting) {
        gate.disconnect();
        const idle = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: object) => number }).requestIdleCallback;
        if (idle) idle(start, { timeout: 900 }); else setTimeout(start, 200);
      }
    }, { rootMargin: "200px" });
    gate.observe(el);

    return () => { disposed = true; gate.disconnect(); cleanup(); };
  }, []);

  return <div ref={host} className={`caustics ${className}`} data-placeholder="hero-caustics" aria-hidden />;
}
