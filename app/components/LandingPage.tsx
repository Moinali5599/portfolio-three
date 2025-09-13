"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { useRef, useState, useEffect } from "react";
import { motion } from "framer-motion";
import { DM_Serif_Display, Roboto_Mono } from "next/font/google";

const dmSerifDisplay = DM_Serif_Display({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

const robotoMono = Roboto_Mono({
  subsets: ["latin"],
});

const vertexShader = `
  varying vec3 vNormal;
  uniform float u_time;
  uniform float u_amp;
  uniform float u_freq;

  // Simplex noise functions (Ashima GLSL)
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2  C = vec2(1.0/6.0, 1.0/3.0);
    const vec4  D = vec4(0.0, 0.5, 1.0, 2.0);

    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);

    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);

    vec3 x1 = x0 - i1 + 1.0 * C.xxx;
    vec3 x2 = x0 - i2 + 2.0 * C.xxx;
    vec3 x3 = x0 - 1.0 + 3.0 * C.xxx;

    i = mod289(i);
    vec4 p = permute(permute(permute(
                i.z + vec4(0.0, i1.z, i2.z, 1.0))
              + i.y + vec4(0.0, i1.y, i2.y, 1.0))
              + i.x + vec4(0.0, i1.x, i2.x, 1.0));

    float n_ = 1.0/7.0;
    vec3  ns = n_ * D.wyz - D.xzx;

    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);

    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_ );

    vec4 x = x_ *ns.x + ns.yyyy;
    vec4 y = y_ *ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);

    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);

    vec4 s0 = floor(b0)*2.0 + 1.0;
    vec4 s1 = floor(b1)*2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));

    vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;

    vec3 p0 = vec3(a0.xy,h.x);
    vec3 p1 = vec3(a0.zw,h.y);
    vec3 p2 = vec3(a1.xy,h.z);
    vec3 p3 = vec3(a1.zw,h.w);

    vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
    p0 *= norm.x;
    p1 *= norm.y;
    p2 *= norm.z;
    p3 *= norm.w;

    vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), 
                            dot(x2,x2), dot(x3,x3)), 0.0);
    m = m*m;
    return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1),
                                        dot(p2,x2), dot(p3,x3)));
  }
  
  void main() {
    float noise = snoise(position * u_freq + u_time);
    vec3 newPosition = position + normal * noise * u_amp;
    vNormal = normalize(normal);

    gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
  }

`;
const fragmentShader = `
  uniform float u_time;
  varying vec3 vNormal;
  uniform vec3 u_color1;
  uniform vec3 u_color2;
  uniform vec3 u_color3;

  vec3 colormap(float x) {
    // Remap x from [0, 1] to [0, 2]
    float t = x * 2.0;
    // Blend between color1 and color2 for the first half,
    // and color2 and color3 for the second half.
    return mix(mix(u_color1, u_color2, t), u_color3, max(0.0, t - 1.0));
  }

  float rand(vec2 n) {
    return fract(sin(dot(n, vec2(12.9898, 4.1414))) * 43758.5453);
  }

  float noise(vec2 p){
    vec2 ip = floor(p);
    vec2 u = fract(p);
    u = u*u*(3.0-2.0*u);

    float res = mix(
      mix(rand(ip), rand(ip+vec2(1.0,0.0)), u.x),
      mix(rand(ip+vec2(0.0,1.0)), rand(ip+vec2(1.0,1.0)), u.x), u.y);
    return res*res;
  }

  const mat2 mtx = mat2(0.80, 0.60, -0.60, 0.80);

  float fbm(vec2 p) {
    float f = 0.0;
    f += 0.500000*noise(p + u_time); p = mtx*p*2.02;
    f += 0.250000*noise(p); p = mtx*p*2.03;
    f += 0.125000*noise(p); p = mtx*p*2.01;
    f += 0.062500*noise(p); p = mtx*p*2.04;
    f += 0.031250*noise(p + sin(u_time));
    return f/0.96875;
  }

  void main() {
    vec2 uv = normalize(vNormal).xy * 0.5 + 0.5;
    float shade = fbm(uv * 3.0 + u_time * 0.1);
    vec3 color = colormap(shade);
    gl_FragColor = vec4(color, 1.0);
  }
`;


function MorphingSphere() {
  const meshRef = useRef<THREE.Mesh>(null!);
  const materialRef = useRef<THREE.ShaderMaterial>(null!);

  const hoveredRef = useRef(false);
  const speedRef = useRef(0.2);

  useFrame((state, delta) => {
    if (materialRef.current) {
      const targetSpeed = hoveredRef.current ? 1.0 : 0.2;
      speedRef.current = THREE.MathUtils.lerp(speedRef.current, targetSpeed, 0.1);
      materialRef.current.uniforms.u_time.value += delta * speedRef.current;

      // Smooth interpolate u_amp depending on hover
      const targetAmp = hoveredRef.current ? 0.6 : 0.15;
      materialRef.current.uniforms.u_amp.value = THREE.MathUtils.lerp(
        materialRef.current.uniforms.u_amp.value,
        targetAmp,
        0.05
      );
    }
  });

  return (
    <mesh
      ref={meshRef}
      onPointerEnter={() => (hoveredRef.current = true)}
      onPointerLeave={() => (hoveredRef.current = false)}
    >
      <sphereGeometry args={[1, 128, 128]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={{
          u_time: { value: 0 },
          u_amp: { value: 0.15 }, // default small deformation
          u_freq: { value: 2.0 },
          u_color1: { value: new THREE.Color("#D80032") }, // Red
          u_color2: { value: new THREE.Color("#EDF2F4") }, // Off-white
          u_color3: { value: new THREE.Color("#EF233C") }, // Another Red
        }}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

import { EffectComposer, Bloom } from "@react-three/postprocessing";

function RollingText({ text, className }: { text: string, className: string }) {
  const [displayedText, setDisplayedText] = useState("");
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

  useEffect(() => {
    let isMounted = true;

    const reveal = () => {
      let revealedText = "";
      let revealCount = 0;

      const revealInterval = setInterval(() => {
        revealCount++;
        revealedText = text.substring(0, revealCount);
        let scrambledPart = "";
        for (let i = revealCount; i < text.length; i++) {
          scrambledPart += chars[Math.floor(Math.random() * chars.length)];
        }
        if (isMounted) {
          setDisplayedText(revealedText + scrambledPart);
        }

        if (revealCount >= text.length) {
          clearInterval(revealInterval);
          if (isMounted) {
            setDisplayedText(text);
          }
        }
      }, 50); // Faster reveal
    };

    const animate = () => {
      reveal();
    };

    animate();

    return () => {
      isMounted = false;
    };
  }, [text]);

  return <h1 className={className}>{displayedText}</h1>;
}

function TypingEffectP({ text, className }: { text: string, className: string }) {
  const [displayedText, setDisplayedText] = useState("");
  const [isTyping, setIsTyping] = useState(true);

  useEffect(() => {
    if (isTyping) {
      if (displayedText.length < text.length) {
        const timeoutId = setTimeout(() => {
          setDisplayedText(text.substring(0, displayedText.length + 1));
        }, 30); // Faster typing
        return () => clearTimeout(timeoutId);
      } else {
        setIsTyping(false);
      }
    }
  }, [displayedText, isTyping, text]);

  return (
    <p className={className}>
      {displayedText}
    </p>
  );
}

export default function LandingPage() {
  return (
    <div className="w-screen h-screen bg-[##090C02] relative overflow-hidden">
      <Canvas camera={{ position: [0, 0, 4], fov: 50 }}>
        <ambientLight intensity={0.5} />
        <pointLight position={[0, 0, 0]} intensity={5} color="#D80032" />
        <MorphingSphere />
        <OrbitControls enableZoom={false} enablePan={false} />
        <EffectComposer>
          <Bloom luminanceThreshold={0.5} luminanceSmoothing={0.5} intensity={0.2} height={300} />
        </EffectComposer>
      </Canvas>

      {/* Overlay Text */}
      <div className="absolute top-10 left-10 space-y-2 w-96">
        <RollingText text="AI Engineer" className={`text-6xl font-bold text-[#EDF2F4] tracking-wider ${dmSerifDisplay.className}`} />
        <div className={`text-sm text-[#EDF2F4] mt-4 ${robotoMono.className}`}>
          <TypingEffectP text="noun: ā·ī en·jə·ˈnir" className="italic" />
          <TypingEffectP text="A caffeine-powered human model who wrangles data, fine-tunes algorithms, and convinces machines to behave. Known to debug both code and life at odd hours." className="" />
        </div>
      </div>

      {/* Navigation Links */}
      <div className="absolute top-10 right-10 text-white space-x-6">
        <a href="#home" className={`text-lg ${robotoMono.className}`}>Home</a>
        <a href="#about" className={`text-lg ${robotoMono.className}`}>About</a>
        <a href="#work" className={`text-lg ${robotoMono.className}`}>Work</a>
        <a href="#contact" className={`text-lg ${robotoMono.className}`}>Contact</a>
      </div>

      <div className="absolute bottom-12 right-12 text-right w-max">
        <TypingEffectP text="with probability 0.9" className={`text-lg text-[#EDF2F4] ${robotoMono.className}`} />
        <TypingEffectP text=">>> checkpoint saved: version human-2.5" className={`text-lg text-[#EDF2F4] ${robotoMono.className}`} />
      </div>
    </div>
  );
}
