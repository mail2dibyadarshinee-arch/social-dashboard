import { Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Accounts from './pages/Accounts.jsx';
import TopPosts from './pages/TopPosts.jsx';

export default function App() {
  return (
    <div className="min-h-screen flex bg-base text-ink font-body">
      <Sidebar />
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/accounts" element={<Accounts />} />
        <Route path="/posts" element={<TopPosts />} />
      </Routes>
    </div>
  );
}
