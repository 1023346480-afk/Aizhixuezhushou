
import React, { useState } from 'react';
import { generateQuestionsFromKnowledge } from '../services/geminiService';
import { Question, QuestionType, Difficulty } from '../types';

const KnowledgeGen: React.FC = () => {
  const [knowledgePoint, setKnowledgePoint] = useState('');
  const [type, setType] = useState<QuestionType>(QuestionType.CHOICE);
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.MEDIUM);
  const [count, setCount] = useState(1);
  const [needsImage, setNeedsImage] = useState(false);
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!knowledgePoint.trim()) return;
    setLoading(true);
    setError('');
    try {
      const result = await generateQuestionsFromKnowledge(knowledgePoint, count, type, difficulty, needsImage);
      setQuestions(result);
    } catch (err) {
      setError('生成失败，请重试');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
          <i className="fas fa-brain text-blue-500 mr-2"></i>
          根据知识点出题
        </h2>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">输入知识点</label>
            <input 
              type="text" 
              placeholder="例如：勾股定理、光合作用、二次函数..."
              className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              value={knowledgePoint}
              onChange={(e) => setKnowledgePoint(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">题目类型</label>
              <select 
                className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={type}
                onChange={(e) => setType(e.target.value as QuestionType)}
              >
                {Object.values(QuestionType).map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-1">难度系数</label>
              <select 
                className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Difficulty)}
              >
                {Object.values(Difficulty).map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium text-slate-600">题目数量</label>
              <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden">
                <button onClick={() => setCount(Math.max(1, count - 1))} className="px-3 py-1 bg-slate-50 hover:bg-slate-100">-</button>
                <span className="px-4 py-1 font-medium">{count}</span>
                <button onClick={() => setCount(Math.min(5, count + 1))} className="px-3 py-1 bg-slate-50 hover:bg-slate-100">+</button>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <input 
                type="checkbox" 
                id="needsImage" 
                checked={needsImage} 
                onChange={(e) => setNeedsImage(e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded"
              />
              <label htmlFor="needsImage" className="text-sm font-medium text-slate-600">生成配图</label>
            </div>
          </div>

          <button 
            onClick={handleGenerate}
            disabled={loading || !knowledgePoint}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-blue-200 disabled:opacity-50 disabled:shadow-none"
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <i className="fas fa-circle-notch fa-spin mr-2"></i>
                正在思考题目...
              </span>
            ) : '立即出题'}
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100 text-sm">
          {error}
        </div>
      )}

      <div className="space-y-4">
        {questions.map((q, idx) => (
          <div key={q.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 group">
            <div className="flex justify-between items-start mb-3">
              <span className="px-2 py-1 bg-blue-50 text-blue-600 text-xs font-bold rounded uppercase">第 {idx + 1} 题 · {q.type}</span>
              <span className={`px-2 py-1 text-xs font-bold rounded ${
                q.difficulty === Difficulty.EASY ? 'bg-green-50 text-green-600' :
                q.difficulty === Difficulty.MEDIUM ? 'bg-orange-50 text-orange-600' : 'bg-red-50 text-red-600'
              }`}>
                {q.difficulty}
              </span>
            </div>
            
            <p className="text-slate-800 font-medium mb-4 leading-relaxed">{q.content}</p>
            
            {q.imageUrl && (
              <div className="mb-4 rounded-xl overflow-hidden border border-slate-100">
                <img src={q.imageUrl} alt="Question Illustration" className="w-full object-cover max-h-64" />
              </div>
            )}

            {q.options && q.options.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-4">
                {q.options.map((opt, i) => (
                  <div key={i} className="px-4 py-2 border border-slate-100 rounded-lg bg-slate-50 text-sm text-slate-700">
                    {String.fromCharCode(65 + i)}. {opt}
                  </div>
                ))}
              </div>
            )}

            <div className="pt-4 border-t border-dashed border-slate-100">
              <details className="cursor-pointer group">
                <summary className="text-sm font-bold text-blue-600 hover:text-blue-700 list-none flex items-center">
                  <i className="fas fa-chevron-down mr-2 transition-transform group-open:rotate-180"></i>
                  查看答案与解析
                </summary>
                <div className="mt-4 p-4 bg-slate-50 rounded-xl space-y-2">
                  <div className="flex items-start">
                    <span className="font-bold text-slate-800 text-sm mr-2 whitespace-nowrap">【参考答案】</span>
                    <span className="text-sm text-slate-700 font-bold text-blue-700">{q.answer}</span>
                  </div>
                  <div className="flex items-start">
                    <span className="font-bold text-slate-800 text-sm mr-2 whitespace-nowrap">【题目解析】</span>
                    <span className="text-sm text-slate-600 leading-relaxed">{q.analysis}</span>
                  </div>
                </div>
              </details>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default KnowledgeGen;
