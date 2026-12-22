import React, { useState } from "react";
import { 
  DollarSign, 
  Clock, 
  FileText, 
  Receipt, 
  Users, 
  Percent, 
  Sparkles, 
  ArrowUpRight, 
  TrendingUp, 
  ArrowRight,
  AlertTriangle,
  Zap
} from "lucide-react";
import { Client, Quote, Invoice } from "../types";
import { askGeminiAssistant } from "../services/geminiService";

interface DashboardProps {
  currentUser?: { name: string; role: string; email: string } | null;
  stats: {
    totalInvoicesValue: number;
    totalPaid: number;
    totalOutstanding: number;
    totalQuotes: number;
    totalInvoices: number;
    activeClientsCount: number;
    averageInvoiceValue: number;
    conversionRate: number;
  };
  clients: Client[];
  quotes: Quote[];
  invoices: Invoice[];
  currency: string;
  setActiveTab: (tab: string) => void;
  onSelectInvoice: (invoice: Invoice) => void;
  onSelectQuote: (quote: Quote) => void;
  onOpenBintiPrompt?: (prompt: string) => void;
}

export default function Dashboard({ 
  currentUser,
  stats, 
  clients, 
  quotes, 
  invoices, 
  currency, 
  setActiveTab,
  onSelectInvoice,
  onSelectQuote,
  onOpenBintiPrompt
}: DashboardProps) {
  const [aiReport, setAiReport] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  // Time-of-Day Greeting Helper
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  const formatCur = (val: number) => {
    return new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(val);
  };

  const renderSparkline = (values: number[], favorableDirection: "up" | "down" = "up") => {
    const safeValues = values.length > 0 ? values : [0];
    const max = Math.max(...safeValues);
    const min = Math.min(...safeValues);
    const range = max - min;

    const points = safeValues.map((value, index) => {
      const x = safeValues.length === 1 ? 45 : (index / (safeValues.length - 1)) * 90;
      const y = range === 0 ? 12 : 18 - ((value - min) / range) * 16;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(" ");

    const first = safeValues[0] || 0;
    const last = safeValues[safeValues.length - 1] || 0;
    const changed = Math.abs(last - first) > 0.0001;
    const isFavorable = favorableDirection === "down" ? last <= first : last >= first;
    const color = !changed ? "#F59E0B" : isFavorable ? "#10B981" : "#EF4444";

    return (
      <svg className="w-14 sm:w-16 h-7 sm:h-8 overflow-visible shrink-0" viewBox="0 0 90 20">
        <polyline
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={points}
        />
      </svg>
    );
  };

  const [timeframe, setTimeframe] = useState<"all" | "this_month" | "last_month">("all");

  const now = new Date();
  const curMonth = now.getMonth();
  const curYear = now.getFullYear();

  const prevMonth = curMonth === 0 ? 11 : curMonth - 1;
  const prevYear = curMonth === 0 ? curYear - 1 : curYear;

  let curMonthPaid = 0;
  let prevMonthPaid = 0;

  (invoices || []).forEach(inv => {
    if (inv.payments && inv.payments.length > 0) {
      inv.payments.forEach(p => {
        if (!p.paymentDate) return;
        const d = new Date(p.paymentDate);
        if (d.getMonth() === curMonth && d.getFullYear() === curYear) {
          curMonthPaid += p.amountPaid || 0;
        } else if (d.getMonth() === prevMonth && d.getFullYear() === prevYear) {
          prevMonthPaid += p.amountPaid || 0;
        }
      });
    } else {
      const dateStr = inv.issueDate || (inv as any).date;
      if (!dateStr) return;
      const d = new Date(dateStr);
      const paidAmt = Math.max(0, (inv.grandTotal || 0) - (inv.balanceRemaining || 0));
      if (paidAmt > 0) {
        if (d.getMonth() === curMonth && d.getFullYear() === curYear) {
          curMonthPaid += paidAmt;
        } else if (d.getMonth() === prevMonth && d.getFullYear() === prevYear) {
          prevMonthPaid += paidAmt;
        }
      }
    }
  });

  const paidMomPct = prevMonthPaid > 0 
    ? ((curMonthPaid - prevMonthPaid) / prevMonthPaid) * 100 
    : curMonthPaid > 0 ? 100 : 0;

  let curMonthInvoiced = 0;
  let prevMonthInvoiced = 0;
  let curMonthInvoicesCount = 0;
  let prevMonthInvoicesCount = 0;
  let curMonthOutstanding = 0;
  let prevMonthOutstanding = 0;

  (invoices || []).forEach(inv => {
    const dateStr = inv.issueDate || (inv as any).date;
    if (!dateStr) return;
    const d = new Date(dateStr);
    if (d.getMonth() === curMonth && d.getFullYear() === curYear) {
      curMonthInvoiced += inv.grandTotal || 0;
      curMonthInvoicesCount += 1;
      curMonthOutstanding += inv.balanceRemaining || 0;
    } else if (d.getMonth() === prevMonth && d.getFullYear() === prevYear) {
      prevMonthInvoiced += inv.grandTotal || 0;
      prevMonthInvoicesCount += 1;
      prevMonthOutstanding += inv.balanceRemaining || 0;
    }
  });

  const invoicedMomPct = prevMonthInvoiced > 0 
    ? ((curMonthInvoiced - prevMonthInvoiced) / prevMonthInvoiced) * 100 
    : curMonthInvoiced > 0 ? 100 : 0;

  const curAvgInvoiceValue = curMonthInvoicesCount > 0 ? curMonthInvoiced / curMonthInvoicesCount : 0;
  const prevAvgInvoiceValue = prevMonthInvoicesCount > 0 ? prevMonthInvoiced / prevMonthInvoicesCount : 0;

  let curMonthQuotes = 0;
  let prevMonthQuotes = 0;

  (quotes || []).forEach(q => {
    const dateStr = q.quoteDate || (q as any).date;
    if (!dateStr) return;
    const d = new Date(dateStr);
    if (d.getMonth() === curMonth && d.getFullYear() === curYear) {
      curMonthQuotes += 1;
    } else if (d.getMonth() === prevMonth && d.getFullYear() === prevYear) {
      prevMonthQuotes += 1;
    }
  });

  const quotesMomPct = prevMonthQuotes > 0 
    ? ((curMonthQuotes - prevMonthQuotes) / prevMonthQuotes) * 100 
    : curMonthQuotes > 0 ? 100 : 0;

  const displayPaid = timeframe === "this_month" ? curMonthPaid : timeframe === "last_month" ? prevMonthPaid : stats.totalPaid;
  const displayInvoiced = timeframe === "this_month" ? curMonthInvoiced : timeframe === "last_month" ? prevMonthInvoiced : stats.totalInvoicesValue;
  const displayOutstanding = timeframe === "this_month" ? curMonthOutstanding : timeframe === "last_month" ? prevMonthOutstanding : stats.totalOutstanding;
  const displayQuotes = timeframe === "this_month" ? curMonthQuotes : timeframe === "last_month" ? prevMonthQuotes : stats.totalQuotes;
  const displayAvgInvoiceValue = timeframe === "this_month" ? curAvgInvoiceValue : timeframe === "last_month" ? prevAvgInvoiceValue : stats.averageInvoiceValue;

  const outstandingRatio = displayInvoiced > 0 ? (displayOutstanding / displayInvoiced) * 100 : 0;

  // Overdue and open quote calculation for proactive brief
  const overdueInvoices = invoices.filter(i => i.status === "overdue" || (i.status !== "paid" && (i.balanceRemaining ?? i.grandTotal) > 0 && i.dueDate && new Date(i.dueDate).getTime() < Date.now()));
  const openQuotes = quotes.filter(q => q.status === "draft" || q.status === "sent");
  const collectionRate = (stats.totalPaid + stats.totalOutstanding) > 0 
    ? Math.round((stats.totalPaid / (stats.totalPaid + stats.totalOutstanding)) * 100) 
    : 100;

  const monthlyTrendPeriods = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(curYear, curMonth + index - 5, 1);
    return { year: date.getFullYear(), month: date.getMonth() };
  });

  const monthlyPaidTrend = monthlyTrendPeriods.map(period =>
    (invoices || []).reduce((total, invoice) => {
      if (invoice.payments && invoice.payments.length > 0) {
        return total + invoice.payments.reduce((sum, payment) => {
          if (!payment.paymentDate) return sum;
          const date = new Date(payment.paymentDate);
          return date.getFullYear() === period.year && date.getMonth() === period.month
            ? sum + (Number(payment.amountPaid) || 0)
            : sum;
        }, 0);
      }
      const dateStr = invoice.issueDate || (invoice as any).date;
      if (!dateStr) return total;
      const date = new Date(dateStr);
      const paid = Math.max(0, (Number(invoice.grandTotal) || 0) - (Number(invoice.balanceRemaining) || 0));
      return date.getFullYear() === period.year && date.getMonth() === period.month ? total + paid : total;
    }, 0)
  );

  const monthlyInvoicedTrend = monthlyTrendPeriods.map(period =>
    (invoices || []).reduce((total, invoice) => {
      const dateStr = invoice.issueDate || (invoice as any).date;
      if (!dateStr) return total;
      const date = new Date(dateStr);
      return date.getFullYear() === period.year && date.getMonth() === period.month
        ? total + (Number(invoice.grandTotal) || 0)
        : total;
    }, 0)
  );

  const monthlyOutstandingTrend = monthlyTrendPeriods.map(period =>
    (invoices || []).reduce((total, invoice) => {
      const dateStr = invoice.issueDate || (invoice as any).date;
      if (!dateStr) return total;
      const date = new Date(dateStr);
      return date.getFullYear() === period.year && date.getMonth() === period.month
        ? total + (Number(invoice.balanceRemaining) || 0)
        : total;
    }, 0)
  );

  const monthlyActiveClientsTrend = monthlyTrendPeriods.map(period =>
    (clients || []).filter(client => {
      if (client.status !== "active" || !client.lastActivity) return false;
      const date = new Date(client.lastActivity);
      return date.getFullYear() === period.year && date.getMonth() === period.month;
    }).length
  );

  const monthlyQuotesTrend = monthlyTrendPeriods.map(period =>
    (quotes || []).filter(quote => {
      const dateStr = quote.quoteDate || (quote as any).date;
      if (!dateStr) return false;
      const date = new Date(dateStr);
      return date.getFullYear() === period.year && date.getMonth() === period.month;
    }).length
  );

  const monthlyConversionTrend = monthlyTrendPeriods.map(period => {
    const monthQuotes = (quotes || []).filter(quote => {
      const dateStr = quote.quoteDate || (quote as any).date;
      if (!dateStr) return false;
      const date = new Date(dateStr);
      return date.getFullYear() === period.year && date.getMonth() === period.month;
    });
    if (monthQuotes.length === 0) return 0;
    return (monthQuotes.filter(quote => quote.status === "converted").length / monthQuotes.length) * 100;
  });

  const monthlyAvgInvoiceTrend = monthlyTrendPeriods.map(period => {
    const monthInvoices = (invoices || []).filter(invoice => {
      const dateStr = invoice.issueDate || (invoice as any).date;
      if (!dateStr) return false;
      const date = new Date(dateStr);
      return date.getFullYear() === period.year && date.getMonth() === period.month;
    });
    if (monthInvoices.length === 0) return 0;
    return monthInvoices.reduce((sum, invoice) => sum + (Number(invoice.grandTotal) || 0), 0) / monthInvoices.length;
  });

  const statCards = [
    {
      title: "Payments Received",
      value: formatCur(displayPaid),
      momValue: `${paidMomPct >= 0 ? '+' : ''}${paidMomPct.toFixed(1)}% vs last mo`,
      momIsPositive: paidMomPct >= 0,
      sparkline: monthlyPaidTrend,
      sparklineDirection: "up" as const,
      icon: DollarSign,
      color: "from-emerald-50 to-teal-50 border-emerald-100 text-emerald-600",
      accent: "#10B981"
    },
    {
      title: "Invoiced Volume",
      value: formatCur(displayInvoiced),
      momValue: `${invoicedMomPct >= 0 ? '+' : ''}${invoicedMomPct.toFixed(1)}% vs last mo`,
      momIsPositive: invoicedMomPct >= 0,
      sparkline: monthlyInvoicedTrend,
      sparklineDirection: "up" as const,
      icon: Receipt,
      color: "from-purple-50 to-indigo-50 border-purple-100 text-purple-600",
      accent: "#6B46C1"
    },
    {
      title: "Total Outstanding",
      value: formatCur(displayOutstanding),
      momValue: `${outstandingRatio.toFixed(1)}% of billed`,
      momIsPositive: outstandingRatio <= 25,
      sparkline: monthlyOutstandingTrend,
      sparklineDirection: "down" as const,
      icon: Clock,
      color: "from-amber-50 to-orange-50 border-amber-100 text-amber-600",
      accent: "#D4AF37"
    },
    {
      title: "Active Clients",
      value: stats.activeClientsCount.toString(),
      momValue: `Active Accounts`,
      momIsPositive: true,
      sparkline: monthlyActiveClientsTrend,
      sparklineDirection: "up" as const,
      icon: Users,
      color: "from-blue-50 to-cyan-50 border-blue-100 text-blue-600",
      accent: "#3B82F6"
    },
    {
      title: "Quotes Created",
      value: displayQuotes.toString(),
      momValue: `${quotesMomPct >= 0 ? '+' : ''}${quotesMomPct.toFixed(1)}% vs last mo`,
      momIsPositive: quotesMomPct >= 0,
      sparkline: monthlyQuotesTrend,
      sparklineDirection: "up" as const,
      icon: FileText,
      color: "from-pink-50 to-rose-50 border-pink-100 text-pink-600",
      accent: "#EC4899"
    },
    {
      title: "Conversion Rate",
      value: `${stats.conversionRate.toFixed(1)}%`,
      momValue: `${quotes.filter(q => q.status === "converted").length} Converted`,
      momIsPositive: true,
      sparkline: monthlyConversionTrend,
      sparklineDirection: "up" as const,
      icon: Percent,
      color: "from-indigo-50 to-violet-50 border-indigo-100 text-indigo-600",
      accent: "#8B5CF6"
    },
    {
      title: "Avg Invoice Value",
      value: formatCur(displayAvgInvoiceValue),
      momValue: `Per Deal`,
      momIsPositive: true,
      sparkline: monthlyAvgInvoiceTrend,
      sparklineDirection: "up" as const,
      icon: TrendingUp,
      color: "from-[#80237E]/10 to-purple-50 border-[#80237E]/20 text-[#80237E]",
      accent: "#80237E"
    }
  ];

  const handleGenerateAiReport = async () => {
    setLoadingAi(true);
    try {
      const prompt = `Provide a high-level executive financial and operations report for Binti Events.
Metrics:
- Total Invoices: ${stats.totalInvoices}
- Realized Revenue: ${currency}${stats.totalPaid.toLocaleString()}
- Pending Balances: ${currency}${stats.totalOutstanding.toLocaleString()}
- Total Quotes: ${stats.totalQuotes}
- Quote Conversion Rate: ${stats.conversionRate.toFixed(1)}%
- Active Clients: ${stats.activeClientsCount}

Provide 3 key business insights and 2 actionable recommendations for increasing booking conversion and revenue collection.`;
      const report = await askGeminiAssistant(prompt, [], {
        clientCount: stats.activeClientsCount,
        totalQuotes: stats.totalQuotes,
        totalInvoices: stats.totalInvoices,
        totalRevenue: stats.totalPaid,
        pendingBalance: stats.totalOutstanding,
        currency
      });
      setAiReport(typeof report === 'string' ? report : report.reply);
    } catch (err) {
      setAiReport("Unable to load business report. Please try again.");
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in font-sans">
      {/* Welcome Hero Panel */}
      <div className="bg-gradient-to-r from-[#1F2937] via-[#2F3349] to-[#6B46C1] rounded-3xl p-5 sm:p-8 text-white relative overflow-hidden shadow-xl border border-[#6B46C1]/20">
        <div className="absolute top-0 right-0 p-8 sm:p-12 opacity-10 pointer-events-none">
          <Sparkles className="w-32 sm:w-48 h-32 sm:h-48" />
        </div>
        <div className="max-w-2xl relative z-10 space-y-3">
          <span className="bg-[#D4AF37]/20 border border-[#D4AF37]/30 text-[#D4AF37] px-3 py-1 rounded-full text-[10px] sm:text-xs font-semibold uppercase tracking-wider inline-block whitespace-nowrap">
            Binti Events Management System
          </span>
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight text-white font-sans break-normal">
            {getGreeting()}, {currentUser?.name || "Virginia"}
          </h2>
          <p className="text-gray-300 text-xs sm:text-sm leading-relaxed break-normal">
            Manage your event operations, stretch tents hire, quotations, and invoicing from a single, unified workspace.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-4">
            <button
              type="button"
              onClick={() => setActiveTab("quotes")}
              className="px-5 py-2.5 bg-gradient-to-r from-[#6B46C1] to-[#7C3AED] hover:from-[#7C3AED] hover:to-[#6B46C1] text-white rounded-xl text-xs font-semibold shadow-lg shadow-[#6B46C1]/30 transition-all flex items-center justify-center space-x-2 whitespace-nowrap"
            >
              <span>Create New Quote</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" />
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("invoices")}
              className="px-5 py-2.5 bg-white/10 hover:bg-white/15 text-white border border-white/10 rounded-xl text-xs font-semibold transition-all text-center whitespace-nowrap"
            >
              Manage Invoices
            </button>
          </div>
        </div>
      </div>

      {/* Proactive Binti Business Brief Card */}
      <div className="bg-white border border-gray-100 rounded-3xl p-4 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-3">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-[#80237E] flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4 text-[#D4AF37]" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-gray-900 break-normal">Binti Executive Brief</h3>
              <p className="text-[11px] text-gray-500 break-normal">Live operational priorities & business cash flow</p>
            </div>
          </div>
          {onOpenBintiPrompt && (
            <button
              type="button"
              onClick={() => onOpenBintiPrompt("Provide a complete executive business brief covering money, proposals, and attention items.")}
              className="px-3.5 py-2 bg-purple-50 hover:bg-purple-100 text-[#80237E] font-bold rounded-xl text-xs flex items-center justify-center space-x-1.5 transition-colors w-full sm:w-auto shrink-0 whitespace-nowrap"
            >
              <Zap className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
              <span>Ask Binti for Advice</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4 text-xs">
          {/* Section 1: Money */}
          <div className="p-3.5 sm:p-4 bg-emerald-50/50 border border-emerald-100 rounded-2xl space-y-1.5">
            <div className="flex items-center justify-between text-emerald-800 font-bold gap-2">
              <span className="flex items-center space-x-1 truncate">
                <DollarSign className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="truncate">Liquid Cash & Collections</span>
              </span>
              <span data-privacy-sensitive className="text-[10px] bg-emerald-100 px-2 py-0.5 rounded-full shrink-0 whitespace-nowrap">{collectionRate}% collected</span>
            </div>
            <p className="text-gray-700 leading-relaxed break-normal">
              <strong data-privacy-sensitive className="whitespace-nowrap">{formatCur(stats.totalPaid)}</strong> settled liquid revenue, with <strong data-privacy-sensitive className="whitespace-nowrap">{formatCur(stats.totalOutstanding)}</strong> in active receivables.
            </p>
          </div>

          {/* Section 2: Quotes Pipeline */}
          <div className="p-3.5 sm:p-4 bg-purple-50/50 border border-purple-100 rounded-2xl space-y-1.5">
            <div className="flex items-center justify-between text-[#80237E] font-bold gap-2">
              <span className="flex items-center space-x-1 truncate">
                <FileText className="w-4 h-4 text-[#80237E] shrink-0" />
                <span className="truncate">Proposals Pipeline</span>
              </span>
              <span data-privacy-sensitive className="text-[10px] bg-purple-100 px-2 py-0.5 rounded-full shrink-0 whitespace-nowrap">{stats.conversionRate.toFixed(0)}% conversion</span>
            </div>
            <p className="text-gray-700 leading-relaxed break-normal">
              <strong className="whitespace-nowrap">{openQuotes.length}</strong> active quote proposals awaiting customer booking confirmation.
            </p>
          </div>

          {/* Section 3: Attention Items */}
          <div className="p-3.5 sm:p-4 bg-amber-50/50 border border-amber-100 rounded-2xl space-y-1.5">
            <div className="flex items-center justify-between text-amber-900 font-bold gap-2">
              <span className="flex items-center space-x-1 truncate">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span className="truncate">Attention Items</span>
              </span>
              <span className="text-[10px] bg-amber-100 px-2 py-0.5 rounded-full shrink-0 whitespace-nowrap">{overdueInvoices.length} overdue</span>
            </div>
            <p className="text-gray-700 leading-relaxed break-normal">
              {overdueInvoices.length > 0 ? (
                <span>{overdueInvoices.length} invoices are past due and eligible for an automated follow-up reminder.</span>
              ) : (
                <span>All client accounts and issued invoices are currently settled or in good standing.</span>
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Grid of Metric Cards with Timeframe Selector */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 mb-4 sm:mb-5">
          <h3 className="text-sm sm:text-base font-bold text-gray-800 flex items-center space-x-2">
            <TrendingUp className="w-4 h-4 text-[#6B46C1] shrink-0" />
            <span>Core Billing Metrics</span>
          </h3>

          <div className="flex items-center bg-gray-100 p-1 rounded-xl border border-gray-200/80 text-xs font-bold w-full sm:w-auto overflow-x-auto justify-between sm:justify-start">
            <button
              type="button"
              onClick={() => setTimeframe("all")}
              className={`px-3 py-1.5 rounded-lg transition-all whitespace-nowrap flex-1 sm:flex-none text-center ${timeframe === "all" ? "bg-white text-[#80237E] shadow-sm" : "text-gray-500 hover:text-gray-800"}`}
            >
              All Time
            </button>
            <button
              type="button"
              onClick={() => setTimeframe("this_month")}
              className={`px-3 py-1.5 rounded-lg transition-all whitespace-nowrap flex-1 sm:flex-none text-center ${timeframe === "this_month" ? "bg-white text-[#80237E] shadow-sm" : "text-gray-500 hover:text-gray-800"}`}
            >
              This Month
            </button>
            <button
              type="button"
              onClick={() => setTimeframe("last_month")}
              className={`px-3 py-1.5 rounded-lg transition-all whitespace-nowrap flex-1 sm:flex-none text-center ${timeframe === "last_month" ? "bg-white text-[#80237E] shadow-sm" : "text-gray-500 hover:text-gray-800"}`}
            >
              Last Month
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {statCards.map((card, idx) => {
            const Icon = card.icon;
            return (
              <div 
                key={idx}
                className="glass-card p-4 sm:p-6 border-l-4 hover:shadow-md transition-all flex flex-col justify-between"
                style={{ borderLeftColor: card.accent }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] sm:text-xs font-semibold text-gray-400 uppercase tracking-wider truncate">{card.title}</span>
                  <div className={`p-2 sm:p-2.5 rounded-xl bg-gradient-to-br ${card.color} shrink-0`}>
                    <Icon className="w-3.5 sm:w-4 h-3.5 sm:h-4" />
                  </div>
                </div>

                <div className="mt-3 sm:mt-4 flex flex-wrap sm:flex-nowrap items-baseline justify-between gap-1.5">
                  <h4 data-privacy-sensitive className="text-xl sm:text-2xl font-bold text-gray-800 tracking-tight whitespace-nowrap">{card.value}</h4>
                  {card.momValue && (
                    <span data-privacy-sensitive className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full whitespace-nowrap shrink-0 ${card.momIsPositive ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-amber-50 text-amber-600 border border-amber-100'}`}>
                      {card.momValue}
                    </span>
                  )}
                </div>

                <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-gray-50 flex items-center justify-between">
                  <span className="text-[10px] text-gray-400 font-medium whitespace-nowrap">Activity Sparkline</span>
                  {renderSparkline(card.sparkline as number[], (card.sparklineDirection || "up") as "up" | "down")}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* AI Business Insights Panel */}
      <div className="bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-100 rounded-3xl p-4 sm:p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start space-x-3.5">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-purple-600/10 text-[#6B46C1] flex items-center justify-center shrink-0">
              <Sparkles className="w-4 sm:w-5 h-4 sm:h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-gray-800 break-normal">Binti Business Analyst</h4>
              <p className="text-xs text-gray-500 mt-1 leading-relaxed break-normal">
                Generate instant strategic insights about events cash flows, outstanding balances, and customized recommendations.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleGenerateAiReport}
            disabled={loadingAi}
            className="shrink-0 px-4 sm:px-5 py-2.5 bg-[#6B46C1] hover:bg-purple-800 text-white rounded-xl text-xs font-semibold shadow-lg shadow-[#6B46C1]/20 transition-all flex items-center justify-center space-x-2 disabled:opacity-50 w-full md:w-auto whitespace-nowrap"
          >
            {loadingAi ? (
              <span className="flex items-center space-x-2">
                <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Analyzing data...</span>
              </span>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Generate Business Analysis</span>
              </>
            )}
          </button>
        </div>

        {aiReport && (
          <div data-privacy-sensitive className="mt-4 sm:mt-5 p-4 sm:p-5 bg-white rounded-2xl border border-purple-100 shadow-inner prose prose-purple prose-sm max-w-none text-gray-700 whitespace-pre-line leading-relaxed text-xs sm:text-sm">
            <div className="font-bold text-[11px] sm:text-xs text-[#6B46C1] uppercase tracking-widest mb-2 sm:mb-3 flex items-center space-x-1.5">
              <span>● CURRENT REPORT GENERATED</span>
            </div>
            {aiReport}
          </div>
        )}
      </div>

      {/* Split layout: Recent Quotes & Recent Invoices */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
        {/* Recent Quotes */}
        <div className="glass-card p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4 sm:mb-5">
            <div>
              <h4 className="text-sm font-bold text-gray-800 break-normal">Recent Event Quotes</h4>
              <p className="text-[11px] sm:text-xs text-gray-500 mt-0.5 break-normal">Status of proposed event & hire packages.</p>
            </div>
            <button 
              type="button"
              onClick={() => setActiveTab("quotes")} 
              className="text-[#6B46C1] hover:text-purple-800 text-xs font-semibold flex items-center space-x-1 shrink-0 whitespace-nowrap"
            >
              <span>View all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
            <table className="w-full text-left border-collapse min-w-[480px]">
              <thead>
                <tr className="border-b border-gray-100 text-[10px] text-gray-400 uppercase tracking-wider">
                  <th className="pb-3 font-semibold whitespace-nowrap">Quote #</th>
                  <th className="pb-3 font-semibold whitespace-nowrap">Client</th>
                  <th className="pb-3 font-semibold whitespace-nowrap">Date</th>
                  <th className="pb-3 font-semibold whitespace-nowrap">Total</th>
                  <th className="pb-3 font-semibold text-right whitespace-nowrap">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {quotes.slice(0, 5).map((quote) => (
                  <tr key={quote.id} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="py-3.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onSelectQuote(quote)}
                        className="text-xs font-semibold text-[#6B46C1] hover:underline"
                      >
                        {quote.quoteNumber}
                      </button>
                    </td>
                    <td className="py-3.5">
                      <p className="text-xs font-medium text-gray-700 max-w-[140px] sm:max-w-none truncate">{quote.clientName}</p>
                    </td>
                    <td className="py-3.5 text-xs text-gray-500 whitespace-nowrap">{quote.quoteDate}</td>
                    <td data-privacy-sensitive className="py-3.5 text-xs font-bold text-gray-800 whitespace-nowrap">{formatCur(quote.grandTotal)}</td>
                    <td className="py-3.5 text-right whitespace-nowrap">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider whitespace-nowrap ${
                        quote.status === "converted" ? "bg-green-50 text-green-600" :
                        quote.status === "sent" ? "bg-blue-50 text-blue-600" :
                        quote.status === "draft" ? "bg-gray-100 text-gray-600" :
                        "bg-red-50 text-red-600"
                      }`}>
                        {quote.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Invoices */}
        <div className="glass-card p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4 sm:mb-5">
            <div>
              <h4 className="text-sm font-bold text-gray-800 break-normal">Recent Event Invoices</h4>
              <p className="text-[11px] sm:text-xs text-gray-500 mt-0.5 break-normal">Real-time status of pending, partial & settled invoices.</p>
            </div>
            <button 
              type="button"
              onClick={() => setActiveTab("invoices")} 
              className="text-[#6B46C1] hover:text-purple-800 text-xs font-semibold flex items-center space-x-1 shrink-0 whitespace-nowrap"
            >
              <span>View all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
            <table className="w-full text-left border-collapse min-w-[480px]">
              <thead>
                <tr className="border-b border-gray-100 text-[10px] text-gray-400 uppercase tracking-wider">
                  <th className="pb-3 font-semibold whitespace-nowrap">Invoice #</th>
                  <th className="pb-3 font-semibold whitespace-nowrap">Client</th>
                  <th className="pb-3 font-semibold whitespace-nowrap">Due Date</th>
                  <th className="pb-3 font-semibold whitespace-nowrap">Total</th>
                  <th className="pb-3 font-semibold text-right whitespace-nowrap">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {invoices.slice(0, 5).map((inv) => (
                  <tr key={inv.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="py-3.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onSelectInvoice(inv)}
                        className="text-xs font-semibold text-[#6B46C1] hover:underline"
                      >
                        {inv.invoiceNumber}
                      </button>
                    </td>
                    <td className="py-3.5">
                      <p className="text-xs font-medium text-gray-700 max-w-[140px] sm:max-w-none truncate">{inv.clientName}</p>
                    </td>
                    <td className="py-3.5 text-xs text-gray-500 whitespace-nowrap">{inv.dueDate}</td>
                    <td data-privacy-sensitive className="py-3.5 text-xs font-bold text-gray-800 whitespace-nowrap">{formatCur(inv.grandTotal)}</td>
                    <td className="py-3.5 text-right whitespace-nowrap">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider whitespace-nowrap ${
                        inv.status === "paid" ? "bg-green-100 text-green-700" :
                        inv.status === "partially_paid" ? "bg-amber-100 text-amber-700" :
                        inv.status === "overdue" ? "bg-red-100 text-red-700" :
                        inv.status === "pending" ? "bg-blue-100 text-blue-700" :
                        "bg-gray-100 text-gray-600"
                      }`}>
                        {(inv.status || 'draft').replace(/_/g, " ")}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
