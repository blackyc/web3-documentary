import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { theme } from "../theme";

const NODE_COUNT = 92;
const RADIUS = 2.15;
const EDGE_DISTANCE = 0.92;

const fibonacciSphere = (count: number, radius: number): THREE.Vector3[] => {
  const points: THREE.Vector3[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));

  for (let index = 0; index < count; index += 1) {
    const y = 1 - (index / (count - 1)) * 2;
    const ringRadius = Math.sqrt(1 - y * y);
    const theta = golden * index;

    points.push(
      new THREE.Vector3(
        Math.cos(theta) * ringRadius * radius,
        y * radius,
        Math.sin(theta) * ringRadius * radius,
      ),
    );
  }

  return points;
};

const buildGeometry = () => {
  const nodes = fibonacciSphere(NODE_COUNT, RADIUS);
  const edges: number[] = [];

  for (let a = 0; a < nodes.length; a += 1) {
    for (let b = a + 1; b < nodes.length; b += 1) {
      if (nodes[a].distanceTo(nodes[b]) < EDGE_DISTANCE) {
        edges.push(nodes[a].x, nodes[a].y, nodes[a].z, nodes[b].x, nodes[b].y, nodes[b].z);
      }
    }
  }

  const pointPositions = new Float32Array(nodes.length * 3);
  nodes.forEach((node, index) => {
    pointPositions[index * 3] = node.x;
    pointPositions[index * 3 + 1] = node.y;
    pointPositions[index * 3 + 2] = node.z;
  });

  return {
    edges: new Float32Array(edges),
    points: pointPositions,
    nodeCount: nodes.length,
  };
};

const STATIC_GEOMETRY = buildGeometry();

export const NETWORK_STATS = {
  nodes: STATIC_GEOMETRY.nodeCount,
  edges: STATIC_GEOMETRY.edges.length / 6,
};

const useGlowTexture = (): THREE.CanvasTexture =>
  useMemo(() => {
    const size = 128;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext("2d");

    if (context) {
      const gradient = context.createRadialGradient(
        size / 2,
        size / 2,
        0,
        size / 2,
        size / 2,
        size / 2,
      );
      gradient.addColorStop(0, "rgba(255,255,255,1)");
      gradient.addColorStop(0.22, "rgba(150,235,255,0.55)");
      gradient.addColorStop(0.55, "rgba(61,225,255,0.12)");
      gradient.addColorStop(1, "rgba(0,0,0,0)");
      context.fillStyle = gradient;
      context.fillRect(0, 0, size, size);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, []);

const Network: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const time = frame / fps;

  const geometry = useMemo(() => STATIC_GEOMETRY, []);
  const glow = useGlowTexture();

  return (
    <group rotation={[Math.sin(time * 0.35) * 0.16, time * 0.32, Math.sin(time * 0.24) * 0.07]}>
      <mesh>
        <icosahedronGeometry args={[RADIUS * 0.98, 2]} />
        <meshBasicMaterial
          color={theme.colors.cyan}
          wireframe
          transparent
          opacity={0.14}
        />
      </mesh>

      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[geometry.edges, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color={theme.colors.cyan} transparent opacity={0.42} />
      </lineSegments>

      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[geometry.points, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color={theme.colors.ink}
          size={0.055}
          sizeAttenuation
          transparent
          opacity={0.9}
        />
      </points>

      <mesh>
        <sphereGeometry args={[0.17, 48, 48]} />
        <meshBasicMaterial color="#DFF9FF" />
      </mesh>

      <sprite scale={[2.4, 2.4, 1]}>
        <spriteMaterial
          map={glow}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          opacity={0.85}
        />
      </sprite>

      {[1.05, 1.4, 1.75].map((radius, index) => (
        <mesh key={radius} rotation={[Math.PI / 2 + index * 0.5, index * 0.75, 0]}>
          <torusGeometry args={[radius, 0.008, 8, 160]} />
          <meshBasicMaterial
            color={index === 1 ? theme.colors.violet : theme.colors.cyan}
            transparent
            opacity={0.58 - index * 0.13}
          />
        </mesh>
      ))}
    </group>
  );
};

/**
 * 3D node network rendered inside Remotion.
 * Animation is frame-driven — no `useFrame`, so every frame is reproducible.
 */
export const NodeNetworkScene3D: React.FC = () => {
  const { width, height } = useVideoConfig();

  return (
    <ThreeCanvas
      width={width}
      height={height}
      camera={{ position: [0, 0, 6.6], fov: 42 }}
      gl={{ antialias: true, alpha: true }}
      flat
      style={{ backgroundColor: "transparent" }}
    >
      <Network />
    </ThreeCanvas>
  );
};
