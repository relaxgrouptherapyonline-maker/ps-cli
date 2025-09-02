
import { GoogleGenAI } from "@google/genai";
import type { Invoice } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  // In a real app, you'd handle this more gracefully.
  // For this environment, we assume API_KEY is set.
  console.warn("Gemini API key not found. AI features will not work.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

export const generateInvoiceSummary = async (invoice: Invoice, language: 'en' | 'ar'): Promise<string> => {
    if (!API_KEY) return "AI features are disabled. API key is missing.";

    const currencySymbol = invoice.currency === 'EGP' ? 'EGP' : '$';
    const total = invoice.items.reduce((acc, item) => acc + item.quantity * item.unitPrice, 0);
    const afterDiscount = total * (1 - invoice.discount / 100);
    const finalTotal = afterDiscount * (1 + invoice.tax / 100);
    
    const prompt = `
        You are an accounting assistant. 
        Generate a very brief, professional, one-sentence summary for the following invoice.
        The summary should be in ${language === 'ar' ? 'Arabic' : 'English'}.
        
        Invoice Details:
        - Patient: ${invoice.patientName}
        - Invoice Number: ${invoice.invoiceNumber}
        - Total Amount: ${finalTotal.toFixed(2)} ${currencySymbol}
        - Status: ${invoice.status}
        
        Example (English): "Invoice #${invoice.invoiceNumber} for ${invoice.patientName} is currently ${invoice.status} with a total of ${currencySymbol}${finalTotal.toFixed(2)}."
        Example (Arabic): "فاتورة رقم #${invoice.invoiceNumber} للمريض ${invoice.patientName} حالتها الحالية ${invoice.status} بإجمالي مبلغ ${currencySymbol}${finalTotal.toFixed(2)}."
        
        Generate the summary now.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                thinkingConfig: { thinkingBudget: 0 }
            }
        });
        
        return response.text.trim();
    } catch (error) {
        console.error("Error generating invoice summary:", error);
        return language === 'ar' ? "حدث خطأ أثناء إنشاء الملخص." : "Error generating summary.";
    }
};
   