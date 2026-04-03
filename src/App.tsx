import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, db } from './firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import Login from './components/Login';
import Lobby from './components/Lobby';
import Room from './components/Room';
import Game from './components/Game';
import { KeyboardControls } from '@react-three/drei';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        // Ensure user document exists
        const userRef = doc(db, 'users', currentUser.uid);
        const userSnap = await getDoc(userRef);
        if (!userSnap.exists()) {
          await setDoc(userRef, {
            displayName: currentUser.displayName || 'Player',
            photoURL: currentUser.photoURL || ''
          });
        }
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">Loading...</div>;
  }

  return (
    <KeyboardControls map={[
      { name: 'forward', keys: ['ArrowUp', 'KeyW'] },
      { name: 'backward', keys: ['ArrowDown', 'KeyS'] },
      { name: 'left', keys: ['ArrowLeft', 'KeyA'] },
      { name: 'right', keys: ['ArrowRight', 'KeyD'] },
      { name: 'jump', keys: ['Space'] },
    ]}>
      <BrowserRouter>
        <div className="min-h-screen bg-gray-900 text-white font-sans">
          <Routes>
            <Route path="/" element={user ? <Navigate to="/lobby" /> : <Login />} />
            <Route path="/lobby" element={user ? <Lobby user={user} /> : <Navigate to="/" />} />
            <Route path="/room/:roomId" element={user ? <Room user={user} /> : <Navigate to="/" />} />
            <Route path="/game/:roomId" element={user ? <Game user={user} /> : <Navigate to="/" />} />
          </Routes>
        </div>
      </BrowserRouter>
    </KeyboardControls>
  );
}

