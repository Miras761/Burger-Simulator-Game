import { loginWithGoogle } from '../firebase';
import { ChefHat } from 'lucide-react';

export default function Login() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-900 text-white">
      <div className="bg-zinc-800 p-8 rounded-2xl shadow-xl flex flex-col items-center max-w-md w-full text-center">
        <ChefHat size={64} className="text-orange-500 mb-6" />
        <h1 className="text-3xl font-bold mb-2">Burger Simulator</h1>
        <p className="text-zinc-400 mb-8">Cook burgers, serve customers, don't die of hunger!</p>
        
        <button
          onClick={loginWithGoogle}
          className="w-full bg-white text-black py-3 px-4 rounded-lg font-semibold flex items-center justify-center gap-3 hover:bg-zinc-200 transition-colors"
        >
          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-6 h-6" />
          Sign in with Google
        </button>
      </div>
    </div>
  );
}
