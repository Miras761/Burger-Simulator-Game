import { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { db, logout } from '../firebase';
import { collection, onSnapshot, addDoc, serverTimestamp, query, orderBy } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { LogOut, Plus, Users } from 'lucide-react';

interface RoomData {
  id: string;
  name: string;
  hostId: string;
  status: string;
  customersServed: number;
}

export default function Lobby({ user }: { user: User }) {
  const [rooms, setRooms] = useState<RoomData[]>([]);
  const [newRoomName, setNewRoomName] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const q = query(collection(db, 'rooms'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const roomsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as RoomData[];
      setRooms(roomsData);
    });
    return () => unsubscribe();
  }, []);

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoomName.trim()) return;

    try {
      const docRef = await addDoc(collection(db, 'rooms'), {
        name: newRoomName,
        hostId: user.uid,
        status: 'waiting',
        customersServed: 0,
        currentOrder: [],
        createdAt: serverTimestamp()
      });
      navigate(`/room/${docRef.id}`);
    } catch (error) {
      console.error("Error creating room:", error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-orange-500">Mall Food Court</h1>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <img src={user.photoURL || ''} alt="avatar" className="w-8 h-8 rounded-full" />
            <span className="font-medium">{user.displayName}</span>
          </div>
          <button onClick={logout} className="p-2 bg-zinc-800 rounded-lg hover:bg-zinc-700 transition-colors">
            <LogOut size={20} />
          </button>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-1">
          <div className="bg-zinc-800 p-6 rounded-xl">
            <h2 className="text-xl font-semibold mb-4">Create Server</h2>
            <form onSubmit={handleCreateRoom} className="flex flex-col gap-4">
              <input
                type="text"
                placeholder="Server Name"
                value={newRoomName}
                onChange={(e) => setNewRoomName(e.target.value)}
                className="bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-2 focus:outline-none focus:border-orange-500"
                maxLength={20}
              />
              <button
                type="submit"
                disabled={!newRoomName.trim()}
                className="bg-orange-600 text-white py-2 rounded-lg font-medium flex items-center justify-center gap-2 hover:bg-orange-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Plus size={20} />
                Create & Join
              </button>
            </form>
          </div>
        </div>

        <div className="md:col-span-2">
          <div className="bg-zinc-800 p-6 rounded-xl min-h-[400px]">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Users size={24} className="text-orange-500" />
              Active Servers
            </h2>
            
            {rooms.length === 0 ? (
              <div className="text-center text-zinc-500 py-12">
                No active servers. Create one to start!
              </div>
            ) : (
              <div className="space-y-3">
                {rooms.map(room => (
                  <div key={room.id} className="bg-zinc-900 p-4 rounded-lg flex justify-between items-center border border-zinc-700">
                    <div>
                      <h3 className="font-medium text-lg">{room.name}</h3>
                      <p className="text-sm text-zinc-400">Status: {room.status}</p>
                    </div>
                    <button
                      onClick={() => navigate(`/room/${room.id}`)}
                      className="bg-zinc-700 hover:bg-zinc-600 px-4 py-2 rounded-lg font-medium transition-colors"
                    >
                      Join
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
