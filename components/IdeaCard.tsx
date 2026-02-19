
import React, { useState } from 'react';
import { BusinessIdea, FullBusinessPlan } from '../types';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { generateFullPlan } from '../geminiService';

interface IdeaCardProps {
  idea: BusinessIdea;
}

const IdeaCard: React.FC<IdeaCardProps> = ({ idea }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const getCompetitionColor = (level: string) => {
    switch(level) {
      case 'ضعيف': return 'bg-green-100 text-green-700';
      case 'متوسط': return 'bg-yellow-100 text-yellow-700';
      case 'قوي': return 'bg-red-100 text-red-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  const exportFullDetailedPDF = async () => {
    setIsExporting(true);
    try {
      const plan: FullBusinessPlan = await generateFullPlan(idea);
      
      const pdf = new jsPDF('p', 'mm', 'a4');
      const container = document.createElement('div');
      container.dir = 'rtl';
      container.style.width = '700px';
      container.style.padding = '0';
      container.style.fontFamily = "'Cairo', sans-serif";
      container.style.color = '#1e293b';

      const renderPage = async (title: string, contentHtml: string, pageNum: number) => {
        container.innerHTML = `
          <div style="padding: 60px; min-height: 1000px; background: white; position: relative;">
            <div style="border-bottom: 3px solid #059669; padding-bottom: 10px; margin-bottom: 30px; display: flex; justify-content: space-between; align-items: center;">
              <h1 style="font-size: 24px; color: #0f172a; margin: 0;">${title}</h1>
              <span style="color: #64748b; font-size: 12px;">مشروع: ${idea.projectName}</span>
            </div>
            <div style="font-size: 14px; line-height: 1.8; color: #334155;">
              ${contentHtml}
            </div>
            <div style="position: absolute; bottom: 40px; left: 60px; right: 60px; border-top: 1px solid #e2e8f0; padding-top: 10px; display: flex; justify-content: space-between; font-size: 10px; color: #94a3b8;">
              <span>Morocco Business Ideator AI - دراسة جدوى</span>
              <span>صفحة ${pageNum}</span>
            </div>
          </div>
        `;
        document.body.appendChild(container);
        const canvas = await html2canvas(container, { scale: 2 });
        const imgData = canvas.toDataURL('image/png');
        if (pageNum > 1) pdf.addPage();
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        document.body.removeChild(container);
      };

      // Page 1: Executive Summary
      await renderPage("1. الملخص التنفيذي", `
        <div style="background: #f0fdf4; padding: 20px; border-radius: 15px; margin-bottom: 30px;">
          <h2 style="color: #065f46; font-size: 18px; margin-top: 0;">رؤية المشروع</h2>
          <p>${plan.executiveSummary}</p>
        </div>
        <h3 style="color: #0f172a;">تفاصيل أساسية:</h3>
        <p><strong>القطاع:</strong> ${idea.bestCity}</p>
        <p><strong>الموقع المقترح:</strong> ${idea.bestCity}</p>
        <p><strong>رأس المال المطلوب:</strong> ${idea.capital}</p>
        <p><strong>المنافسة الحالية:</strong> ${idea.competition}</p>
      `, 1);

      // Page 2: Market Analysis
      await renderPage("2. تحليل السوق المغربي", `
        <h3 style="color: #059669;">الاتجاهات الحالية (Trends):</h3>
        <ul>${plan.marketAnalysis.trends.map(t => `<li>${t}</li>`).join('')}</ul>
        <h3 style="color: #059669;">المنافسة:</h3>
        <p>${plan.marketAnalysis.competitors}</p>
        <h3 style="color: #059669;">تحليل SWOT:</h3>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
          <div style="background: #f8fafc; padding: 10px; border-radius: 8px;"><strong>نقاط القوة:</strong> <ul>${plan.marketAnalysis.swot.strengths.map(s => `<li>${s}</li>`).join('')}</ul></div>
          <div style="background: #fffbeb; padding: 10px; border-radius: 8px;"><strong>نقاط الضعف:</strong> <ul>${plan.marketAnalysis.swot.weaknesses.map(s => `<li>${s}</li>`).join('')}</ul></div>
          <div style="background: #f0fdfa; padding: 10px; border-radius: 8px;"><strong>الفرص:</strong> <ul>${plan.marketAnalysis.swot.opportunities.map(s => `<li>${s}</li>`).join('')}</ul></div>
          <div style="background: #fef2f2; padding: 10px; border-radius: 8px;"><strong>التهديدات:</strong> <ul>${plan.marketAnalysis.swot.threats.map(s => `<li>${s}</li>`).join('')}</ul></div>
        </div>
      `, 2);

      // Page 3: Marketing Strategy
      await renderPage("3. استراتيجية التسويق والمبيعات", `
        <h3 style="color: #059669;">قنوات التسويق المقترحة:</h3>
        <ul>${plan.marketingStrategy.channels.map(c => `<li>${c}</li>`).join('')}</ul>
        <h3 style="color: #059669;">سياسة التسعير:</h3>
        <p>${plan.marketingStrategy.pricing}</p>
        <div style="background: #f1f5f9; padding: 20px; border-radius: 12px; border-right: 5px solid #059669;">
          <h4 style="margin-top: 0;">Sales Pitch (عرض المبيعات):</h4>
          <p style="font-style: italic;">"${plan.marketingStrategy.salesPitch}"</p>
        </div>
      `, 3);

      // Page 4: Operational Plan
      await renderPage("4. الخطة التشغيلية (90 يوم)", `
        <h3 style="color: #059669;">المعدات والاحتياجات:</h3>
        <ul>${plan.operationalPlan.equipment.map(e => `<li>${e}</li>`).join('')}</ul>
        <h3 style="color: #059669;">الجدول الزمني للإطلاق:</h3>
        <div style="border-right: 2px solid #cbd5e1; padding-right: 15px;">
          <p><strong>الشهر الأول:</strong> ${plan.operationalPlan.timeline90Days.month1}</p>
          <p><strong>الشهر الثاني:</strong> ${plan.operationalPlan.timeline90Days.month2}</p>
          <p><strong>الشهر الثالث:</strong> ${plan.operationalPlan.timeline90Days.month3}</p>
        </div>
        <h3 style="color: #059669;">الهيكل القانوني المقترح:</h3>
        <p>${plan.operationalPlan.legalStructure}</p>
      `, 4);

      // Page 5: Financial Projections
      await renderPage("5. التوقعات المالية والمخاطر", `
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
          <div style="background: #f0f9ff; padding: 15px; border-radius: 10px;"><strong>الاستثمار الأولي:</strong><br/>${plan.financialProjections.initialInvestment}</div>
          <div style="background: #f8fafc; padding: 15px; border-radius: 10px;"><strong>المصاريف الشهرية:</strong><br/>${plan.financialProjections.monthlyExpenses}</div>
          <div style="background: #ecfdf5; padding: 15px; border-radius: 10px;"><strong>الأرباح المتوقعة:</strong><br/>${plan.financialProjections.expectedRevenue}</div>
          <div style="background: #fff7ed; padding: 15px; border-radius: 10px;"><strong>نقطة التعادل (Break-even):</strong><br/>${plan.financialProjections.breakEven}</div>
        </div>
        <h3 style="color: #991b1b; margin-top: 40px;">إدارة المخاطر:</h3>
        <p>${idea.risks}</p>
        <h3 style="color: #059669;">اللمسة الإبداعية (Unique Selling Point):</h3>
        <p>${idea.creativeAngle}</p>
      `, 5);

      pdf.save(`دراسة_مشروع_${idea.projectName.replace(/\s+/g, '_')}.pdf`);
    } catch (error) {
      console.error("Advanced PDF Export failed", error);
      alert("حدث خطأ أثناء توليد الدراسة المعمقة. يرجى المحاولة مرة أخرى.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <>
      <div className="bg-white rounded-2xl shadow-md overflow-hidden border border-slate-100 flex flex-col h-full card-hover">
        <div className="p-6 flex-grow">
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-xl font-bold text-slate-900">{idea.projectName}</h3>
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${getCompetitionColor(idea.competition)}`}>
              {idea.competition}
            </span>
          </div>
          
          <p className="text-slate-600 text-sm mb-6 leading-relaxed line-clamp-3">
            {idea.description}
          </p>

          <div className="space-y-3">
            <DetailItem icon="📍" label="المدينة" content={idea.bestCity} />
            <DetailItem icon="💰" label="رأس المال" content={idea.capital} />
          </div>
        </div>

        <div className="p-4 pt-0 space-y-2 no-print">
          <button 
            onClick={() => setIsModalOpen(true)}
            className="w-full bg-emerald-600 text-white py-2.5 rounded-xl font-bold hover:bg-emerald-700 transition-all flex items-center justify-center gap-2 shadow-sm"
          >
            🚀 كيف أبدأ؟
          </button>
          <button 
            onClick={exportFullDetailedPDF}
            disabled={isExporting}
            className="w-full bg-slate-900 text-white py-2.5 rounded-xl font-bold hover:bg-slate-800 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isExporting ? (
              <>
                <span className="w-4 h-4 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin"></span>
                <span>جاري إعداد 5 صفحات...</span>
              </>
            ) : (
              '📥 تحميل دراسة جدوى (5 صفحات)'
            )}
          </button>
        </div>
      </div>

      {/* Roadmap Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6 border-b border-slate-100 sticky top-0 bg-white z-10 flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-black text-slate-900 leading-none mb-1">خارطة طريق المشروع</h2>
                <p className="text-emerald-600 font-bold">{idea.projectName}</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full text-slate-400">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            
            <div className="p-8">
              <div className="mb-8">
                <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <span className="p-2 bg-emerald-100 rounded-lg text-emerald-600">🛠️</span>
                  الخطوات العملية (بالمغرب):
                </h3>
                <div className="space-y-4">
                  {idea.startingSteps.map((step, index) => (
                    <div key={index} className="flex gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold">{index + 1}</div>
                      <p className="text-slate-700 font-medium leading-relaxed pt-1">{step}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex gap-3 no-print">
                <button 
                  onClick={exportFullDetailedPDF}
                  disabled={isExporting}
                  className="flex-1 bg-slate-900 text-white font-bold py-3 rounded-xl shadow-lg hover:opacity-90 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isExporting ? 'جاري التحضير...' : '📥 تحميل دراسة جدوى كاملة (PDF)'}
                </button>
                <button onClick={() => setIsModalOpen(false)} className="px-6 py-3 bg-slate-100 text-slate-700 font-bold rounded-xl">إغلاق</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

const DetailItem: React.FC<{icon: string, label: string, content: string}> = ({ icon, label, content }) => (
  <div className="flex items-center gap-2">
    <span className="text-base">{icon}</span>
    <span className="text-xs font-bold text-slate-400 ml-1">{label}:</span>
    <span className="text-sm text-slate-700 font-semibold">{content}</span>
  </div>
);

export default IdeaCard;
