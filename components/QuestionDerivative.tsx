
import React, { useState } from 'react';
import { generateDerivativeQuestions } from '../services/geminiService';
import { Question, Difficulty } from '../types';

const QuestionDerivative: React.FC = () => {
  const [baseQuestion, setBaseQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Question[]>([]);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!baseQuestion.trim()) return;
    setLoading(true);
    setError('');
    try {
      const questions = await generateDerivativeQuestions(baseQuestion, 3);
      setResults(questions);
    } catch (err) {
      setError('衍生失败，请重试');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
          <i className="fas fa-copy text-indigo-500 mr-2"></i>
          同类题型衍生
        </h2>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-2">粘贴原始题目</label>
            <textarea 
              rows={4}
              placeholder="请粘贴你想衍生的原题目..."
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              value={baseQuestion}
              onChange={(e) => setBaseQuestion(e.target.value)}
            />
          </div>

          <button 
            onClick={handleGenerate}
            disabled={loading || !baseQuestion}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-indigo-200 disabled:opacity-50"
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <i className="fas fa-sync fa-spin mr-2"></i>
                正在分析并举一反三...
              </span>
            ) : '生成衍生题目'}
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100 text-sm">
          {error}
        </div>
      )}

      {results.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider ml-1">衍生的相似题目</h3>
          {results.map((q, idx) => (
            <div key={q.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center space-x-2">
                   <span className="w-6 h-6 flex items-center justify-center bg-indigo-600 text-white text-xs font-bold rounded-full">{idx + 1}</span>
                   <span className="text-xs font-bold text-slate-500">{q.type}</span>
                </div>
                <span className="px-2 py-1 bg-slate-100 text-slate-600 text-xs font-bold rounded">{q.difficulty}</span>
              </div>
              <p className="text-slate-800 font-medium mb-4">{q.content}</p>
              
              {q.options && q.options.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-4">
                  {q.options.map((opt, i) => (
                    <div key={i} className="px-3 py-2 border border-slate-100 rounded-lg bg-slate-50 text-sm text-slate-600">
                      {String.fromCharCode(65 + i)}. {opt}
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-4 border-t border-slate-50">
                <details className="cursor-pointer">
                  <summary className="text-sm font-bold text-indigo-600 hover:text-indigo-700 list-none flex items-center">
                    <i className="fas fa-lightbulb mr-2"></i>
                    查看衍生题解析
                  </summary>
                  <div className="mt-4 p-4 bg-indigo-50/50 rounded-xl text-sm space-y-2">
                    <p><span className="font-bold text-slate-800">答案：</span><span className="text-indigo-700 font-bold">{q.answer}</span></p>
                    <p><span className="font-bold text-slate-800">解析：</span><span className="text-slate-600">{q.analysis}</span></p>
                  </div>
                </details>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default QuestionDerivative;
