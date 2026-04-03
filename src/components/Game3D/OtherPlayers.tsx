import { RigidBody } from '@react-three/rapier';
import { Text } from '@react-three/drei';

export function OtherPlayers({ players, currentUserUid }: { players: any[], currentUserUid: string }) {
  return (
    <group>
      {players.filter(p => p.id !== currentUserUid && p.x !== undefined).map(p => (
        <RigidBody key={p.id} type="kinematicPosition" position={[p.x, p.y, p.z]}>
          <mesh>
            <capsuleGeometry args={[0.5, 1]} />
            <meshStandardMaterial color="#8b5cf6" />
          </mesh>
          <Text position={[0, 1.5, 0]} fontSize={0.3} color="white">
            {p.displayName}
          </Text>
        </RigidBody>
      ))}
    </group>
  );
}
