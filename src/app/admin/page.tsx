'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { InterviewsSection } from './_components/InterviewsSection';
import { PromptSection } from './_components/PromptSection';
import { IconInterviews, IconPrompt, IconLogout } from './_components/icons';

type Section = 'interviews' | 'prompt';

const NAV_ITEMS: { id: Section; label: string; icon: React.ReactNode }[] = [
  { id: 'interviews', label: 'Interviews', icon: <IconInterviews /> },
  { id: 'prompt', label: 'Prompt', icon: <IconPrompt /> },
];

export default function AdminPage() {
  const router = useRouter();
  const [active, setActive] = useState<Section>('interviews');

  async function handleLogout() {
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/logout`, {
      method: 'POST',
      credentials: 'include',
    });
    router.replace('/admin/login');
  }

  return (
    <div className="h-screen overflow-hidden bg-zinc-950 flex">

      {/* Sidebar */}
      <aside className="w-56 shrink-0 bg-zinc-900 border-r border-zinc-800 flex flex-col">
        <div className="px-5 py-6 border-b border-zinc-800">
          <p className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">Admin Panel</p>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => setActive(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left ${
                active === item.id
                  ? 'bg-zinc-800 text-zinc-100'
                  : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50'
              }`}
            >
              <span className={active === item.id ? 'text-green-400' : 'text-zinc-600'}>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="px-3 py-4 border-t border-zinc-800">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50 transition-colors"
          >
            <span className="text-zinc-600"><IconLogout /></span>
            Sign out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-hidden flex justify-center">
        {active === 'interviews' && <InterviewsSection />}
        {active === 'prompt' && <PromptSection />}
      </main>
    </div>
  );
}
