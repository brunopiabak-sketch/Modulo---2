import { Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import SiteLayout from './components/SiteLayout';
import DashboardPage from './pages/DashboardPage';
import EditPostPage from './pages/EditPostPage';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import NewPostPage from './pages/NewPostPage';
import NotFoundPage from './pages/NotFoundPage';
import PostPage from './pages/PostPage';

export default function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<HomePage />} />
        <Route path="posts/:id" element={<PostPage />} />
        <Route path="login" element={<LoginPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="painel" element={<DashboardPage />} />
          <Route path="painel/novo" element={<NewPostPage />} />
          <Route path="painel/editar/:id" element={<EditPostPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
