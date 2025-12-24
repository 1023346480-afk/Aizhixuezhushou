
import React, { useState, useRef } from 'react';
import { gradeHomeworkImage } from '../services/geminiService';
import { GradingResult } from '../types';

const HomeworkGrader: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GradingResult | null>(null);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setResult(null);
        setError('');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGrade = async () => {
    if (!image) return;
    setLoading(true);
    setError('');
    try {
      const base64Data = image.split(',')[1];
      const res = await gradeHomeworkImage(base64Data);
      setResult(res);
    } catch (err) {
      setError('批改失败，可能是图片不够清晰或网络问题');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setImage(null);
    setResult(null);
    setError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
          <i className="fas fa-camera-retro text-emerald-500 mr-2"></i>
          拍照批改作业
        </h2>

        {!image ? (
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-200 rounded-2xl p-12 flex flex-col items-center justify-center cursor-pointer hover:border-emerald-400 hover:bg-emerald-50 transition-all group"
          >
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4 group-hover:bg-emerald-100 group-hover:text-emerald-600 transition-all">
              <i className="fas fa-cloud-upload-alt text-2xl text-slate-400"></i>
            </div>
            <p className="text-slate-600 font-medium">点击上传或拍摄作业照片</p>
            <p className="text-slate-400 text-xs mt-2">支持 JPG, PNG 格式</p>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*" 
              capture="environment"
              onChange={handleFileChange}
            />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 aspect-video md:aspect-auto md:h-80">
              <img src={image} alt="Homework" className="w-full h-full object-contain" />
              <button 
                onClick={reset}
                className="absolute top-4 right-4 w-10 h-10 bg-black/50 hover:bg-black/70 text-white rounded-full flex items-center justify-center transition-all"
              >
                <i className="fas fa-times"></i>
              </button>
            </div>
            
            {!result && (
              <button 
                onClick={handleGrade}
                disabled={loading}
                className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-emerald-200 disabled:opacity-50"
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <i className="fas fa-microchip fa-spin mr-2"></i>
                    AI 正在分析并批改...
                  </span>
                ) : '开始批改'}
              </button>
            )}
          </div>
        )}
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100 text-sm">
          {error}
        </div>
      )}

      {result && (
        <div className="space-y-6">
          {/* Summary Card */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 overflow-hidden relative">
            <div className="absolute top-0 right-0 w-32 h-32 -mr-8 -mt-8 bg-emerald-500/10 rounded-full flex items-center justify-center rotate-12">
               <span className="text-4xl font-black text-emerald-500/20">SCORE</span>
            </div>
            
            <div className="flex items-center justify-between mb-6">
               <div>
                  <h3 className="text-slate-500 text-sm font-bold uppercase tracking-wider">批改总览</h3>
                  <p className="text-3xl font-black text-slate-800">{result.score} <span className="text-base font-medium text-slate-400">/ 100</span></p>
               </div>
               <div className="text-right">
                  <div className="text-xs font-bold text-slate-400 mb-1">正确率</div>
                  <div className="flex items-center text-emerald-600 font-bold">
                    <span className="text-2xl">{Math.round((result.correctCount / result.totalQuestions) * 100)}</span>
                    <span className="text-sm ml-0.5">%</span>
                  </div>
               </div>
            </div>

            <div className="bg-emerald-50 p-4 rounded-xl">
               <div className="flex items-center mb-2">
                  <i className="fas fa-comment-alt text-emerald-600 mr-2"></i>
                  <span className="font-bold text-emerald-800 text-sm">AI 老师反馈</span>
               </div>
               <p className="text-sm text-emerald-700 leading-relaxed">{result.feedback}</p>
            </div>
          </div>

          {/* Details List */}
          <div className="space-y-3">
             <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider ml-1">详细批改报告</h3>
             {result.details.map((detail, idx) => (
               <div key={idx} className="bg-white p-4 rounded-xl border border-slate-200 flex space-x-4">
                  <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                    detail.isCorrect ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                  }`}>
                    {detail.isCorrect ? <i className="fas fa-check"></i> : <i className="fas fa-times"></i>}
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="flex justify-between">
                       <span className="font-bold text-slate-800">题目 {detail.questionIndex || idx + 1}</span>
                       <span className={`text-xs px-2 py-0.5 rounded font-bold ${detail.isCorrect ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                         {detail.isCorrect ? '答对了' : '需订正'}
                       </span>
                    </div>
                    <div className="text-sm">
                       <p className="text-slate-400">学生回答: <span className="text-slate-700 font-medium">{detail.studentAnswer}</span></p>
                       {!detail.isCorrect && (
                         <div className="mt-2 p-3 bg-slate-50 rounded-lg space-y-1">
                            <p className="text-emerald-600 font-bold">正确答案: {detail.correctAnswer}</p>
                            <p className="text-slate-500 text-xs">批注: {detail.correctionHint}</p>
                         </div>
                       )}
                    </div>
                  </div>
               </div>
             ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default HomeworkGrader;
