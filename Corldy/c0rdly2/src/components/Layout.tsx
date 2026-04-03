import { Outlet, Link, useNavigate } from 'react-router-dom';
import { Printer, LogOut, ShieldAlert } from 'lucide-react';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';
import { useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';

export function Layout() {
  const navigate = useNavigate();
  const [user, setUser] = useState(auth.currentUser);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return unsubscribe;
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  const isAdmin = user?.email === 'yuvrajsarathe07@gmail.com';

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <Link to="/" className="flex items-center gap-2">
              <div className="bg-blue-600 p-2 rounded-lg">
                <Printer className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="font-bold text-xl text-gray-900 leading-tight">Grand Printing</h1>
                <p className="text-xs text-gray-500 font-medium">Reliable Solutions</p>
              </div>
            </Link>

            <div className="flex items-center gap-4">
              {isAdmin && (
                <Link to="/admin" className="text-sm font-medium text-blue-600 hover:text-blue-800 flex items-center gap-1 bg-blue-50 px-3 py-1.5 rounded-md">
                  <ShieldAlert className="w-4 h-4" />
                  Admin Panel
                </Link>
              )}
              {user && (
                <div className="flex items-center gap-4">
                  <span className="text-sm text-gray-600 hidden sm:inline-block">{user.email}</span>
                  <button
                    onClick={handleLogout}
                    className="text-gray-500 hover:text-gray-700 p-2 rounded-full hover:bg-gray-100 transition-colors"
                    title="Logout"
                  >
                    <LogOut className="h-5 w-5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>

      <footer className="bg-white border-t border-gray-200 py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm text-gray-500">
            © {new Date().getFullYear()} Grand Printing Reliable Solutions. All rights reserved.
          </p>
          <div className="flex gap-6 text-sm text-gray-500">
            <span>Phone: 8819959931</span>
            <span>Email: grandprintingsolution@gmail.com</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
