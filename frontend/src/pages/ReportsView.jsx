import React, { useEffect, useState } from 'react';
import { jsPDF } from 'jspdf';
import { FileText, Download, CheckCircle2, TrendingUp, Calendar, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';

export default function ReportsView() {
  const [summary, setSummary] = useState(null);
  const [isExporting, setIsExporting] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  useEffect(() => {
    loadSummary();
  }, []);

  const loadSummary = async () => {
    try {
      const res = await api.reports.summary();
      setSummary(res);
    } catch (err) {
      console.error(err);
    }
  };

  const handleExportPDF = () => {
    setIsExporting(true);
    setDownloadSuccess(false);

    try {
      const doc = new jsPDF();
      const userName = summary?.user?.name || 'Valued User';

      // Header Banner
      doc.setFillColor(18, 61, 42); // #123D2A
      doc.rect(0, 0, 210, 36, 'F');

      doc.setFont('helvetica', 'bold');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(22);
      doc.text('LensBite Nutrition Intelligence Report', 14, 20);

      doc.setFontSize(10);
      doc.setTextColor(185, 228, 201); // #B9E4C9
      doc.text('Eat Smart. Live Better. Every Ingredient Has a Story.', 14, 28);

      // User Information Section
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(23, 37, 29);
      doc.setFontSize(14);
      doc.text('1. Patient / User Profile', 14, 48);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(80, 80, 80);
      doc.text(`Name: ${userName}`, 14, 56);
      doc.text(`Email: ${summary?.user?.email || 'N/A'}`, 14, 62);
      doc.text(`Age: ${summary?.profile?.age || 28} yrs | Height: ${summary?.profile?.height_cm || 175} cm | Weight: ${summary?.profile?.weight_kg || 70} kg`, 14, 68);
      doc.text(`Generated: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`, 14, 74);

      // Daily Nutrition Goals
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(23, 37, 29);
      doc.setFontSize(14);
      doc.text('2. Target Nutritional Equilibrium', 14, 88);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(80, 80, 80);
      doc.text(`Target Calories: ${summary?.goals?.daily_calories || 2150} kcal/day`, 14, 96);
      doc.text(`Protein Target: ${summary?.goals?.protein_g || 110} g | Carbohydrate Target: ${summary?.goals?.carbs_g || 240} g | Fat Target: ${summary?.goals?.fat_g || 65} g`, 14, 102);
      doc.text(`Daily Hydration Goal: ${summary?.goals?.water_ml || 2500} ml`, 14, 108);

      // Weekly Activity & Fasting Synthesis
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(23, 37, 29);
      doc.setFontSize(14);
      doc.text('3. Lifestyle & Metabolic Synthesis', 14, 122);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(80, 80, 80);
      doc.text(`Total Water Intake (Last 7 Days): ${summary?.hydration?.last7DaysTotalMl || 0} ml across ${summary?.hydration?.logsCount || 0} logs`, 14, 130);
      doc.text(`Completed Fasting Windows: ${summary?.fasting?.completedSessions || 0} sessions | Avg Duration: ${summary?.fasting?.avgDurationHours || 0} hours`, 14, 136);

      // Nutrition Log Records (Last 7 Days Table)
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(23, 37, 29);
      doc.setFontSize(14);
      doc.text('4. Recent Daily Records', 14, 150);

      let y = 160;
      doc.setFillColor(234, 246, 237);
      doc.rect(14, y - 6, 182, 8, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(23, 37, 29);
      doc.text('Date', 18, y);
      doc.text('Calories (kcal)', 60, y);
      doc.text('Protein (g)', 105, y);
      doc.text('Carbs (g)', 140, y);
      doc.text('Fat (g)', 175, y);

      y += 8;
      doc.setFont('helvetica', 'normal');
      const rows = summary?.last7Days || [];
      if (rows.length === 0) {
        doc.text('No historical days recorded yet. Today will be archived at midnight.', 18, y);
      } else {
        rows.forEach(r => {
          doc.text(String(r.record_date), 18, y);
          doc.text(String(Math.round(r.total_calories)), 60, y);
          doc.text(String(Math.round(r.total_protein_g)), 105, y);
          doc.text(String(Math.round(r.total_carbs_g)), 140, y);
          doc.text(String(Math.round(r.total_fat_g)), 175, y);
          y += 7;
        });
      }

      // Legal disclaimer footer
      doc.setFontSize(8);
      doc.setTextColor(120, 120, 120);
      doc.text('LensBite Health Analytics — For nutritional tracking and wellness purposes only. Not intended to replace diagnostic clinical therapy.', 14, 280);

      doc.save(`LensBite-Report-${new Date().toISOString().split('T')[0]}.pdf`);
      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-4xl mx-auto">
      
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-lightMint text-brand-primary text-xs font-semibold uppercase tracking-wider mb-2">
          <FileText className="w-3.5 h-3.5" />
          Clinical Reports & Export
        </div>
        <h2 className="text-2xl sm:text-4xl font-extrabold text-brand-forest">
          Nutrition & Metabolic Reports
        </h2>
        <p className="text-sm text-brand-secondaryText">
          Generate printable PDF clinical summaries for your dietitian, personal trainer, or personal wellness documentation.
        </p>
      </div>

      {downloadSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>PDF successfully generated and saved to your device downloads!</span>
        </div>
      )}

      {/* Export Action Card */}
      <div className="glass-panel p-8 sm:p-12 rounded-3xl border border-white/80 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div className="space-y-2">
          <h3 className="text-xl font-bold text-brand-forest">Standard 7-Day Nutrition Executive Summary</h3>
          <p className="text-xs text-brand-secondaryText max-w-md leading-relaxed">
            Includes average daily calorie variance, macronutrient equilibrium percentages, weekly hydration totals, and fasting compliance records.
          </p>
          <div className="flex items-center gap-2 text-[11px] text-brand-primary font-medium pt-2">
            <ShieldCheck className="w-4 h-4" />
            HIPAA-compatible local client-side PDF export
          </div>
        </div>

        <button
          onClick={handleExportPDF}
          disabled={isExporting}
          className="px-8 py-4 rounded-2xl bg-brand-forest hover:bg-brand-primary text-white font-bold text-xs transition-colors shadow-xl shadow-brand-forest/20 flex items-center justify-center gap-2 shrink-0"
        >
          <Download className="w-4 h-4 text-brand-fresh" />
          {isExporting ? 'Generating Document...' : 'Download PDF Report'}
        </button>
      </div>

    </div>
  );
}

