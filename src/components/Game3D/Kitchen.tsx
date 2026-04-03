import { RigidBody } from '@react-three/rapier';
import { useGameStore } from '../../store';
import { Text } from '@react-three/drei';
import { Burger3D } from './Burger3D';

const INGREDIENTS = [
  { id: 'bun_bottom', name: 'Bottom Bun', color: '#d97706', pos: [-3, 1, 0] },
  { id: 'patty', name: 'Patty', color: '#44403c', pos: [-1.5, 1, 0] },
  { id: 'cheese', name: 'Cheese', color: '#facc15', pos: [0, 1, 0] },
  { id: 'tomato', name: 'Tomato', color: '#ef4444', pos: [1.5, 1, 0] },
  { id: 'lettuce', name: 'Lettuce', color: '#22c55e', pos: [3, 1, 0] },
  { id: 'bun_top', name: 'Top Bun', color: '#f59e0b', pos: [4.5, 1, 0] },
];

export function Kitchen({ 
  buildingBurger, 
  addIngredient, 
  serveBurger, 
  clearBurger,
  currentOrder
}: any) {
  const { setHeldItem, heldItem, setHoveredItem } = useGameStore();

  return (
    <group position={[0, 0, -15]}>
      {/* Counter */}
      <RigidBody type="fixed">
        <mesh position={[0, 0.5, 0]} receiveShadow castShadow>
          <boxGeometry args={[12, 1, 3]} />
          <meshStandardMaterial color="#374151" />
        </mesh>
      </RigidBody>

      {/* Ingredient Dispensers */}
      {INGREDIENTS.map((ing) => (
        <RigidBody key={ing.id} type="fixed">
          <mesh 
            position={[ing.pos[0], ing.pos[1], ing.pos[2]] as any}
            onClick={(e) => { e.stopPropagation(); setHeldItem(ing.id); }}
            onPointerOver={(e) => { e.stopPropagation(); setHoveredItem(`Grab ${ing.name}`); }}
            onPointerOut={(e) => { e.stopPropagation(); setHoveredItem(null); }}
          >
            <boxGeometry args={[1, 0.5, 1]} />
            <meshStandardMaterial color={ing.color} />
          </mesh>
          <Text position={[ing.pos[0], ing.pos[1] + 0.5, ing.pos[2]] as any} fontSize={0.3} color="white" anchorY="bottom">
            {ing.name}
          </Text>
        </RigidBody>
      ))}

      {/* Plate Base */}
      <RigidBody type="fixed">
        <mesh position={[0, 1.05, 1]}>
          <cylinderGeometry args={[1, 1, 0.1, 32]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
      </RigidBody>

      {/* Visual Burger on Plate */}
      <Burger3D ingredients={buildingBurger} position={[0, 1.1, 1]} />

      {/* Invisible Hitbox for Plate */}
      <mesh 
        position={[0, 1.5, 1]} 
        visible={false}
        onClick={(e) => { 
          e.stopPropagation(); 
          if (heldItem) {
            addIngredient(heldItem);
            setHeldItem(null);
            setHoveredItem(null);
          }
        }}
        onPointerOver={(e) => { e.stopPropagation(); setHoveredItem(heldItem ? `Place ${heldItem}` : 'Plate'); }}
        onPointerOut={(e) => { e.stopPropagation(); setHoveredItem(null); }}
      >
        <cylinderGeometry args={[1.2, 1.2, 2, 16]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

      {/* Serve Button */}
      <RigidBody type="fixed">
        <mesh 
          position={[3, 1.2, 1]} 
          onClick={(e) => { e.stopPropagation(); serveBurger(); }}
          onPointerOver={(e) => { e.stopPropagation(); setHoveredItem('Serve Burger'); }}
          onPointerOut={(e) => { e.stopPropagation(); setHoveredItem(null); }}
        >
          <boxGeometry args={[1, 0.5, 1]} />
          <meshStandardMaterial color="#10b981" />
        </mesh>
        <Text position={[3, 1.6, 1]} fontSize={0.3} color="white" anchorY="bottom">
          SERVE
        </Text>
      </RigidBody>

      {/* Trash Button */}
      <RigidBody type="fixed">
        <mesh 
          position={[-3, 1.2, 1]} 
          onClick={(e) => { e.stopPropagation(); clearBurger(); }}
          onPointerOver={(e) => { e.stopPropagation(); setHoveredItem('Trash Burger'); }}
          onPointerOut={(e) => { e.stopPropagation(); setHoveredItem(null); }}
        >
          <boxGeometry args={[1, 0.5, 1]} />
          <meshStandardMaterial color="#ef4444" />
        </mesh>
        <Text position={[-3, 1.6, 1]} fontSize={0.3} color="white" anchorY="bottom">
          TRASH
        </Text>
      </RigidBody>

      {/* Order Display */}
      <RigidBody type="fixed">
        <mesh position={[0, 4, -1.4]}>
          <boxGeometry args={[8, 4, 0.2]} />
          <meshStandardMaterial color="#111827" />
        </mesh>
        <Text position={[0, 5.2, -1.2]} fontSize={0.5} color="white">
          CURRENT ORDER:
        </Text>
        <Burger3D ingredients={currentOrder || []} position={[0, 3.5, -1.2]} scale={0.8} />
      </RigidBody>
    </group>
  );
}
