'use client'

import React, { useState, useEffect, useCallback } from 'react';
import { View, Story } from './types';
import HomeView from './components/HomeView';
import TranslateTool from './components/TranslateTool';
import LibraryView from './components/LibraryView';
import ContributeView from './components/ContributeView';
import HeritageGuide from './components/HeritageGuide';
// Stories now managed via API - see lib/api-client.ts

interface Notification {
  id: string;
  message: string;
  type: 'success' | 'info' | 'error';
}

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>(View.Home);
  const [isDarkMode, setIsDarkMode] = useState(() => localStorage.getItem('theme') === 'dark');
  const [isKeySelected, setIsKeySelected] = useState<boolean | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [stories, setStories] = useState<Story[]>([]);
  const [loadingVault, setLoadingVault] = useState(true);
  
  // Load stories from API on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        const response = await fetch('/api/stories');
        if (response.ok) {
          const data = await response.json();
          // Convert database format to Story format
          const formattedStories = data.map((story: any) => ({
            ...story,
            timestamp: new Date(story.createdAt).getTime(),
            coverImageBase64: story.coverImageUrl,
            audioBase64: story.audioUrl,
            generatedVideoBase64: story.generatedVideoUrl,
            mediaData: story.mediaUrl,
            segments: story.segments.map((seg: any) => ({
              original: seg.original,
              translated: seg.translated,
              illustrationBase64: seg.illustrationUrl,
              audioBase64: seg.audioUrl,
            })),
          }));
          setStories(formattedStories.sort((a: Story, b: Story) => b.timestamp - a.timestamp));
        }
      } catch (e) {
        console.error("Vault retrieval error:", e);
      } finally {
        setLoadingVault(false);
      }
    };
    loadData();
  }, []);

  const addNotification = useCallback((message: string, type: 'success' | 'info' | 'error' = 'success') => {
    const id = Date.now().toString();
    setNotifications(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 5000);
  }, []);

  useEffect(() => {
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  useEffect(() => {
    checkKeyStatus();
    const handleApiKeyError = () => setIsKeySelected(false);
    window.addEventListener('heritage-api-key-error', handleApiKeyError);
    
    const handleNewStory = (e: any) => {
      addNotification(`"${e.detail.title}" has been successfully preserved.`, 'success');
    };
    window.addEventListener('heritage-new-story', handleNewStory);

    return () => {
      window.removeEventListener('heritage-api-key-error', handleApiKeyError);
      window.removeEventListener('heritage-new-story', handleNewStory);
    }
  }, [addNotification]);

  const checkKeyStatus = async () => {
    if (window.aistudio && typeof window.aistudio.hasSelectedApiKey === 'function') {
      const hasKey = await window.aistudio.hasSelectedApiKey();
      setIsKeySelected(hasKey);
    } else {
      setIsKeySelected(true);
    }
  };

  const handleOpenSelectKey = async () => {
    if (window.aistudio && typeof window.aistudio.openSelectKey === 'function') {
      await window.aistudio.openSelectKey();
      setIsKeySelected(true);
    }
  };

  const addStory = async (story: Story) => {
    try {
      // Convert to API format
      const apiStory = {
        ...story,
        coverImageUrl: story.coverImageBase64,
        audioUrl: story.audioBase64,
        generatedVideoUrl: story.generatedVideoBase64,
        mediaUrl: story.mediaData,
        segments: story.segments.map(seg => ({
          original: seg.original,
          translated: seg.translated,
          illustrationUrl: seg.illustrationBase64,
          audioUrl: seg.audioBase64,
        })),
        attachments: story.attachments?.map(att => ({
          name: att.name,
          mimeType: att.mimeType,
          url: att.data ? undefined : att.name, // TODO: Upload attachments first
          size: att.size,
        })),
      };

      const response = await fetch('/api/stories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(apiStory),
      });

      if (response.ok) {
        const savedStory = await response.json();
        // Convert back to frontend format
        const formattedStory: Story = {
          ...savedStory,
          timestamp: new Date(savedStory.createdAt).getTime(),
          coverImageBase64: savedStory.coverImageUrl,
          audioBase64: savedStory.audioUrl,
          generatedVideoBase64: savedStory.generatedVideoUrl,
          mediaData: savedStory.mediaUrl,
          segments: savedStory.segments.map((seg: any) => ({
            original: seg.original,
            translated: seg.translated,
            illustrationBase64: seg.illustrationUrl,
            audioBase64: seg.audioUrl,
          })),
        };
        setStories(prev => [formattedStory, ...prev]);
        setCurrentView(View.Library);
        window.dispatchEvent(new CustomEvent('heritage-new-story', { detail: formattedStory }));
      } else {
        throw new Error('Failed to save story');
      }
    } catch (error) {
      console.error('Error saving story:', error);
      addNotification("Failed to save story. Please try again.", 'error');
    }
  };

  const removeStory = async (id: string) => {
    try {
      const response = await fetch(`/api/stories/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setStories(prev => prev.filter(s => s.id !== id));
        addNotification("Artifact removed from the vault.", 'info');
      } else {
        throw new Error('Failed to delete story');
      }
    } catch (e) {
      addNotification("Could not remove artifact.", 'error');
    }
  };

  const renderView = () => {
    if (loadingVault) return <div className="p-20 text-center font-bold">Waking the Ancestors...</div>;

    switch (currentView) {
      case View.Home: return <HomeView setView={setCurrentView} stories={stories} isDarkMode={isDarkMode} />;
      case View.Translate: return <TranslateTool />;
      case View.Library: return <LibraryView stories={stories} onDelete={removeStory} />;
      case View.Contribute: return <ContributeView onAdd={addStory} />;
      case View.Guide: return <HeritageGuide />;
      default: return <HomeView setView={setCurrentView} stories={stories} isDarkMode={isDarkMode} />;
    }
  };

  if (isKeySelected === false) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-slate-900 text-white p-10 text-center space-y-8">
        <div className="w-24 h-24 bg-amber-600 rounded-[32px] flex items-center justify-center shadow-2xl shadow-amber-600/20 mb-4 animate-bounce">
          <i className="fa-solid fa-key text-4xl"></i>
        </div>
        <div className="max-w-md space-y-4">
          <h1 className="text-4xl font-black">Paid API Key Required</h1>
          <p className="text-slate-300 leading-relaxed text-lg font-medium">
            Advanced archival features require a valid Google Cloud project key.
          </p>
        </div>
        <button onClick={handleOpenSelectKey} className="bg-amber-600 text-white font-black px-12 py-5 rounded-[24px] shadow-2xl hover:bg-amber-500 transition-all text-xl">
          Connect Heritage Core
        </button>
      </div>
    );
  }

  return (
    <div className={`flex h-screen w-screen overflow-hidden font-sans transition-colors duration-300 ${isDarkMode ? 'dark bg-slate-950 text-slate-100' : 'bg-amber-50 text-slate-900'}`}>
      <aside className={`w-72 h-full border-r flex flex-col z-50 transition-colors shrink-0 shadow-lg ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        <div className="flex-1 overflow-y-auto scrollbar-hide flex flex-col">
          <div className="p-8">
            <div className="flex items-center gap-3 mb-10">
              <div className="w-10 h-10 bg-amber-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                <i className="fa-solid fa-feather-pointed text-xl"></i>
              </div>
              <div>
                <h1 className={`text-xl font-bold tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Heritage AI</h1>
                <p className="text-[10px] text-amber-600 uppercase tracking-widest font-black">Digital Archive</p>
              </div>
            </div>

            <nav className="space-y-2">
              <SideNavButton active={currentView === View.Home} onClick={() => setCurrentView(View.Home)} icon="fa-house" label="Home" isDarkMode={isDarkMode} />
              <SideNavButton active={currentView === View.Translate} onClick={() => setCurrentView(View.Translate)} icon="fa-language" label="Dialects" isDarkMode={isDarkMode} />
              <SideNavButton active={currentView === View.Library} onClick={() => setCurrentView(View.Library)} icon="fa-book-bookmark" label="Heritage Vault" isDarkMode={isDarkMode} />
              <SideNavButton active={currentView === View.Guide} onClick={() => setCurrentView(View.Guide)} icon="fa-masks-theater" label="Cultural Guide" isDarkMode={isDarkMode} />
              <div className="pt-8 pb-4">
                <p className={`px-4 text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-500'}`}>Contribute</p>
              </div>
              <SideNavButton active={currentView === View.Contribute} onClick={() => setCurrentView(View.Contribute)} icon="fa-plus-circle" label="Record Story" primary isDarkMode={isDarkMode} />
            </nav>
          </div>
        </div>

        <div className={`p-6 border-t space-y-4 bg-inherit ${isDarkMode ? 'border-slate-800' : 'border-slate-100'}`}>
          <button 
            onClick={() => setIsDarkMode(!isDarkMode)}
            className={`w-full py-3 px-4 rounded-xl flex items-center justify-between text-xs font-black transition-all shadow-sm ${isDarkMode ? 'bg-slate-800 text-amber-400 hover:bg-slate-700' : 'bg-amber-100 text-amber-700 hover:bg-amber-200'}`}
          >
            <span>{isDarkMode ? 'Dark Mode Active' : 'Light Mode Active'}</span>
            <i className={`fa-solid ${isDarkMode ? 'fa-moon' : 'fa-sun'}`}></i>
          </button>
          <div className={`rounded-2xl p-4 flex items-center gap-3 ${isDarkMode ? 'bg-slate-800/50' : 'bg-slate-100'}`}>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-sm ${isDarkMode ? 'bg-slate-700 text-amber-500' : 'bg-amber-600 text-white'}`}>
              <i className="fa-solid fa-user"></i>
            </div>
            <div className="flex-1 min-w-0">
              <p className={`text-xs font-black truncate ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Archivist</p>
              <p className={`text-[10px] uppercase font-black tracking-tight ${isDarkMode ? 'text-slate-500' : 'text-slate-600'}`}>Verified Member</p>
            </div>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col relative overflow-hidden h-full">
        <header className={`h-20 border-b flex items-center justify-between px-10 sticky top-0 z-40 backdrop-blur-md ${isDarkMode ? 'bg-slate-950/80 border-slate-800 text-white' : 'bg-white/80 border-slate-200 text-slate-900'}`}>
           <h2 className={`text-[10px] font-black uppercase tracking-[0.2em] ${isDarkMode ? 'text-slate-500' : 'text-slate-500'}`}>{currentView} Navigator</h2>
           <div className="flex items-center gap-6">
              <div className="flex items-center gap-4 text-slate-400 dark:text-slate-500">
                <button className="hover:text-amber-600 transition-colors"><i className="fa-solid fa-bell"></i></button>
                <button onClick={handleOpenSelectKey} className="hover:text-amber-600 transition-colors"><i className="fa-solid fa-key"></i></button>
              </div>
              <div className={`w-px h-6 ${isDarkMode ? 'bg-slate-800' : 'bg-slate-200'}`}></div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-amber-600 shadow-md"></div>
                <span className={`text-xs font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-200' : 'text-slate-900'}`}>Digital Identity</span>
              </div>
           </div>
        </header>

        <div className="flex-1 overflow-y-auto bg-inherit">
          <div className="max-w-7xl mx-auto h-full">{renderView()}</div>
        </div>

        <div className="fixed bottom-10 right-10 z-[100] flex flex-col gap-4 pointer-events-none">
          {notifications.map(n => (
            <div key={n.id} className="pointer-events-auto animate-notification-slide-in">
              <div className={`px-8 py-5 rounded-[24px] shadow-2xl flex items-center gap-5 border transition-all transform scale-100 hover:scale-105 ${
                isDarkMode 
                  ? 'bg-slate-900 border-slate-800 text-white' 
                  : 'bg-white border-amber-100 text-slate-900'
              }`}>
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-inner ${
                  n.type === 'success' ? 'bg-green-100 text-green-600' : 
                  n.type === 'error' ? 'bg-red-100 text-red-600' :
                  'bg-amber-100 text-amber-600'
                }`}>
                  <i className={`fa-solid ${
                    n.type === 'success' ? 'fa-check-circle' : 
                    n.type === 'error' ? 'fa-triangle-exclamation' :
                    'fa-circle-info'
                  } text-xl`}></i>
                </div>
                <div>
                  <p className="text-sm font-black uppercase tracking-widest">
                    {n.type === 'success' ? 'Story Preserved' : n.type === 'error' ? 'Error' : 'Notification'}
                  </p>
                  <p className={`text-xs font-bold leading-relaxed ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{n.message}</p>
                </div>
                <button onClick={() => setNotifications(prev => prev.filter(notif => notif.id !== n.id))} className="ml-4 p-2 text-slate-300 hover:text-red-500 transition-colors">
                  <i className="fa-solid fa-xmark"></i>
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>

      <style>{`
        @keyframes notification-slide-in {
          0% { transform: translateY(20px) scale(0.9); opacity: 0; }
          100% { transform: translateY(0) scale(1); opacity: 1; }
        }
        .animate-notification-slide-in {
          animation: notification-slide-in 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

interface SideNavButtonProps {
  active: boolean;
  onClick: () => void;
  icon: string;
  label: string;
  primary?: boolean;
  isDarkMode: boolean;
}

const SideNavButton: React.FC<SideNavButtonProps> = ({ active, onClick, icon, label, primary, isDarkMode }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all duration-300 group ${
      primary ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/20 hover:bg-amber-700 hover:scale-[1.02]' :
      active ? (isDarkMode ? 'bg-slate-800 text-amber-500 shadow-sm' : 'bg-amber-100 text-amber-800 shadow-sm') : 
      (isDarkMode ? 'text-slate-400 hover:bg-slate-800 hover:text-white' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900')
    }`}
  >
    <i className={`fa-solid ${icon} ${active || primary ? 'text-lg' : 'text-base opacity-70 group-hover:opacity-100'}`}></i>
    <span className={`text-sm tracking-wide ${active || primary ? 'font-black' : 'font-bold'}`}>{label}</span>
  </button>
);

export default App;
