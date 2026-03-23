import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface MannequinProps {
  topColor: string;
  bottomColor: string;
  shoesColor: string;
  jacketColor?: string;
  autoRotate?: boolean;
}

function colorToHex(name: string): string {
  const map: Record<string, string> = {
    Red: '#e74c3c', Blue: '#3498db', Green: '#27ae60', Yellow: '#f5c63c',
    Black: '#2c3e50', White: '#ecf0f1', Gray: '#95a5a6', Pink: '#bb5098',
    Orange: '#e67e22', Purple: '#9b59b6', Teal: '#1abc9c', Brown: '#8b4513',
    Unknown: '#95a5a6',
  };
  return map[name] || '#95a5a6';
}

export function Mannequin({ topColor, bottomColor, shoesColor, jacketColor, autoRotate = true }: MannequinProps) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (autoRotate && groupRef.current) {
      groupRef.current.rotation.y += delta * 0.3;
    }
  });

  const topHex = colorToHex(topColor);
  const bottomHex = colorToHex(bottomColor);
  const shoesHex = colorToHex(shoesColor);
  const jacketHex = jacketColor ? colorToHex(jacketColor) : null;

  return (
    <group ref={groupRef} position={[0, -2.5, 0]}>
      {/* Head */}
      <mesh position={[0, 4.2, 0]}>
        <sphereGeometry args={[0.35, 32, 32]} />
        <meshStandardMaterial color="#d4a574" />
      </mesh>

      {/* Neck */}
      <mesh position={[0, 3.75, 0]}>
        <cylinderGeometry args={[0.12, 0.15, 0.3, 16]} />
        <meshStandardMaterial color="#d4a574" />
      </mesh>

      {/* Torso (Top) */}
      <mesh position={[0, 3, 0]}>
        <boxGeometry args={[1, 1.2, 0.5]} />
        <meshStandardMaterial color={topHex} />
      </mesh>

      {/* Jacket overlay */}
      {jacketHex && (
        <mesh position={[0, 3, 0]}>
          <boxGeometry args={[1.1, 1.25, 0.55]} />
          <meshStandardMaterial color={jacketHex} transparent opacity={0.85} />
        </mesh>
      )}

      {/* Arms */}
      <mesh position={[-0.65, 3, 0]} rotation={[0, 0, 0.15]}>
        <capsuleGeometry args={[0.1, 0.9, 8, 16]} />
        <meshStandardMaterial color={jacketHex || topHex} />
      </mesh>
      <mesh position={[0.65, 3, 0]} rotation={[0, 0, -0.15]}>
        <capsuleGeometry args={[0.1, 0.9, 8, 16]} />
        <meshStandardMaterial color={jacketHex || topHex} />
      </mesh>

      {/* Hands */}
      <mesh position={[-0.75, 2.3, 0]}>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshStandardMaterial color="#d4a574" />
      </mesh>
      <mesh position={[0.75, 2.3, 0]}>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshStandardMaterial color="#d4a574" />
      </mesh>

      {/* Hips / Upper Legs (Bottom) */}
      <mesh position={[0, 2.05, 0]}>
        <boxGeometry args={[0.9, 0.5, 0.45]} />
        <meshStandardMaterial color={bottomHex} />
      </mesh>

      {/* Left Leg */}
      <mesh position={[-0.22, 1.2, 0]}>
        <capsuleGeometry args={[0.13, 1.0, 8, 16]} />
        <meshStandardMaterial color={bottomHex} />
      </mesh>

      {/* Right Leg */}
      <mesh position={[0.22, 1.2, 0]}>
        <capsuleGeometry args={[0.13, 1.0, 8, 16]} />
        <meshStandardMaterial color={bottomHex} />
      </mesh>

      {/* Left Shoe */}
      <mesh position={[-0.22, 0.45, 0.08]}>
        <boxGeometry args={[0.22, 0.2, 0.4]} />
        <meshStandardMaterial color={shoesHex} />
      </mesh>

      {/* Right Shoe */}
      <mesh position={[0.22, 0.45, 0.08]}>
        <boxGeometry args={[0.22, 0.2, 0.4]} />
        <meshStandardMaterial color={shoesHex} />
      </mesh>
    </group>
  );
}
