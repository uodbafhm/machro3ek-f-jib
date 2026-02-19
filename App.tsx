
import React, { useState } from 'react';
import { generateBusinessIdeas } from './geminiService';
import { BusinessIdea, IdeationRequest } from './types';
import IdeaCard from './components/IdeaCard';
import Hero from './components/Hero';
import LoadingSpinner from './components/LoadingSpinner';

const App: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [ideas, setIdeas] = useState<BusinessIdea[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<IdeationRequest>({
    sector: '',
    budgetRange: '',
    targetCity: ''
  });

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const results = await generateBusinessIdeas(form);
      setIdeas(results);
      // Scroll to top of results
      window.scrollTo({ top: 400, behavior: 'smooth' });
    } catch (err) {
      setError('حدث خطأ أثناء توليد الأفكار. يرجى المحاولة مرة أخرى.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Hero />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 relative z-10 pb-20">
        <section className="glass rounded-2xl shadow-xl p-6 md:p-10 mb-12 no-print">
          <form onSubmit={handleGenerate} className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">القطاع المفضل</label>
              <input 
                type="text" 
                placeholder="مثلاً: التكنولوجيا، الأكل، الطاقة..."
                className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all"
                value={form.sector}
                onChange={(e) => setForm({...form, sector: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">الميزانية (درهم)</label>
              <select 
                className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none"
                value={form.budgetRange}
                onChange={(e) => setForm({...form, budgetRange: e.target.value})}
              >
                <option value="">أي ميزانية</option>
                <option value="أقل من 6,000">أقل من 6,000 درهم</option>
                <option value="أقل من 14,000">أقل من 14,000 درهم</option>
                <option value="أقل من 20,000">أقل من 20,000 درهم</option>
                <option value="أقل من 40,000">أقل من 40,000 درهم</option>
                <option value="60,000 - 120,000">60,000 - 120,000 درهم</option>
                <option value="200,000 - 400,000">200,000 - 400,000 درهم</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">المدينة المستهدفة</label>
              <input 
                type="text" 
                placeholder="مثلاً: الدار البيضاء، طنجة..."
                className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none"
                value={form.targetCity}
                onChange={(e) => setForm({...form, targetCity: e.target.value})}
              />
            </div>
            <button 
              type="submit"
              disabled={loading}
              className="gradient-bg text-white font-bold py-3 px-6 rounded-lg shadow-lg hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? <LoadingSpinner size="sm" /> : 'توليد أفكار مشاريع'}
            </button>
          </form>
        </section>

        {error && (
          <div className="bg-red-50 border-r-4 border-red-500 p-4 mb-8 text-red-700 font-medium rounded-l-lg no-print">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <LoadingSpinner size="lg" />
            <p className="mt-4 text-slate-600 font-medium animate-pulse">نحلل السوق المغربي لنقترح لك الأفضل...</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {ideas.map((idea, idx) => (
                <IdeaCard key={idx} idea={idea} />
              ))}
            </div>
            {ideas.length > 0 && (
              <div className="mt-12 text-center no-print">
                <button 
                  onClick={() => handleGenerate()}
                  className="px-10 py-4 bg-white border-2 border-emerald-600 text-emerald-600 font-black rounded-full hover:bg-emerald-50 transition-all shadow-md flex items-center gap-3 mx-auto"
                >
                  🔄 توليد 5 أفكار جديدة (Refresh)
                </button>
              </div>
            )}
          </>
        )}

        {!loading && ideas.length === 0 && !error && (
          <div className="text-center py-20 no-print">
            <div className="text-6xl mb-4">💡</div>
            <h3 className="text-xl font-bold text-slate-800">ابدأ رحلتك الريادية الآن</h3>
            <p className="text-slate-500 mt-2">أدخل تفضيلاتك أعلاه وسيقوم خبيرنا الاصطناعي بتوليد 5 أفكار مشاريع مبتكرة لك.</p>
          </div>
        )}
      </main>

      <footer className="bg-slate-900 text-slate-400 py-8 text-center border-t border-slate-800 no-print">
        <p>© 2024 Morocco Business Ideator AI - للابتكار والمقاولة بالمغرب</p>
      </footer>
    </div>
  );
};

export default App;
