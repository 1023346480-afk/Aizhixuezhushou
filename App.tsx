
import React, { useState } from 'react';
import { ViewState } from './types';
import KnowledgeGen from './components/KnowledgeGen';
import QuestionDerivative from './components/QuestionDerivative';
import HomeworkGrader from './components/HomeworkGrader';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ViewState>('generator');

  const renderContent = () => {
    switch (activeTab) {
      case 'generator':
        return <KnowledgeGen />;
      case 'derivative':
        return <QuestionDerivative />;
      case 'grader':
        return <HomeworkGrader />;
      default:
        return <KnowledgeGen />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-4 py-3 sticky top-0 z-50 shadow-sm">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="bg-blue-600 p-2 rounded-lg">
              <i className="fas fa-graduation-cap text-white"></i>
            </div>
            <h1 className="text-xl font-bold text-slate-800">AI 智学助手</h1>
          </div>
          <div className="hidden md:flex items-center space-x-1">
             <button 
              onClick={() => setActiveTab('generator')}
              className={`px-4 py-2 rounded-full transition-all ${activeTab === 'generator' ? 'bg-blue-100 text-blue-700 font-medium' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              知识点出题
            </button>
            <button 
              onClick={() => setActiveTab('derivative')}
              className={`px-4 py-2 rounded-full transition-all ${activeTab === 'derivative' ? 'bg-blue-100 text-blue-700 font-medium' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              题目衍生
            </button>
            <button 
              onClick={() => setActiveTab('grader')}
              className={`px-4 py-2 rounded-full transition-all ${activeTab === 'grader' ? 'bg-blue-100 text-blue-700 font-medium' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              作业批改
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-4xl mx-auto w-full p-4 md:p-6 pb-24 md:pb-6">
        {renderContent()}
      </main>

      {/* Bottom Navigation for Mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex justify-around py-2 px-4 shadow-[0_-2px_10px_rgba(0,0,0,0.05)] z-50">
        <button 
          onClick={() => setActiveTab('generator')}
          className={`flex flex-col items-center space-y-1 ${activeTab === 'generator' ? 'text-blue-600' : 'text-slate-400'}`}
        >
          <i className="fas fa-pencil-alt text-lg"></i>
          <span className="text-xs">出题</span>
        </button>
        <button 
          onClick={() => setActiveTab('derivative')}
          className={`flex flex-col items-center space-y-1 ${activeTab === 'derivative' ? 'text-blue-600' : 'text-slate-400'}`}
        >
          <i className="fas fa-copy text-lg"></i>
          <span className="text-xs">衍生</span>
        </button>
        <button 
          onClick={() => setActiveTab('grader')}
          className={`flex flex-col items-center space-y-1 ${activeTab === 'grader' ? 'text-blue-600' : 'text-slate-400'}`}
        >
          <i className="fas fa-camera text-lg"></i>
          <span className="text-xs">批改</span>
        </button>
      </nav>
    </div>
  );
};

export default App;
