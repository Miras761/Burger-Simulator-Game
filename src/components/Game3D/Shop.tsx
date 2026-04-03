import { RigidBody } from '@react-three/rapier';
import { useGameStore } from '../../store';
import { Text } from '@react-three/drei';

export function Shop({ buyItem }: { buyItem: (type: 'food' | 'water') => void }) {
  const { setHoveredItem } = useGameStore();

  return (
    <group position={[15, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
      {/* Shop Counter */}
      <RigidBody type="fixed">
        <mesh position={[0, 0.5, 0]} receiveShadow castShadow>
          <boxGeometry args={[8, 1, 3]} />
          <meshStandardMaterial color="#4b5563" />
        </mesh>
        <Text position={[0, 3, 0]} fontSize={0.8} color="white">
          MALL SHOP
        </Text>
      </RigidBody>

      {/* Water */}
      <RigidBody type="fixed">
        <mesh 
          position={[-2, 1.5, 0]} 
          onClick={(e) => { e.stopPropagation(); buyItem('water'); }}
          onPointerOver={(e) => { e.stopPropagation(); setHoveredItem('Buy Water ($5)'); }}
          onPointerOut={(e) => { e.stopPropagation(); setHoveredItem(null); }}
        >
          <cylinderGeometry args={[0.3, 0.3, 1, 16]} />
          <meshStandardMaterial color="#3b82f6" />
        </mesh>
        <Text position={[-2, 2.2, 0]} fontSize={0.3} color="white">
          Water ($5)
        </Text>
      </RigidBody>

      {/* Food */}
      <RigidBody type="fixed">
        <mesh 
          position={[2, 1.25, 0]} 
          onClick={(e) => { e.stopPropagation(); buyItem('food'); }}
          onPointerOver={(e) => { e.stopPropagation(); setHoveredItem('Buy Food ($5)'); }}
          onPointerOut={(e) => { e.stopPropagation(); setHoveredItem(null); }}
        >
          <boxGeometry args={[1, 0.5, 1]} />
          <meshStandardMaterial color="#ef4444" />
        </mesh>
        <Text position={[2, 1.8, 0]} fontSize={0.3} color="white">
          Snack ($5)
        </Text>
      </RigidBody>
    </group>
  );
}
