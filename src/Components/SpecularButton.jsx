import React, { useEffect, useRef } from 'react';
import { Color, Mesh, Program, Renderer, Triangle } from 'ogl';
import '../Styles/SpecularButton.css';

const PAD = 20;

const vertexShader = `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const fragmentShader = `#version 300 es
precision highp float;

uniform vec2 uCenter;
uniform vec2 uHalfSize;
uniform float uRadius;
uniform float uAngle;
uniform float uPx;
uniform vec3 uLineColor;
uniform float uIntensity;
uniform float uShineSize;
uniform float uShineFade;
uniform float uThickness;

out vec4 fragColor;

float sdRoundedRect(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

float gaussianLine(float d, float sigma) {
  float x = d / (sigma + 1e-6);
  float k = mix(1.0, 1.6, smoothstep(0.0, 1.5, x));
  return exp(-k * x * x);
}

void main() {
  vec2 p = gl_FragCoord.xy - uCenter;
  float d = sdRoundedRect(p, uHalfSize, uRadius);
  vec2 lightDirection = vec2(cos(uAngle), sin(uAngle));
  vec2 ellipticalNormal = normalize(p / (uHalfSize * uHalfSize) + 1e-6);
  float phi = acos(clamp(abs(dot(ellipticalNormal, lightDirection)), 0.0, 1.0));
  float rim = 1.0 - smoothstep(uShineSize - uShineFade, uShineSize + uShineFade + 1e-4, phi);
  float line = gaussianLine(d, uThickness);
  float edgeClamp = 1.0 - smoothstep(0.5 * uPx, 3.0 * uPx, abs(d));
  float highlight = line * rim * edgeClamp * uIntensity;
  vec3 color = uLineColor * highlight;
  float alpha = clamp(highlight, 0.0, 1.0);

  fragColor = vec4(color, alpha);
}
`;

function SpecularButton({
  children,
  size = 'lg',
  radius = 18,
  tint = '#ffffff',
  tintOpacity = 0,
  blur = 0,
  textColor = '#071018',
  lineColor = '#ffffff',
  baseColor = '#525252',
  intensity = 1,
  shineSize = 10,
  shineFade = 40,
  thickness = 1,
  speed = 0.35,
  followMouse = true,
  proximity = 250,
  autoAnimate = false,
  disabled = false,
  onClick,
  className = '',
  type = 'button',
}) {
  const buttonRef = useRef(null);
  const effectsRef = useRef(null);
  const propsRef = useRef({
    radius,
    lineColor,
    intensity,
    shineSize,
    shineFade,
    thickness,
    speed,
    followMouse,
    proximity,
    autoAnimate,
  });

  useEffect(() => {
    propsRef.current = {
      radius,
      lineColor,
      intensity,
      shineSize,
      shineFade,
      thickness,
      speed,
      followMouse,
      proximity,
      autoAnimate,
    };
  }, [radius, lineColor, intensity, shineSize, shineFade, thickness, speed, followMouse, proximity, autoAnimate]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    // The shine only reacts to a nearby cursor, so touch devices never need a WebGL context.
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;

    const button = buttonRef.current;
    const effects = effectsRef.current;
    if (!button || !effects) return undefined;

    const dpr = window.devicePixelRatio || 1;
    const size = { width: 1, height: 1 };
    let gl = null;
    let renderer = null;
    let program = null;
    let mesh = null;
    let resizeObserver = null;

    const resize = () => {
      const rect = button.getBoundingClientRect();
      size.width = rect.width;
      size.height = rect.height;
      renderer.setSize(rect.width + PAD * 2, rect.height + PAD * 2);
      program.uniforms.uCenter.value = [(PAD + rect.width / 2) * dpr, (PAD + rect.height / 2) * dpr];
      program.uniforms.uHalfSize.value = [(rect.width / 2) * dpr, (rect.height / 2) * dpr];
    };

    // Create the WebGL context lazily, the first time the cursor comes near this button.
    const ensureRenderer = () => {
      if (renderer) return;
      renderer = new Renderer({ alpha: true, premultipliedAlpha: true, antialias: true, dpr });
      gl = renderer.gl;
      gl.clearColor(0, 0, 0, 0);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      const geometry = new Triangle(gl);
      if (geometry.attributes.uv) delete geometry.attributes.uv;

      program = new Program(gl, {
        vertex: vertexShader,
        fragment: fragmentShader,
        uniforms: {
          uCenter: { value: [0, 0] },
          uHalfSize: { value: [1, 1] },
          uRadius: { value: 0 },
          uAngle: { value: 2.4 },
          uPx: { value: dpr },
          uLineColor: { value: [1, 1, 1] },
          uIntensity: { value: 0 },
          uShineSize: { value: 0.17 },
          uShineFade: { value: 0.7 },
          uThickness: { value: 1 },
        },
      });

      mesh = new Mesh(gl, { geometry, program });
      effects.appendChild(gl.canvas);
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(button);
      resize();
    };

    let pointerAngle = null;
    let proximityAmount = 0;
    let angle = 2.4;
    let idleAngle = 2.4;
    let brightness = 0;
    let previousTime = 0;
    let animationFrame = 0;
    const line = new Color();

    const animate = (time) => {
      const deltaTime = Math.min((time - previousTime) / 1000, 0.05);
      previousTime = time;
      const props = propsRef.current;

      idleAngle += props.speed * deltaTime;
      const shouldSteer = props.followMouse && pointerAngle !== null && (!props.autoAnimate || proximityAmount > 0);
      const target = shouldSteer ? pointerAngle : idleAngle;
      const difference = ((target - angle + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      angle += difference * (1 - Math.exp(-deltaTime * 7));

      const targetBrightness = props.autoAnimate ? 1 : proximityAmount;
      brightness += (targetBrightness - brightness) * (1 - Math.exp(-deltaTime * 8));
      const isIdle = targetBrightness === 0 && brightness < 0.002;
      if (isIdle) brightness = 0;

      line.set(props.lineColor);
      program.uniforms.uAngle.value = angle;
      program.uniforms.uRadius.value = Math.min(props.radius, Math.min(size.width, size.height) / 2) * dpr;
      program.uniforms.uLineColor.value = [line.r, line.g, line.b];
      program.uniforms.uIntensity.value = props.intensity * brightness;
      program.uniforms.uShineSize.value = (props.shineSize * Math.PI) / 180;
      program.uniforms.uShineFade.value = (props.shineFade * Math.PI) / 180;
      program.uniforms.uThickness.value = props.thickness * dpr;
      renderer.render({ scene: mesh });

      // Stop the loop once the shine has faded out; the next nearby pointer move restarts it.
      animationFrame = isIdle ? 0 : requestAnimationFrame(animate);
    };

    const start = () => {
      ensureRenderer();
      if (animationFrame) return;
      previousTime = performance.now();
      animationFrame = requestAnimationFrame(animate);
    };

    const updatePointer = (event) => {
      const rect = button.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const deltaX = Math.max(rect.left - event.clientX, 0, event.clientX - rect.right);
      const deltaY = Math.max(rect.top - event.clientY, 0, event.clientY - rect.bottom);
      const distance = Math.hypot(deltaX, deltaY);

      if (distance === 0) {
        const x = (event.clientX - centerX) / (rect.width / 2);
        const y = (centerY - event.clientY) / (rect.height / 2);
        pointerAngle = Math.atan2(2 / rect.height, -2 / rect.width) + x * 0.3 + y * 0.15;
      } else {
        pointerAngle = Math.atan2(centerY - event.clientY, event.clientX - centerX);
      }

      const amount = Math.max(0, 1 - distance / Math.max(propsRef.current.proximity, 1));
      proximityAmount = amount * amount * (3 - 2 * amount);
      if (proximityAmount > 0) start();
    };
    window.addEventListener('pointermove', updatePointer);
    if (propsRef.current.autoAnimate) start();

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener('pointermove', updatePointer);
      if (!renderer) return;
      resizeObserver.disconnect();
      if (gl.canvas.parentNode === effects) effects.removeChild(gl.canvas);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, []);

  return (
    <button
      ref={buttonRef}
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`specular-button specular-button--${size}${className ? ` ${className}` : ''}`}
      style={{
        '--sb-radius': `${radius}px`,
        '--sb-tint': tint,
        '--sb-tint-opacity': tintOpacity,
        '--sb-blur': `${blur}px`,
        '--sb-text-color': textColor,
        '--sb-base-color': baseColor,
      }}
    >
      <span ref={effectsRef} className="specular-button__fx" aria-hidden="true" />
      <span className="specular-button__label">{children}</span>
    </button>
  );
}

export default SpecularButton;
