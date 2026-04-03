import { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { db } from '../firebase';
import { doc, onSnapshot, updateDoc, increment, collection } from 'firebase/firestore';
import { useNavigate, useParams } from 'react-router-dom';
import { Droplets, Flame, Coins } from 'lucide-react';
import { Canvas } from '@react-three/fiber';
import { PointerLockControls } from '@react-three/drei';
import { Physics } from '@react-three/rapier';

import { useGameStore } from '../store';
import { Player } from './Game3D/Player';
import { Mall } from './Game3D/Mall';
import { Kitchen } from './Game3D/Kitchen';
import { Shop } from './Game3D/Shop';
import { OtherPlayers } from './Game3D/OtherPlayers';

interface RoomData {
  status: string;
  customersServed: number;
  currentOrder: string[];
  hostId: string;
}

interface PlayerData {
  id: string;
  displayName: string;
  hunger: number;
  thirst: number;
  money: number;
  isDead: boolean;
  x?: number;
  y?: number;
  z?: number;
}

const generateOrder = () => {
  const order = ['bun_bottom'];
  const numFillings = Math.floor(Math.random() * 3) + 1; // 1 to 3 fillings
  const fillings = ['patty', 'cheese', 'tomato', 'lettuce'];
  for (let i = 0; i < numFillings; i++) {
    order.push(fillings[Math.floor(Math.random() * fillings.length)]);
  }
  order.push('bun_top');
  return order;
};

export default function Game({ user }: { user: User }) {
  const { roomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const [room, setRoom] = useState<RoomData | null>(null);
  const [players, setPlayers] = useState<PlayerData[]>([]);
  const [buildingBurger, setBuildingBurger] = useState<string[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const { heldItem, hoveredItem } = useGameStore();

  useEffect(() => {
    if (!roomId) return;

    const roomRef = doc(db, 'rooms', roomId);
    const unsubRoom = onSnapshot(roomRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data() as RoomData;
        setRoom(data);
        if (data.status === 'playing' && data.currentOrder.length === 0 && data.hostId === user.uid) {
          updateDoc(roomRef, { currentOrder: generateOrder() });
        }
      } else {
        navigate('/lobby');
      }
    });

    const playersRef = collection(db, 'rooms', roomId, 'players');
    const unsubPlayers = onSnapshot(playersRef, (snapshot) => {
      setPlayers(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as PlayerData)));
    });

    return () => {
      unsubRoom();
      unsubPlayers();
    };
  }, [roomId, user, navigate]);

  const player = players.find(p => p.id === user.uid);

  // Deplete hunger/thirst loop
  useEffect(() => {
    if (!roomId || !player || player.isDead || room?.status !== 'playing') return;

    const interval = setInterval(() => {
      const newHunger = Math.max(0, player.hunger - 2);
      const newThirst = Math.max(0, player.thirst - 3);
      const isDead = newHunger === 0 || newThirst === 0;

      updateDoc(doc(db, 'rooms', roomId, 'players', user.uid), {
        hunger: newHunger,
        thirst: newThirst,
        isDead
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [roomId, player?.hunger, player?.thirst, player?.isDead, room?.status, user.uid]);

  const addIngredient = (ing: string) => {
    setBuildingBurger(prev => [...prev, ing]);
  };

  const clearBurger = () => setBuildingBurger([]);

  const serveBurger = async () => {
    if (!roomId || !room || !player) return;
    
    const isCorrect = JSON.stringify(buildingBurger) === JSON.stringify(room.currentOrder);
    if (isCorrect) {
      const newServed = room.customersServed + 1;
      const newStatus = newServed >= 100 ? 'finished' : 'playing';
      
      await updateDoc(doc(db, 'rooms', roomId), {
        customersServed: newServed,
        currentOrder: generateOrder(),
        status: newStatus
      });

      await updateDoc(doc(db, 'rooms', roomId, 'players', user.uid), {
        money: increment(10)
      });
      
      setBuildingBurger([]);
    } else {
      setBuildingBurger([]);
    }
  };

  const buyItem = async (type: 'food' | 'water') => {
    if (!roomId || !player || player.money < 5) return;
    
    const updates: any = { money: increment(-5) };
    if (type === 'food') updates.hunger = Math.min(100, player.hunger + 30);
    if (type === 'water') updates.thirst = Math.min(100, player.thirst + 30);

    await updateDoc(doc(db, 'rooms', roomId, 'players', user.uid), updates);
  };

  if (!room || !player) return <div className="p-8 text-center">Loading game...</div>;

  if (room.status === 'finished') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-green-900 text-white p-6 text-center">
        <h1 className="text-5xl font-bold mb-4">You Won!</h1>
        <p className="text-xl mb-8">Successfully served 100 customers.</p>
        <button onClick={() => navigate('/lobby')} className="bg-white text-green-900 px-6 py-3 rounded-lg font-bold">
          Return to Mall
        </button>
      </div>
    );
  }

  if (player.isDead) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-red-900 text-white p-6 text-center">
        <h1 className="text-5xl font-bold mb-4">You Died!</h1>
        <p className="text-xl mb-8">You passed out from hunger or thirst.</p>
        <button onClick={() => navigate('/lobby')} className="bg-white text-red-900 px-6 py-3 rounded-lg font-bold">
          Return to Mall
        </button>
      </div>
    );
  }

  return (
    <div className="w-full h-screen relative bg-black overflow-hidden">
      
      {/* UI Overlay */}
      <div className="absolute top-0 left-0 w-full p-4 flex justify-between items-start z-10 pointer-events-none">
        <div className="text-orange-500 font-bold text-2xl drop-shadow-md">
          Served: {room.customersServed} / 100
        </div>
        <div className="flex items-center gap-6 bg-zinc-900/80 p-4 rounded-xl border border-zinc-700">
          <div className="flex items-center gap-2 text-red-400">
            <Flame size={24} />
            <div className="w-32 h-4 bg-zinc-800 rounded-full overflow-hidden">
              <div className="h-full bg-red-500 transition-all" style={{ width: `${player.hunger}%` }} />
            </div>
          </div>
          <div className="flex items-center gap-2 text-blue-400">
            <Droplets size={24} />
            <div className="w-32 h-4 bg-zinc-800 rounded-full overflow-hidden">
              <div className="h-full bg-blue-500 transition-all" style={{ width: `${player.thirst}%` }} />
            </div>
          </div>
          <div className="flex items-center gap-2 text-yellow-400 font-bold text-xl">
            <Coins size={24} />
            ${player.money}
          </div>
        </div>
      </div>

      {/* Crosshair */}
      <div className="absolute top-1/2 left-1/2 w-2 h-2 bg-white rounded-full -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none mix-blend-difference" />
      
      {/* Hover Info */}
      {hoveredItem && (
        <div className="absolute top-1/2 left-1/2 mt-8 -translate-x-1/2 text-white font-bold text-2xl z-10 pointer-events-none drop-shadow-lg">
          {hoveredItem}
        </div>
      )}

      {/* Held Item Info */}
      {heldItem && (
        <div className="absolute bottom-8 right-8 bg-zinc-900/80 p-6 rounded-xl text-white z-10 pointer-events-none border border-zinc-700">
          <h3 className="font-bold text-zinc-400 mb-2 text-lg">Holding:</h3>
          <div className="text-3xl font-bold text-orange-400 capitalize">{heldItem.replace('_', ' ')}</div>
        </div>
      )}

      {/* Click to play overlay */}
      {!isPlaying && (
        <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-20">
          <div className="text-center text-white bg-zinc-900 p-8 rounded-2xl border border-zinc-700 max-w-md">
            <h2 className="text-4xl font-bold mb-6 text-orange-500">Click to Play</h2>
            <div className="space-y-2 text-lg text-zinc-300 mb-6">
              <p><strong>WASD</strong> to move</p>
              <p><strong>Space</strong> to jump</p>
              <p><strong>Mouse</strong> to look around</p>
              <p><strong>Left Click</strong> to interact / grab items</p>
            </div>
            <div className="text-sm text-yellow-500 bg-yellow-500/10 p-4 rounded-lg border border-yellow-500/20">
              <strong>Note:</strong> If the camera doesn't move when you click, please open the app in a <strong>New Tab</strong> (using the button in the top right of AI Studio) to enable 3D controls.
            </div>
          </div>
        </div>
      )}

      <Canvas>
        <Physics>
          <Player roomId={roomId!} userId={user.uid} />
          <Mall />
          <Kitchen 
            buildingBurger={buildingBurger} 
            addIngredient={addIngredient} 
            serveBurger={serveBurger} 
            clearBurger={clearBurger} 
            currentOrder={room.currentOrder} 
          />
          <Shop buyItem={buyItem} />
          <OtherPlayers players={players} currentUserUid={user.uid} />
        </Physics>
        <PointerLockControls onLock={() => setIsPlaying(true)} onUnlock={() => setIsPlaying(false)} />
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 20, 10]} intensity={1} castShadow />
      </Canvas>
    </div>
  );
}
