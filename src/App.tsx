// ============================================================
// src/App.tsx — v3: 14/14 use case
// ============================================================
import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LoginPage }      from '@/components/pages/LoginPage';
import { RegisterPage }   from '@/components/pages/RegisterPage';
import { DashboardPage }  from '@/components/pages/DashboardPage';
import { EventsPage }     from '@/components/pages/EventsPage';
import { ClubsPage }      from '@/components/pages/ClubsPage';
import { ProfilePage }    from '@/components/pages/ProfilePage';
import { AttendancePage } from '@/components/pages/AttendancePage';
import { ReportsPage }    from '@/components/pages/ReportsPage';
import { AdminPage }      from '@/components/pages/AdminPage';
import { ProtectedRoute } from '@/components/molecules';
import { useAuthStore }   from '@/store/authStore';

function App() {
  const setLoading = useAuthStore(s => s.setLoading);
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 200);
    return () => clearTimeout(t);
  }, [setLoading]);

  const P = ({ children }: { children: React.ReactNode }) =>
    <ProtectedRoute>{children}</ProtectedRoute>;

  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/login"    element={<LoginPage/>}/>
        <Route path="/register" element={<RegisterPage/>}/>

        {/* Protected */}
        <Route path="/dashboard"  element={<P><DashboardPage/></P>}/>
        <Route path="/events"     element={<P><EventsPage/></P>}/>
        <Route path="/clubs"      element={<P><ClubsPage/></P>}/>
        <Route path="/profile"    element={<P><ProfilePage/></P>}/>
        <Route path="/attendance" element={<P><AttendancePage/></P>}/>
        <Route path="/reports"    element={<P><ReportsPage/></P>}/>
        <Route path="/admin"      element={<P><AdminPage/></P>}/>

        <Route path="*" element={<Navigate to="/dashboard" replace/>}/>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
