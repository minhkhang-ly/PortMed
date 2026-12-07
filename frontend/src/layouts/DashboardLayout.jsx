import { Outlet } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';
import ChatbotWidget from '../components/chatbot/ChatbotWidget';
import Header from '../components/layout/Header';

export default function DashboardLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
      <ChatbotWidget />
    </div>
  );
}
