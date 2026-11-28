import { Outlet } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';
import ChatbotWidget from '../components/chatbot/ChatbotWidget';

export default function DashboardLayout() {
  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <div className="flex flex-1 flex-col">
        <main className="flex-1 p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
      <ChatbotWidget />
    </div>
  );
}
