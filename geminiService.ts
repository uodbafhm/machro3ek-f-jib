
import { GoogleGenAI, Type } from "@google/genai";
import { BusinessIdea, IdeationRequest, FullBusinessPlan } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

export const generateBusinessIdeas = async (request: IdeationRequest): Promise<BusinessIdea[]> => {
  const { sector, budgetRange, targetCity } = request;
  const seed = Math.floor(Math.random() * 1000000);

  const prompt = `أنت Senior Business Ideation & Market Opportunity Expert.
  اقترح 5 أفكار مشاريع مربحة، حديثة، وقابلة للتنفيذ في المغرب. 
  رقم الجلسة: ${seed}
  القطاع: ${sector || "أي قطاع واعد"}
  الميزانية: ${budgetRange || "متنوعة"}
  المدينة: ${targetCity || "المدن الكبرى"}

  يجب أن يكون الرد بتنسيق JSON حصراً.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              projectName: { type: Type.STRING },
              description: { type: Type.STRING },
              whyMorocco: { type: Type.STRING },
              targetAudience: { type: Type.STRING },
              bestCity: { type: Type.STRING },
              capital: { type: Type.STRING },
              competition: { type: Type.STRING, enum: ["ضعيف", "متوسط", "قوي"] },
              profitSpeed: { type: Type.STRING },
              risks: { type: Type.STRING },
              creativeAngle: { type: Type.STRING },
              startingSteps: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["projectName", "description", "whyMorocco", "targetAudience", "bestCity", "capital", "competition", "profitSpeed", "risks", "creativeAngle", "startingSteps"]
          }
        }
      }
    });

    return JSON.parse(response.text?.trim() || "[]");
  } catch (error) {
    console.error("Error generating business ideas:", error);
    throw error;
  }
};

export const generateFullPlan = async (idea: BusinessIdea): Promise<FullBusinessPlan> => {
  const prompt = `أنت مستشار أعمال خبير في السوق المغربي. قم بإعداد دراسة جدوى معمقة وشاملة لمشروع: "${idea.projectName}".
  الوصف: ${idea.description}
  
  يجب أن تغطي الدراسة بالتفصيل:
  1. ملخص تنفيذي (Executive Summary) معمق.
  2. تحليل السوق المغربي (تريندات، منافسين، SWOT).
  3. استراتيجية التسويق والمبيعات (قنوات التواصل، طريقة التسعير بالدرهم، Sales Pitch).
  4. الخطة التشغيلية (المعدات اللازمة، خطة 90 يوم، الإطار القانوني المغربي المناسب).
  5. التوقعات المالية (الاستثمار الأولي، المصاريف الشهرية، العائد المتوقع).

  يجب أن تكون المعلومات دقيقة جداً وموجهة للسوق المغربي.
  الرد يجب أن يكون بتنسيق JSON حصراً.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            executiveSummary: { type: Type.STRING },
            marketAnalysis: {
              type: Type.OBJECT,
              properties: {
                trends: { type: Type.ARRAY, items: { type: Type.STRING } },
                competitors: { type: Type.STRING },
                swot: {
                  type: Type.OBJECT,
                  properties: {
                    strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                    weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
                    opportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
                    threats: { type: Type.ARRAY, items: { type: Type.STRING } }
                  }
                }
              }
            },
            marketingStrategy: {
              type: Type.OBJECT,
              properties: {
                channels: { type: Type.ARRAY, items: { type: Type.STRING } },
                pricing: { type: Type.STRING },
                salesPitch: { type: Type.STRING }
              }
            },
            operationalPlan: {
              type: Type.OBJECT,
              properties: {
                equipment: { type: Type.ARRAY, items: { type: Type.STRING } },
                timeline90Days: {
                  type: Type.OBJECT,
                  properties: {
                    month1: { type: Type.STRING },
                    month2: { type: Type.STRING },
                    month3: { type: Type.STRING }
                  }
                },
                legalStructure: { type: Type.STRING }
              }
            },
            financialProjections: {
              type: Type.OBJECT,
              properties: {
                initialInvestment: { type: Type.STRING },
                monthlyExpenses: { type: Type.STRING },
                expectedRevenue: { type: Type.STRING },
                breakEven: { type: Type.STRING }
              }
            }
          },
          required: ["executiveSummary", "marketAnalysis", "marketingStrategy", "operationalPlan", "financialProjections"]
        }
      }
    });

    return JSON.parse(response.text?.trim() || "{}");
  } catch (error) {
    console.error("Error generating full plan:", error);
    throw error;
  }
};
