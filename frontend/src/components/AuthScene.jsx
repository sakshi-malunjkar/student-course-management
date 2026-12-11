import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Float, Lightformer } from '@react-three/drei';
import { CanvasTexture, MathUtils, Shape } from 'three';

// Colors and lighting per theme. Everything is tinted toward the panel's indigo/violet gradient.
const PALETTES = {
  light: {
    shield: '#9486f4', emblem: '#e4deff', glow: [165, 145, 255, 0.6],
    cover: '#8a7be8', spine: '#6f62d2', pages: '#f7f2ff',
    robe: '#9a8cf0', skin: '#f3d9cc', cap: '#4a4290', gold: '#f2d083',
    shadow: '#2e2070', shadowOpacity: 0.35,
    ambient: '#e0d9ff', ambientI: 1.0, key: '#fff0ff', keyI: 1.7, rim: '#8fb4ff', rimI: 2.2, envI: 3,
  },
  dark: {
    shield: '#7d6ff0', emblem: '#c4baff', glow: [140, 120, 255, 0.75],
    cover: '#6f62dc', spine: '#5a4fc0', pages: '#e2dcf6',
    robe: '#8074e0', skin: '#ecccbf', cap: '#2c2778', gold: '#e8c571',
    shadow: '#0b0630', shadowOpacity: 0.5,
    ambient: '#b3a8ff', ambientI: 0.8, key: '#eadcff', keyI: 1.3, rim: '#7aa5ff', rimI: 2.8, envI: 2,
  },
};

// Heater-style shield outline, extruded with a soft bevel
const makeShieldShape = () => {
  const s = new Shape();
  s.moveTo(0, 1.3);
  s.bezierCurveTo(0.35, 1.05, 0.7, 0.95, 1.0, 0.95);
  s.lineTo(1.0, 0.1);
  s.bezierCurveTo(1.0, -0.65, 0.5, -1.15, 0, -1.4);
  s.bezierCurveTo(-0.5, -1.15, -1.0, -0.65, -1.0, 0.1);
  s.lineTo(-1.0, 0.95);
  s.bezierCurveTo(-0.7, 0.95, -0.35, 1.05, 0, 1.3);
  return s;
};
const SHIELD_SHAPE = makeShieldShape();
const SHIELD_EXTRUDE = { depth: 0.22, bevelEnabled: true, bevelThickness: 0.09, bevelSize: 0.07, bevelSegments: 6, curveSegments: 28 };

// Soft radial glow texture (transparent edges, so there is no visible square)
function useGlowTexture([r, g, b, a]) {
  return useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const ctx = c.getContext('2d');
    const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    grad.addColorStop(0, `rgba(${r},${g},${b},${a})`);
    grad.addColorStop(0.45, `rgba(${r},${g},${b},${a * 0.3})`);
    grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    return new CanvasTexture(c);
  }, [r, g, b, a]);
}

// A little self-glow in the base color keeps shaded sides from turning harsh navy against the gradient
const Matte = ({ color, ...rest }) => (
  <meshPhysicalMaterial color={color} emissive={color} emissiveIntensity={0.14} roughness={0.45} metalness={0.02} clearcoat={0.3} clearcoatRoughness={0.4} {...rest} />
);
const Glossy = ({ color, ...rest }) => (
  <meshPhysicalMaterial color={color} emissive={color} emissiveIntensity={0.16} roughness={0.2} metalness={0.05} clearcoat={1} clearcoatRoughness={0.1} {...rest} />
);

function Shield({ p }) {
  return (
    <group>
      <mesh>
        <extrudeGeometry args={[SHIELD_SHAPE, SHIELD_EXTRUDE]} />
        <Glossy color={p.shield} />
      </mesh>
      {/* Lighter inset shield, sitting just in front of the bevelled face */}
      <mesh position={[0, 0.02, 0.31]} scale={0.7}>
        <extrudeGeometry args={[SHIELD_SHAPE, { ...SHIELD_EXTRUDE, depth: 0.06, bevelThickness: 0.04, bevelSize: 0.03 }]} />
        <Glossy color={p.emblem} />
      </mesh>
    </group>
  );
}

function Book({ p }) {
  return (
    <group>
      <mesh position={[0, 0, 0]}><boxGeometry args={[1.5, 0.12, 1.1]} /><Matte color={p.cover} /></mesh>
      <mesh position={[0.02, 0.16, 0]}><boxGeometry args={[1.4, 0.2, 1.0]} /><Matte color={p.pages} roughness={0.8} clearcoat={0} /></mesh>
      <mesh position={[0, 0.32, 0]}><boxGeometry args={[1.5, 0.12, 1.1]} /><Matte color={p.cover} /></mesh>
      <mesh position={[-0.7, 0.16, 0]}><boxGeometry args={[0.12, 0.56, 1.1]} /><Matte color={p.spine} /></mesh>
    </group>
  );
}

// Simple graduate: robe, head, mortarboard and tassel
function Figure({ p }) {
  return (
    <group>
      <mesh position={[0, 0.58, 0]}><capsuleGeometry args={[0.28, 0.6, 8, 20]} /><Matte color={p.robe} /></mesh>
      <mesh position={[0, 1.42, 0]}><sphereGeometry args={[0.26, 32, 32]} /><Matte color={p.skin} roughness={0.6} /></mesh>
      <mesh position={[0, 1.66, 0]}><cylinderGeometry args={[0.2, 0.22, 0.14, 24]} /><Matte color={p.cap} /></mesh>
      <mesh position={[0, 1.76, 0]}><boxGeometry args={[0.78, 0.05, 0.78]} /><Matte color={p.cap} /></mesh>
      <mesh position={[0.3, 1.64, 0.3]}><cylinderGeometry args={[0.012, 0.012, 0.2, 8]} /><Matte color={p.gold} /></mesh>
      <mesh position={[0.3, 1.52, 0.3]}><sphereGeometry args={[0.045, 16, 16]} /><Matte color={p.gold} /></mesh>
    </group>
  );
}

function Scene({ p }) {
  const { viewport } = useThree();
  // Shrink on narrow panels so nothing is cropped
  const fit = Math.min(1.1, viewport.width / 5);
  const group = useRef();
  const shield = useRef();
  const figure = useRef();
  const glow = useGlowTexture(p.glow);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    shield.current.rotation.y = Math.sin(t * 0.6) * 0.35; // gentle sway, front stays visible
    figure.current.rotation.y = 0.35 + Math.sin(t * 0.5 + 1) * 0.15;

    // Whole group leans toward the mouse (state.pointer is -1..1)
    const { x, y } = state.pointer;
    group.current.rotation.y = MathUtils.damp(group.current.rotation.y, x * 0.4, 3, delta);
    group.current.rotation.x = MathUtils.damp(group.current.rotation.x, -y * 0.2, 3, delta);
  });

  return (
    <group ref={group} scale={fit} position={[0, -0.5, 0]}>
      {/* Radial glow behind the shield, in the primary color */}
      <mesh position={[0, 1.15, -1.6]} renderOrder={-1}>
        <planeGeometry args={[8, 8]} />
        <meshBasicMaterial map={glow} transparent depthWrite={false} toneMapped={false} />
      </mesh>

      <Float speed={1.4} rotationIntensity={0.1} floatIntensity={0.9} position={[0, 1.15, 0]}>
        <group ref={shield} scale={0.95}><Shield p={p} /></group>
      </Float>

      <group position={[0.4, -2.24, 0.5]} rotation={[0, -0.5, 0]}><Book p={p} /></group>
      <group ref={figure} position={[-1.5, -2.3, 0.6]} scale={0.85}><Figure p={p} /></group>

      {/* Soft, low-opacity shadow tinted toward the gradient's dark violet instead of black */}
      <ContactShadows position={[0, -2.3, 0]} opacity={p.shadowOpacity} scale={6} blur={2.4} far={2} resolution={512} color={p.shadow} frames={Infinity} />
    </group>
  );
}

// Interactive 3D scene for the auth panel (loaded lazily by AuthLayout).
// The canvas is transparent, so the panel's gradient shows through behind the objects.
export default function AuthScene({ dark = false }) {
  const p = dark ? PALETTES.dark : PALETTES.light;
  return (
    // Canvas sets its own inline position, so the absolute positioning lives on this wrapper
    <div className="auth-scene">
      <Canvas camera={{ position: [0, 0.4, 8], fov: 45 }} dpr={[1, 1.5]} gl={{ alpha: true, antialias: true }}>
        {/* No <color attach="background"> on purpose: keeps the canvas transparent */}
        <ambientLight color={p.ambient} intensity={p.ambientI} />
        <directionalLight position={[4, 6, 5]} color={p.key} intensity={p.keyI} />
        {/* Rim light from behind to separate the objects from the gradient */}
        <directionalLight position={[-4, 3, -5]} color={p.rim} intensity={p.rimI} />
        {/* Procedural, violet/blue-tinted reflections (no HDR download) */}
        <Environment resolution={256} environmentIntensity={p.envI / 3}>
          <Lightformer form="rect" intensity={4} color="#e3dcff" position={[0, 5, -5]} scale={[10, 4, 1]} />
          <Lightformer form="ring" intensity={2.5} color="#9a8cff" position={[-5, 1, -1]} scale={4} />
          <Lightformer form="rect" intensity={2.5} color="#7fb2ff" position={[5, -2, 2]} scale={[4, 4, 1]} />
        </Environment>
        <Scene p={p} />
      </Canvas>
    </div>
  );
}
