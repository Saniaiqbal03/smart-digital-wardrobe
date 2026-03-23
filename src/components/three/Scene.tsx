import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment } from '@react-three/drei';
import { Mannequin } from './Mannequin';
import { Suspense } from 'react';

interface SceneProps {
  topColor: string;
  bottomColor: string;
  shoesColor: string;
  jacketColor?: string;
}

export function Scene({ topColor, bottomColor, shoesColor, jacketColor }: SceneProps) {
  return (
    <div className="w-full h-full min-h-[400px] rounded-lg overflow-hidden bg-muted border">
      <Canvas camera={{ position: [0, 1, 5], fov: 45 }}>
        <Suspense fallback={null}>
          <ambientLight intensity={0.6} />
          <directionalLight position={[5, 5, 5]} intensity={0.8} />
          <directionalLight position={[-3, 3, -3]} intensity={0.3} />
          <Mannequin
            topColor={topColor}
            bottomColor={bottomColor}
            shoesColor={shoesColor}
            jacketColor={jacketColor}
          />
          <OrbitControls
            enablePan={false}
            minDistance={3}
            maxDistance={8}
            minPolarAngle={Math.PI / 6}
            maxPolarAngle={Math.PI / 1.5}
          />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.5, 0]} receiveShadow>
            <circleGeometry args={[2, 32]} />
            <meshStandardMaterial color="#e0e0e0" />
          </mesh>
        </Suspense>
      </Canvas>
    </div>
  );
}
