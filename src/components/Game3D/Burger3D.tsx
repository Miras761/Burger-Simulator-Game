import React from 'react';

export const Ingredient3D = ({ type, position }: { type: string, position: [number, number, number] }) => {
  switch (type) {
    case 'bun_bottom':
      return (
        <mesh position={position}>
          <cylinderGeometry args={[0.8, 0.8, 0.2, 32]} />
          <meshStandardMaterial color="#d97706" roughness={0.8} />
        </mesh>
      );
    case 'patty':
      return (
        <mesh position={position}>
          <cylinderGeometry args={[0.75, 0.75, 0.15, 32]} />
          <meshStandardMaterial color="#44403c" roughness={0.9} />
        </mesh>
      );
    case 'cheese':
      return (
        <mesh position={position}>
          <boxGeometry args={[0.9, 0.05, 0.9]} />
          <meshStandardMaterial color="#facc15" roughness={0.4} />
        </mesh>
      );
    case 'tomato':
      return (
        <mesh position={position}>
          <cylinderGeometry args={[0.7, 0.7, 0.1, 32]} />
          <meshStandardMaterial color="#ef4444" roughness={0.3} />
        </mesh>
      );
    case 'lettuce':
      return (
        <mesh position={position}>
          <cylinderGeometry args={[0.85, 0.85, 0.08, 16]} />
          <meshStandardMaterial color="#22c55e" roughness={0.7} />
        </mesh>
      );
    case 'bun_top':
      return (
        <mesh position={position}>
          <sphereGeometry args={[0.8, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.8} />
        </mesh>
      );
    default:
      return null;
  }
};

export const Burger3D = ({ ingredients, scale = 1, position = [0,0,0] }: { ingredients: string[], scale?: number, position?: [number, number, number] }) => {
  let currentY = 0;
  const heights: Record<string, number> = {
    bun_bottom: 0.2,
    patty: 0.15,
    cheese: 0.05,
    tomato: 0.1,
    lettuce: 0.08,
    bun_top: 0.8
  };

  return (
    <group scale={scale} position={position}>
      {ingredients.map((ing, idx) => {
        const h = heights[ing] || 0.2;
        const yPos = currentY + h / 2;
        currentY += h;
        const actualY = ing === 'bun_top' ? currentY - h : yPos;
        
        return <Ingredient3D key={idx} type={ing} position={[0, actualY, 0]} />;
      })}
    </group>
  );
};
