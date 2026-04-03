import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { RigidBody, RapierRigidBody } from '@react-three/rapier';
import { useKeyboardControls } from '@react-three/drei';
import * as THREE from 'three';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../../firebase';

const SPEED = 7;
const direction = new THREE.Vector3();
const frontVector = new THREE.Vector3();
const sideVector = new THREE.Vector3();

export function Player({ roomId, userId }: { roomId: string, userId: string }) {
  const ref = useRef<RapierRigidBody>(null);
  const [, get] = useKeyboardControls();

  // Sync position to Firebase every second
  useEffect(() => {
    const interval = setInterval(() => {
      if (ref.current) {
        const pos = ref.current.translation();
        updateDoc(doc(db, 'rooms', roomId, 'players', userId), {
          x: pos.x, y: pos.y, z: pos.z
        }).catch(() => {});
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [roomId, userId]);

  useFrame((state) => {
    if (!ref.current) return;
    const { forward, backward, left, right, jump } = get();
    const velocity = ref.current.linvel();
    
    frontVector.set(0, 0, Number(backward) - Number(forward));
    sideVector.set(Number(left) - Number(right), 0, 0);
    direction.subVectors(frontVector, sideVector).normalize().multiplyScalar(SPEED).applyEuler(state.camera.rotation);
    
    ref.current.setLinvel({ x: direction.x, y: velocity.y, z: direction.z });
    
    // Attach camera to player
    const pos = ref.current.translation();
    state.camera.position.set(pos.x, pos.y + 0.8, pos.z);

    // Jump
    if (jump && Math.abs(velocity.y) < 0.1) {
      ref.current.setLinvel({ x: velocity.x, y: 5, z: velocity.z });
    }
  });

  return (
    <RigidBody ref={ref} colliders="capsule" mass={1} type="dynamic" position={[0, 2, 5]} enabledRotations={[false, false, false]} canSleep={false}>
      <mesh visible={false}>
        <capsuleGeometry args={[0.5, 1]} />
        <meshBasicMaterial color="red" />
      </mesh>
    </RigidBody>
  );
}
