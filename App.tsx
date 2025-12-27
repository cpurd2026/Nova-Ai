
import React, { useState, useEffect } from 'react';
import { AppView, UsageStats } from './types';
import { Layout } from './components/Layout';
import { AssistantView } from './components/AssistantView';
import { CreationHub } from './components/CreationHub';
import { Settings } from './components/Settings';
import { PremiumView } from './components/PremiumView';
import { ChatView } from './components/ChatView';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<AppView>(AppView.ASSISTANT);
  const [usage, setUsage] = useState<UsageStats>(() => JSON.parse(localStorage.getItem('nova_v4') || '{"imageHistory":[],"videoHistory":[],"audioHistory":[],"isPremium":false}'));

  useEffect(() => localStorage.setItem('nova_v4', JSON.stringify(usage)), [usage]);

  const renderContent = () => {
    switch (activeView) {
      case AppView.ASSISTANT: return <AssistantView />;
      case AppView.CHAT: return <ChatView />;
      case AppView.CREATION: return <CreationHub usage={usage} onUpdateUsage={u => setUsage(p => ({...p, ...u}))} onGoPremium={() => setActiveView(AppView.PREMIUM)} />;
      case AppView.SETTINGS: return <Settings />;
      case AppView.PREMIUM: return <PremiumView onUpgrade={() => { setUsage(p => ({...p, isPremium:true})); setActiveView(AppView.ASSISTANT); }} isPremium={usage.isPremium} />;
      default: return <AssistantView />;
    }
  };

  return (
    <Layout activeView={activeView} setActiveView={setActiveView} isPremium={usage.isPremium}>
      {renderContent()}
    </Layout>
  );
};

export default App;
