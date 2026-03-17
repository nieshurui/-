import React from 'react';

export function JacketFoundation({ position, scale = 1 }: { position: [number, number, number], scale?: number }) {
  const material = <meshStandardMaterial color="#eab308" roughness={0.6} metalness={0.2} />;
  const tilt = -Math.PI / 24;
  
  return (
    <group position={position} scale={scale}>
      {/* 4 Legs */}
      <mesh position={[1.2, -3, 1.2]} rotation={[tilt, Math.PI/4, 0]}>
        <cylinderGeometry args={[0.1, 0.2, 6.5, 8]} />
        {material}
      </mesh>
      <mesh position={[-1.2, -3, 1.2]} rotation={[tilt, -Math.PI/4, 0]}>
        <cylinderGeometry args={[0.1, 0.2, 6.5, 8]} />
        {material}
      </mesh>
      <mesh position={[1.2, -3, -1.2]} rotation={[tilt, 3*Math.PI/4, 0]}>
        <cylinderGeometry args={[0.1, 0.2, 6.5, 8]} />
        {material}
      </mesh>
      <mesh position={[-1.2, -3, -1.2]} rotation={[tilt, -3*Math.PI/4, 0]}>
        <cylinderGeometry args={[0.1, 0.2, 6.5, 8]} />
        {material}
      </mesh>
      
      {/* Top Platform */}
      <mesh position={[0, -0.1, 0]}>
        <cylinderGeometry args={[1.0, 1.0, 0.2, 16]} />
        {material}
      </mesh>
      
      {/* Cross Braces */}
      {[0, Math.PI/2, Math.PI, 3*Math.PI/2].map((angle, i) => (
        <group key={i} rotation={[0, angle, 0]}>
          <mesh position={[0, -1.5, 1.1]} rotation={[0, 0, Math.PI/3.5]}>
            <cylinderGeometry args={[0.05, 0.05, 3.2, 8]} />
            {material}
          </mesh>
          <mesh position={[0, -1.5, 1.1]} rotation={[0, 0, -Math.PI/3.5]}>
            <cylinderGeometry args={[0.05, 0.05, 3.2, 8]} />
            {material}
          </mesh>
          <mesh position={[0, -4.5, 1.35]} rotation={[0, 0, Math.PI/3.5]}>
            <cylinderGeometry args={[0.05, 0.05, 3.8, 8]} />
            {material}
          </mesh>
          <mesh position={[0, -4.5, 1.35]} rotation={[0, 0, -Math.PI/3.5]}>
            <cylinderGeometry args={[0.05, 0.05, 3.8, 8]} />
            {material}
          </mesh>
        </group>
      ))}
    </group>
  );
}
