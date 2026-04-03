import { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { db } from '../firebase';
import { doc, onSnapshot, setDoc, deleteDoc, updateDoc, collection } from 'firebase/firestore';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Play, UserX } from 'lucide-react';

interface RoomData {
  name: string;
  hostId: string;
  status: string;
}

interface PlayerData {
  id: string;
  displayName: string;
  photoURL: string;
  isDead: boolean;
}

export default function Room({ user }: { user: User }) {
  const { roomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const [room, setRoom] = useState<RoomData | null>(null);
  const [players, setPlayers] = useState<PlayerData[]>([]);

  useEffect(() => {
    if (!roomId) return;

    // Join room logic: create player doc
    const playerRef = doc(db, 'rooms', roomId, 'players', user.uid);
    setDoc(playerRef, {
      displayName: user.displayName || 'Player',
      photoURL: user.photoURL || '',
      hunger: 100,
      thirst: 100,
      money: 0,
      isDead: false
    }).catch(console.error);

    // Listen to room
    const roomRef = doc(db, 'rooms', roomId);
    const unsubRoom = onSnapshot(roomRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data() as RoomData;
        setRoom(data);
        if (data.status === 'playing') {
          navigate(`/game/${roomId}`);
        }
      } else {
        navigate('/lobby'); // Room deleted
      }
    });

    // Listen to players
    const playersRef = collection(db, 'rooms', roomId, 'players');
    const unsubPlayers = onSnapshot(playersRef, (snapshot) => {
      setPlayers(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as PlayerData)));
    });

    return () => {
      unsubRoom();
      unsubPlayers();
      // Leave room on unmount if status is waiting
      if (room?.status === 'waiting') {
        deleteDoc(playerRef).catch(console.error);
      }
    };
  }, [roomId, user, navigate]);

  const handleStartGame = async () => {
    if (!roomId || room?.hostId !== user.uid) return;
    try {
      await updateDoc(doc(db, 'rooms', roomId), { status: 'playing' });
    } catch (error) {
      console.error("Error starting game:", error);
    }
  };

  const handleKick = async (playerId: string) => {
    if (!roomId || room?.hostId !== user.uid) return;
    try {
      await deleteDoc(doc(db, 'rooms', roomId, 'players', playerId));
    } catch (error) {
      console.error("Error kicking player:", error);
    }
  };

  const handleLeave = async () => {
    if (!roomId) return;
    if (room?.hostId === user.uid) {
      await deleteDoc(doc(db, 'rooms', roomId));
    } else {
      await deleteDoc(doc(db, 'rooms', roomId, 'players', user.uid));
    }
    navigate('/lobby');
  };

  if (!room) return <div className="p-8 text-center">Loading room...</div>;

  const isHost = room.hostId === user.uid;

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={handleLeave} className="p-2 bg-zinc-800 rounded-lg hover:bg-zinc-700">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-3xl font-bold">{room.name}</h1>
        <span className="ml-auto bg-orange-600/20 text-orange-500 px-3 py-1 rounded-full text-sm font-medium">
          Waiting for players...
        </span>
      </div>

      <div className="bg-zinc-800 rounded-xl p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Players ({players.length})</h2>
        <div className="space-y-3">
          {players.map(p => (
            <div key={p.id} className="flex items-center justify-between bg-zinc-900 p-3 rounded-lg">
              <div className="flex items-center gap-3">
                <img src={p.photoURL} alt="avatar" className="w-10 h-10 rounded-full bg-zinc-700" />
                <span className="font-medium">{p.displayName}</span>
                {p.id === room.hostId && (
                  <span className="text-xs bg-yellow-500/20 text-yellow-500 px-2 py-1 rounded">Host</span>
                )}
              </div>
              {isHost && p.id !== user.uid && (
                <button 
                  onClick={() => handleKick(p.id)}
                  className="text-red-400 hover:text-red-300 p-2"
                  title="Kick player"
                >
                  <UserX size={20} />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {isHost && (
        <button
          onClick={handleStartGame}
          className="w-full bg-orange-600 hover:bg-orange-500 text-white py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-colors shadow-lg shadow-orange-900/20"
        >
          <Play size={24} />
          Start Game
        </button>
      )}
    </div>
  );
}
