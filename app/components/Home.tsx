"use client";
import React, { useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, extend } from '@react-three/fiber';
import { shaderMaterial, MeshReflectorMaterial, OrbitControls, Text } from '@react-three/drei';

const WaveMaterial = shaderMaterial(
  { iTime: 0, iResolution: new THREE.Vector2() },
  `
    uniform float iTime;
    varying vec2 vUv;

    float rand(vec2 n) { 
        return fract(sin(dot(n, vec2(12.9898, 4.1414))) * 43758.5453);
    }
    
    float noise(vec2 p){
        vec2 ip = floor(p);
        vec2 u = fract(p);
        u = u*u*(3.0-2.0*u);
        float res = mix(
            mix(rand(ip),rand(ip+vec2(1.0,0.0)),u.x),
            mix(rand(ip+vec2(0.0,1.0)),rand(ip+vec2(1.0,1.0)),u.x),u.y);
        return res*res;
    }
    
    const mat2 mtx = mat2( 0.80,  0.60, -0.60,  0.80 );
    
    float fbm( vec2 p )
    {
        float f = 0.0;
        f += 0.500000*noise( p + iTime  ); p = mtx*p*2.02;
        f += 0.031250*noise( p ); p = mtx*p*2.01;
        f += 0.250000*noise( p ); p = mtx*p*2.03;
        f += 0.125000*noise( p ); p = mtx*p*2.01;
        f += 0.062500*noise( p ); p = mtx*p*2.04;
        f += 0.015625*noise( p + sin(iTime) );
        return f/0.96875;
    }
    
    float pattern( in vec2 p )
    {
        return fbm( p + fbm( p + fbm( p ) ) );
    }

    void main() {
        vUv = uv;
        
        // Calculate noise-based displacement
        float displacement = pattern(uv * 3.0) * 0.5;
        
        // Apply displacement along the normal (Z direction)
        vec3 displacedPosition = position + normal * displacement;
        
        gl_Position = projectionMatrix * modelViewMatrix * vec4(displacedPosition, 1.0);
    }
  `,
  `
    uniform float iTime;
    uniform vec2 iResolution;
    varying vec2 vUv;

    float colormap_red(float x) {
        if (x < 0.0) {
            return 54.0 / 255.0;
        } else if (x < 20049.0 / 82979.0) {
            return (829.79 * x + 54.51) / 255.0;
        } else {
            return 1.0;
        }
    }
    
    float colormap_green(float x) {
        if (x < 20049.0 / 82979.0) {
            return 0.0;
        } else if (x < 327013.0 / 810990.0) {
            return (8546482679670.0 / 10875673217.0 * x - 2064961390770.0 / 10875673217.0) / 255.0;
        } else if (x <= 1.0) {
            return (103806720.0 / 483977.0 * x + 19607415.0 / 483977.0) / 255.0;
        } else {
            return 1.0;
        }
    }
    
    float colormap_blue(float x) {
        if (x < 0.0) {
            return 54.0 / 255.0;
        } else if (x < 7249.0 / 82979.0) {
            return (829.79 * x + 54.51) / 255.0;
        } else if (x < 20049.0 / 82979.0) {
            return 127.0 / 255.0;
        } else if (x < 327013.0 / 810990.0) {
            return (792.02249341361393720147485376583 * x - 64.364790735602331034989206222672) / 255.0;
        } else {
            return 1.0;
        }
    }
    
    vec4 colormap(float x) {
        return vec4(colormap_red(x), colormap_green(x), colormap_blue(x), 1.0);
    }

    float rand(vec2 n) { 
        return fract(sin(dot(n, vec2(12.9898, 4.1414))) * 43758.5453);
    }
    
    float noise(vec2 p){
        vec2 ip = floor(p);
        vec2 u = fract(p);
        u = u*u*(3.0-2.0*u);
        float res = mix(
            mix(rand(ip),rand(ip+vec2(1.0,0.0)),u.x),
            mix(rand(ip+vec2(0.0,1.0)),rand(ip+vec2(1.0,1.0)),u.x),u.y);
        return res*res;
    }
    
    const mat2 mtx = mat2( 0.80,  0.60, -0.60,  0.80 );
    
    float fbm( vec2 p )
    {
        float f = 0.0;
        f += 0.500000*noise( p + iTime  ); p = mtx*p*2.02;
        f += 0.031250*noise( p ); p = mtx*p*2.01;
        f += 0.250000*noise( p ); p = mtx*p*2.03;
        f += 0.125000*noise( p ); p = mtx*p*2.01;
        f += 0.062500*noise( p ); p = mtx*p*2.04;
        f += 0.015625*noise( p + sin(iTime) );
        return f/0.96875;
    }
    
    float pattern( in vec2 p )
    {
        return fbm( p + fbm( p + fbm( p ) ) );
    }
    
    void main() {
        vec2 uv = vUv * iResolution.x / max(iResolution.x, iResolution.y);
        float shade = pattern(uv * 3.0);
        vec4 color = colormap(shade);
        gl_FragColor = vec4(color.rgb * 2.0, 1.0);
    }
  `
);

extend({ WaveMaterial });

declare global {
    namespace JSX {
        interface IntrinsicElements {
            waveMaterial: any;
        }
    }
}

const ShaderPlane = () => {
    const ref = useRef<any>();
    useFrame(({ clock }) => {
        if (ref.current) {
            ref.current.iTime = clock.getElapsedTime();
        }
    });

    return (
        <mesh position={[0, 0, -2]}>
            <planeGeometry args={[8, 10, 128, 150]} />
            <waveMaterial ref={ref} iResolution={new THREE.Vector2(window.innerWidth, window.innerHeight)} />
        </mesh>
    );
};

const Scene = () => {
    const pointLight1 = useRef<any>();
    const pointLight2 = useRef<any>();

    useFrame(({ clock }) => {
        const elapsedTime = clock.getElapsedTime();
        const lightIntensity1 = 0.5 + 0.5 * Math.sin(elapsedTime * 2);
        if (pointLight1.current) {
            pointLight1.current.intensity = lightIntensity1 * 4;
            pointLight1.current.color.setHSL(0.8 + lightIntensity1 * 0.1, 0.8, 0.6);
        }

        const lightIntensity2 = 0.5 + 0.5 * Math.cos(elapsedTime * 1.5);
        if (pointLight2.current) {
            pointLight2.current.intensity = lightIntensity2 * 4;
            pointLight2.current.color.setHSL(0.6 + lightIntensity2 * 0.1, 0.8, 0.6);
        }
    });

    return (
        <>
            <ambientLight intensity={0.2} />
            <pointLight ref={pointLight1} position={[0, 0, 3]} castShadow />
            <pointLight ref={pointLight2} position={[0, 0, 3]} castShadow />
            <ShaderPlane />
            <Text
                position={[0, 0, 1]}
                fontSize={2}
                color="white"
                anchorX="center"
                anchorY="middle"
            >
                MOIN
            </Text>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, 0]}>
                <planeGeometry args={[10, 10]} />
                <MeshReflectorMaterial
                    blur={[300, 100]}
                    resolution={2048}
                    mixBlur={1}
                    mixStrength={80}
                    roughness={0.5}
                    depthScale={1.2}
                    minDepthThreshold={0.4}
                    maxDepthThreshold={1.4}
                    color="#101010"
                    metalness={1}
                    mirror={1} />
            </mesh>
            <OrbitControls enableZoom={false} enablePan={false} />
        </>
    );
};

const Home: React.FC = () => {
    return (
        <div style={{ width: '100vw', height: '100vh', overflow: 'hidden', background: '#000' }}>
            <Canvas camera={{ position: [0, 0, 7] }}>
                <Scene />
            </Canvas>
        </div>
    );
};

export default Home;
