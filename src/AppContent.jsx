import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import Navbar from './components/Navbar';

export function PrivateRoute() {
    const { currentUser, authLoading, isAdmin } = useAuth();
    const location = useLocation();

    if (authLoading) {
        return <div className="min-h-screen flex items-center justify-center text-text-muted">Loading...</div>;
    }

    if (!currentUser) {
        return <Navigate to="/login" state={{ from: location }} />;
    }

    if (isAdmin && location.pathname !== '/admin') {
        return <Navigate to="/admin" replace />;
    }

    return (
        <>
            <Navbar />
            <main className="pt-24 pb-12 min-h-screen bg-background overflow-x-hidden">
                <div className="max-w-7xl mx-auto px-4">
                    <Outlet />
                </div>
            </main>
        </>
    );
}

export function AdminRoute() {
    const { currentUser, isAdmin, authLoading } = useAuth();
    const location = useLocation();

    if (authLoading) {
        return <div className="min-h-screen flex items-center justify-center text-text-muted">Loading...</div>;
    }

    if (!currentUser) {
        return <Navigate to="/admin-login" state={{ from: location }} />;
    }

    return isAdmin ? <Outlet /> : <Navigate to="/" replace />;
}
