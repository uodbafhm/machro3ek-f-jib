
import React from 'react';

const Hero: React.FC = () => {
  return (
    <div className="gradient-bg pt-20 pb-32 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="inline-flex items-center px-4 py-1 rounded-full bg-emerald-500/20 text-emerald-200 text-sm font-medium mb-6 border border-emerald-500/30">
          📍 مدعوم بالذكاء الاصطناعي للسوق المغربي
        </div>
        <h1 className="text-4xl md:text-6xl font-black mb-6 leading-tight">
          محرك الأفكار <span className="text-emerald-300 italic">الريادية</span> للمغرب
        </h1>
        <p className="text-lg md:text-xl text-emerald-100 max-w-2xl mx-auto leading-relaxed">
          نحول التريندات العالمية والفرص المحلية إلى مشاريع ملموسة ومربحة.
          بخبرة "Senior Ideation Expert" في متناول يديك.
        </p>
      </div>
    </div>
  );
};

export default Hero;
