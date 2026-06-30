import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import { CropDataProvider } from './context/CropDataContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import Header from './components/Navbar/Navbar';
import Home from './pages/Home';
import ResultPage from './pages/ResultPage';
import Weather from './pages/Weather';
import Market from './pages/Market';
import History from './pages/History';
import Profile from './pages/Profile';
import Tips from './pages/Tips';
import Login from './pages/Login';
import Register from './pages/Register';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#2E7D32]/20 border-t-[#2E7D32]" />
      </div>
    );
  }
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
}

function AppRoutes() {
  const location = useLocation();

  return (
    <div className="min-h-screen relative">
      <Header />
      <main className="relative z-10 mx-auto w-full max-w-[1600px] px-4 pb-10 pt-6 sm:px-6 lg:px-8">
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<Home />} />
            <Route path="/scan" element={<Home />} />
            <Route path="/result" element={<ResultPage />} />
            <Route path="/weather" element={<Weather />} />
            <Route path="/market" element={<Market />} />
            <Route path="/tips" element={<Tips />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route 
              path="/history" 
              element={
                <ProtectedRoute>
                  <History />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/profile" 
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              } 
            />
            <Route path="*" element={<Home />} />
          </Routes>
        </AnimatePresence>
      </main>
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <div className="absolute -left-20 top-24 h-80 w-80 rounded-full bg-[#B7E4C7]/35 blur-3xl" />
        <div className="absolute right-0 top-40 h-[30rem] w-[30rem] rounded-full bg-[#CFF5D0]/30 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-[#A3D9A5]/20 blur-3xl" />
      </motion.div>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <CropDataProvider>
          <AuthProvider>
            <BrowserRouter>
              <AppRoutes />
            </BrowserRouter>
          </AuthProvider>
        </CropDataProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
