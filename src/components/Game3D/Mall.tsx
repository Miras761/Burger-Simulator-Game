import { RigidBody } from '@react-three/rapier';

export function Mall() {
  return (
    <group>
      {/* Floor */}
      <RigidBody type="fixed">
        <mesh position={[0, -0.5, 0]} receiveShadow>
          <boxGeometry args={[100, 1, 100]} />
          <meshStandardMaterial color="#d1d5db" />
        </mesh>
      </RigidBody>
      
      {/* Walls */}
      <RigidBody type="fixed">
        <mesh position={[0, 5, -20]} receiveShadow castShadow>
          <boxGeometry args={[40, 10, 1]} />
          <meshStandardMaterial color="#9ca3af" />
        </mesh>
        <mesh position={[0, 5, 20]} receiveShadow castShadow>
          <boxGeometry args={[40, 10, 1]} />
          <meshStandardMaterial color="#9ca3af" />
        </mesh>
        <mesh position={[-20, 5, 0]} receiveShadow castShadow>
          <boxGeometry args={[1, 10, 40]} />
          <meshStandardMaterial color="#9ca3af" />
        </mesh>
        <mesh position={[20, 5, 0]} receiveShadow castShadow>
          <boxGeometry args={[1, 10, 40]} />
          <meshStandardMaterial color="#9ca3af" />
        </mesh>
      </RigidBody>

      {/* Center Fountain / Decoration */}
      <RigidBody type="fixed">
        <mesh position={[0, 0.5, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[4, 4, 1, 32]} />
          <meshStandardMaterial color="#3b82f6" />
        </mesh>
      </RigidBody>
    </group>
  );
}
