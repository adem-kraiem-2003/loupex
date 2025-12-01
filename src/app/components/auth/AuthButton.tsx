interface AuthButtonProps {
  loading: boolean;
  isSignUp: boolean;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
}

export default function AuthButton({ loading, isSignUp, onClick }: AuthButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      className="w-full bg-black hover:bg-gray-900 text-white font-medium py-3 px-4 rounded-lg transition-all duration-200 transform hover:scale-105 hover:shadow-[0_0_15px_rgba(255,215,0,0.3)] disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {loading ? 'Chargement...' : isSignUp ? 'Créer le compte' : 'Se connecter'}
    </button>
  );
}
