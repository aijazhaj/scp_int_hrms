import React, { useState, useMemo, useEffect } from 'react';
import { Quotation, PurchaseOrder, Client, Project, QuotationLineItem, PurchaseOrderLineItem } from '../types';
import { 
  Plus, Trash2, Edit, Printer, Eye, Search, X, Calendar, 
  CheckCircle, AlertCircle, Receipt, FileSpreadsheet, Building2, 
  Wrench, ArrowRight, IndianRupee, FileText, Check, Clock, ShieldAlert, Truck
} from 'lucide-react';

interface FinanceProps {
  quotations: Quotation[];
  purchaseOrders: PurchaseOrder[];
  clients: Client[];
  projects: Project[];
  onAddQuotation: (newQuote: Quotation) => Promise<void>;
  onUpdateQuotation: (updatedQuote: Quotation) => Promise<void>;
  onDeleteQuotation: (id: string) => Promise<void>;
  onAddPurchaseOrder: (newPo: PurchaseOrder) => Promise<void>;
  onUpdatePurchaseOrder: (updatedPo: PurchaseOrder) => Promise<void>;
  onDeletePurchaseOrder: (id: string) => Promise<void>;
  initialSubTab?: 'quotations' | 'pos';
}

export default function Finance({
  quotations,
  purchaseOrders,
  clients,
  projects,
  onAddQuotation,
  onUpdateQuotation,
  onDeleteQuotation,
  onAddPurchaseOrder,
  onUpdatePurchaseOrder,
  onDeletePurchaseOrder,
  initialSubTab = 'quotations'
}: FinanceProps) {
  const [activeSubTab, setActiveSubTab] = useState<'quotations' | 'pos'>(initialSubTab);

  useEffect(() => {
    if (initialSubTab) {
      setActiveSubTab(initialSubTab);
    }
  }, [initialSubTab]);
  
  // Search and Filter States
  const [quoteSearch, setQuoteSearch] = useState('');
  const [quoteStatusFilter, setQuoteStatusFilter] = useState<string>('All');
  
  const [poSearch, setPoSearch] = useState('');
  const [poStatusFilter, setPoStatusFilter] = useState<string>('All');
  
  // Modals / View States
  const [activeQuoteForm, setActiveQuoteForm] = useState<{ mode: 'create' | 'edit'; data?: Quotation } | null>(null);
  const [activePoForm, setActivePoForm] = useState<{ mode: 'create' | 'edit'; data?: PurchaseOrder } | null>(null);
  
  const [previewQuote, setPreviewQuote] = useState<Quotation | null>(null);
  const [previewPo, setPreviewPo] = useState<PurchaseOrder | null>(null);

  // --- STATISTICS CALCULATIONS ---
  const stats = useMemo(() => {
    const totalQuoteAmt = quotations.reduce((acc, q) => acc + q.grand_total, 0);
    const approvedQuoteAmt = quotations
      .filter(q => q.status === 'Approved')
      .reduce((acc, q) => acc + q.grand_total, 0);
    const totalPoAmt = purchaseOrders.reduce((acc, p) => acc + p.grand_total, 0);
    const activePos = purchaseOrders.filter(p => p.status !== 'Closed').length;

    return {
      totalQuotes: quotations.length,
      totalQuoteAmt,
      approvedQuoteAmt,
      totalPos: purchaseOrders.length,
      totalPoAmt,
      activePos
    };
  }, [quotations, purchaseOrders]);

  // --- FILTERS & SEARCH PROCESS ---
  const filteredQuotations = useMemo(() => {
    return quotations.filter(q => {
      const matchesSearch = 
        q.quotation_number.toLowerCase().includes(quoteSearch.toLowerCase()) ||
        (q.client_name || '').toLowerCase().includes(quoteSearch.toLowerCase()) ||
        (q.project_name || '').toLowerCase().includes(quoteSearch.toLowerCase());
      
      const matchesStatus = quoteStatusFilter === 'All' || q.status === quoteStatusFilter;
      
      return matchesSearch && matchesStatus;
    });
  }, [quotations, quoteSearch, quoteStatusFilter]);

  const filteredPurchaseOrders = useMemo(() => {
    return purchaseOrders.filter(po => {
      const matchesSearch = 
        po.po_number.toLowerCase().includes(poSearch.toLowerCase()) ||
        po.vendor_name.toLowerCase().includes(poSearch.toLowerCase()) ||
        (po.project_name || '').toLowerCase().includes(poSearch.toLowerCase());
      
      const matchesStatus = poStatusFilter === 'All' || po.status === poStatusFilter;
      
      return matchesSearch && matchesStatus;
    });
  }, [purchaseOrders, poSearch, poStatusFilter]);


  // Helper: format money to Rupees nicely
  const formatRupees = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="space-y-6" id="finance-hub-viewport">
      {/* 1. Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2 tracking-tight">
            <Receipt className="w-7 h-7 text-indigo-600" />
            Finance & Corporate Ledger
          </h1>
          <p className="text-xs text-slate-500 font-medium font-sans">
            Oversee corporate quotations, manage supplier purchase orders, and track active commercial contracts in standard Indian Rupee (₹) format.
          </p>
        </div>
        
        {/* Sub-tab Switchers */}
        <div className="bg-slate-100 p-1 rounded-xl flex gap-1 border border-slate-200 shadow-inner">
          <button
            onClick={() => setActiveSubTab('quotations')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-black rounded-lg transition-all cursor-pointer ${
              activeSubTab === 'quotations'
                ? 'bg-white text-indigo-700 shadow-sm'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            Client Quotations ({quotations.length})
          </button>
          <button
            onClick={() => setActiveSubTab('pos')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-black rounded-lg transition-all cursor-pointer ${
              activeSubTab === 'pos'
                ? 'bg-white text-indigo-700 shadow-sm'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Receipt className="w-4 h-4" />
            Purchase Orders ({purchaseOrders.length})
          </button>
        </div>
      </div>

      {/* 2. Key Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Widget 1 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-150 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <FileSpreadsheet className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">Drafted Quotes</span>
            <strong className="text-lg font-black text-slate-800 block">{stats.totalQuotes} Quotes</strong>
            <span className="text-xs text-slate-500 font-semibold">{formatRupees(stats.totalQuoteAmt)} total value</span>
          </div>
        </div>

        {/* Widget 2 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-150 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">Approved Revenue</span>
            <strong className="text-lg font-black text-slate-800 block">{formatRupees(stats.approvedQuoteAmt)}</strong>
            <span className="text-xs text-slate-500 font-semibold">
              {quotations.filter(q => q.status === 'Approved').length} approved proposals
            </span>
          </div>
        </div>

        {/* Widget 3 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-150 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
            <Receipt className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">Purchase Orders</span>
            <strong className="text-lg font-black text-slate-800 block">{stats.totalPos} POs Issued</strong>
            <span className="text-xs text-slate-500 font-semibold">{formatRupees(stats.totalPoAmt)} commitments</span>
          </div>
        </div>

        {/* Widget 4 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-150 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">Pending POs</span>
            <strong className="text-lg font-black text-slate-800 block">{stats.activePos} Outstanding</strong>
            <span className="text-xs text-slate-500 font-semibold">Awaiting complete fulfillment</span>
          </div>
        </div>
      </div>

      {/* --- SUBTAB VIEW : CLIENT QUOTATIONS --- */}
      {activeSubTab === 'quotations' && (
        <div className="space-y-4 animate-fadeIn" id="quotations-view-panel">
          {/* Controls Bar */}
          <div className="bg-white p-4 rounded-xl border border-slate-150 shadow-xs flex flex-col md:flex-row gap-3 justify-between items-center">
            <div className="flex flex-1 flex-col sm:flex-row gap-2.5 w-full">
              {/* Search Bar */}
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by quote number, corporate client or job description..."
                  value={quoteSearch}
                  onChange={(e) => setQuoteSearch(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-slate-200 rounded-xl text-xs w-full focus:outline-none focus:ring-1 focus:ring-indigo-500 hover:border-slate-350"
                />
              </div>

              {/* Status Filter */}
              <select
                value={quoteStatusFilter}
                onChange={(e) => setQuoteStatusFilter(e.target.value)}
                className="border border-slate-200 p-2 text-xs rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white font-bold text-slate-700 min-w-[140px]"
              >
                <option value="All">All Statuses</option>
                <option value="Draft">Draft</option>
                <option value="Sent">Sent</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>

            <button
              onClick={() => setActiveQuoteForm({ mode: 'create' })}
              className="bg-indigo-650 hover:bg-indigo-700 text-white font-black text-xs p-2.5 px-4 rounded-xl flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer w-full md:w-auto justify-center"
            >
              <Plus className="w-4 h-4" />
              Generate Quotation
            </button>
          </div>

          {/* Quotations List */}
          <div className="bg-white rounded-2xl border border-slate-150 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-[11px] font-black uppercase text-slate-500 tracking-wider">
                    <th className="p-4 pl-6">Quote Reference</th>
                    <th className="p-4">Corporate Client / Site Job</th>
                    <th className="p-4">Dated</th>
                    <th className="p-4">Valid Until</th>
                    <th className="p-4 text-right">Grand Total</th>
                    <th className="p-4 text-center">Status</th>
                    <th className="p-4 pr-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredQuotations.length > 0 ? (
                    filteredQuotations.map((q) => (
                      <tr key={q.id} className="hover:bg-slate-50/55 transition-colors">
                        <td className="p-4 pl-6">
                          <span className="font-extrabold text-indigo-950 font-mono tracking-tight block">
                            {q.quotation_number}
                          </span>
                          <span className="text-[10px] text-slate-400 font-semibold">
                            {q.items.length} materials/service lines
                          </span>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-1.5">
                            <Building2 className="w-3.5 h-3.5 text-slate-400" />
                            <span className="font-extrabold text-slate-800">{q.client_name || 'Generic Prospect'}</span>
                          </div>
                          {q.project_name && (
                            <div className="flex items-center gap-1 mt-0.5 text-[10.5px] text-slate-500 font-medium">
                              <Wrench className="w-3 h-3 text-slate-450" />
                              <span>Job: {q.project_name}</span>
                            </div>
                          )}
                        </td>
                        <td className="p-4 font-mono text-slate-600 font-medium">{q.quotation_date}</td>
                        <td className="p-4 font-mono text-slate-600 font-medium">{q.valid_until || 'N/A'}</td>
                        <td className="p-4 text-right font-black text-indigo-950 font-mono">
                          {formatRupees(q.grand_total)}
                        </td>
                        <td className="p-4">
                          <div className="flex justify-center">
                            <span className={`px-2.5 py-1 text-[10px] font-black rounded-full border ${
                              q.status === 'Approved' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' :
                              q.status === 'Sent' ? 'bg-indigo-50 border-indigo-200 text-indigo-700' :
                              q.status === 'Draft' ? 'bg-slate-100 border-slate-300 text-slate-600' :
                              'bg-rose-50 border-rose-200 text-rose-700'
                            }`}>
                              {q.status}
                            </span>
                          </div>
                        </td>
                        <td className="p-4 pr-6 text-right">
                          <div className="flex justify-end gap-1.5">
                            <button
                              title="Print/Preview Document"
                              onClick={() => setPreviewQuote(q)}
                              className="p-1.5 text-slate-500 hover:text-indigo-650 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              title="Modify Quotation Details"
                              onClick={() => setActiveQuoteForm({ mode: 'edit', data: q })}
                              className="p-1.5 text-slate-500 hover:text-amber-650 hover:bg-amber-50 rounded-lg transition-colors cursor-pointer"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              title="Delete Quotation"
                              onClick={async () => {
                                if (confirm(`Remove quotation ${q.quotation_number} from system records?`)) {
                                  await onDeleteQuotation(q.id);
                                }
                              }}
                              className="p-1.5 text-slate-400 hover:text-red-650 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-400 italic font-medium font-sans">
                        No clients quotation proposals matching active search guidelines.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* --- SUBTAB VIEW : PURCHASE ORDERS --- */}
      {activeSubTab === 'pos' && (
        <div className="space-y-4 animate-fadeIn" id="purchase-orders-view-panel">
          {/* Controls Bar */}
          <div className="bg-white p-4 rounded-xl border border-slate-150 shadow-xs flex flex-col md:flex-row gap-3 justify-between items-center">
            <div className="flex flex-1 flex-col sm:flex-row gap-2.5 w-full">
              {/* Search Bar */}
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by PO number, supplier vendor, or active job..."
                  value={poSearch}
                  onChange={(e) => setPoSearch(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-slate-200 rounded-xl text-xs w-full focus:outline-none focus:ring-1 focus:ring-indigo-500 hover:border-slate-350"
                />
              </div>

              {/* Status Filter */}
              <select
                value={poStatusFilter}
                onChange={(e) => setPoStatusFilter(e.target.value)}
                className="border border-slate-200 p-2 text-xs rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white font-bold text-slate-700 min-w-[140px]"
              >
                <option value="All">All Statuses</option>
                <option value="Draft">Draft</option>
                <option value="Sent">Sent</option>
                <option value="Approved">Approved</option>
                <option value="Received">Received</option>
                <option value="Closed">Closed</option>
              </select>
            </div>

            <button
              onClick={() => setActivePoForm({ mode: 'create' })}
              className="bg-indigo-650 hover:bg-indigo-700 text-white font-black text-xs p-2.5 px-4 rounded-xl flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer w-full md:w-auto justify-center"
            >
              <Plus className="w-4 h-4" />
              Issue Purchase Order
            </button>
          </div>

          {/* PO List */}
          <div className="bg-white rounded-2xl border border-slate-150 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-[11px] font-black uppercase text-slate-500 tracking-wider">
                    <th className="p-4 pl-6">PO Reference</th>
                    <th className="p-4">Vendor / Supplier Details</th>
                    <th className="p-4">PO Issued Date</th>
                    <th className="p-4">Delivery Date</th>
                    <th className="p-4 text-right">Grand Total</th>
                    <th className="p-4 text-center">Status</th>
                    <th className="p-4 pr-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredPurchaseOrders.length > 0 ? (
                    filteredPurchaseOrders.map((po) => (
                      <tr key={po.id} className="hover:bg-slate-50/55 transition-colors">
                        <td className="p-4 pl-6">
                          <span className="font-extrabold text-indigo-950 font-mono tracking-tight block">
                            {po.po_number}
                          </span>
                          <span className="text-[10px] text-slate-400 font-semibold">
                            {po.items.length} inventory rows
                          </span>
                        </td>
                        <td className="p-4">
                          <div className="font-extrabold text-slate-800">{po.vendor_name}</div>
                          {po.project_name && (
                            <div className="flex items-center gap-1 mt-0.5 text-[10.5px] text-slate-500 font-medium">
                              <Wrench className="w-3 h-3 text-slate-450" />
                              <span>Connected Job: {po.project_name}</span>
                            </div>
                          )}
                        </td>
                        <td className="p-4 font-mono text-slate-600 font-medium">{po.po_date}</td>
                        <td className="p-4 font-mono text-slate-600 font-medium">{po.delivery_date || 'Awaiting scheduling'}</td>
                        <td className="p-4 text-right font-black text-indigo-950 font-mono">
                          {formatRupees(po.grand_total)}
                        </td>
                        <td className="p-4">
                          <div className="flex justify-center">
                            <span className={`px-2.5 py-1 text-[10px] font-black rounded-full border ${
                              po.status === 'Closed' ? 'bg-slate-100 border-slate-300 text-slate-600' :
                              po.status === 'Received' ? 'bg-emerald-50 border-emerald-250 text-emerald-700' :
                              po.status === 'Approved' ? 'bg-blue-50 border-blue-200 text-blue-700' :
                              po.status === 'Sent' ? 'bg-indigo-50 border-indigo-200 text-indigo-700' :
                              'bg-amber-50 border-amber-200 text-amber-700'
                            }`}>
                              {po.status}
                            </span>
                          </div>
                        </td>
                        <td className="p-4 pr-6 text-right">
                          <div className="flex justify-end gap-1.5">
                            <button
                              title="Print/Preview Document"
                              onClick={() => setPreviewPo(po)}
                              className="p-1.5 text-slate-500 hover:text-indigo-650 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              title="Modify Purchase Order"
                              onClick={() => setActivePoForm({ mode: 'edit', data: po })}
                              className="p-1.5 text-slate-500 hover:text-amber-650 hover:bg-amber-50 rounded-lg transition-colors cursor-pointer"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              title="Delete PO Record"
                              onClick={async () => {
                                if (confirm(`Delete the purchase order record ${po.po_number} from database state?`)) {
                                  await onDeletePurchaseOrder(po.id);
                                }
                              }}
                              className="p-1.5 text-slate-400 hover:text-red-650 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-400 italic font-medium font-sans">
                        No purchase order records matching search criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* --- FORM MODAL: CREATE / EDIT CLIENT QUOTATION --- */}
      {activeQuoteForm && (
        <QuotationFormModal
          mode={activeQuoteForm.mode}
          initialData={activeQuoteForm.data}
          clients={clients}
          projects={projects}
          onClose={() => setActiveQuoteForm(null)}
          onAdd={onAddQuotation}
          onUpdate={onUpdateQuotation}
          formatRupees={formatRupees}
        />
      )}

      {/* --- FORM MODAL: CREATE / EDIT PURCHASE ORDER --- */}
      {activePoForm && (
        <PurchaseOrderFormModal
          mode={activePoForm.mode}
          initialData={activePoForm.data}
          clients={clients}
          projects={projects}
          onClose={() => setActivePoForm(null)}
          onAdd={onAddPurchaseOrder}
          onUpdate={onUpdatePurchaseOrder}
          formatRupees={formatRupees}
        />
      )}

      {/* --- DOCUMENT PRINT PREVIEW MODAL: QUOTATION --- */}
      {previewQuote && (
        <QuotationPreviewModal
          quote={previewQuote}
          onClose={() => setPreviewQuote(null)}
          formatRupees={formatRupees}
        />
      )}

      {/* --- DOCUMENT PRINT PREVIEW MODAL: PURCHASE ORDER --- */}
      {previewPo && (
        <PurchaseOrderPreviewModal
          po={previewPo}
          onClose={() => setPreviewPo(null)}
          formatRupees={formatRupees}
        />
      )}

    </div>
  );
}

// ==========================================================
// SUB-COMPONENT: CLIENT QUOTATION FORM MODAL
// ==========================================================
interface QuotationFormModalProps {
  mode: 'create' | 'edit';
  initialData?: Quotation;
  clients: Client[];
  projects: Project[];
  onClose: () => void;
  onAdd: (q: Quotation) => Promise<void>;
  onUpdate: (q: Quotation) => Promise<void>;
  formatRupees: (val: number) => string;
}

function QuotationFormModal({
  mode,
  initialData,
  clients,
  projects,
  onClose,
  onAdd,
  onUpdate,
  formatRupees
}: QuotationFormModalProps) {
  const [quotationNumber, setQuotationNumber] = useState(
    initialData?.quotation_number || `QT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`
  );
  const [clientId, setClientId] = useState(initialData?.client_id || '');
  const [projectId, setProjectId] = useState(initialData?.project_id || '');
  const [quotationDate, setQuotationDate] = useState(initialData?.quotation_date || new Date().toISOString().split('T')[0]);
  const [validUntil, setValidUntil] = useState(initialData?.valid_until || '');
  const [status, setStatus] = useState<Quotation['status']>(initialData?.status || 'Draft');
  const [taxRate, setTaxRate] = useState<number>(initialData?.tax_rate !== undefined ? initialData.tax_rate : 18);
  const [discountAmount, setDiscountAmount] = useState<number>(initialData?.discount_amount || 0);
  const [terms, setTerms] = useState(initialData?.terms_conditions || '1. Terms: 50% advance check payment with remaining 50% paid immediately upon successful installation / system commissioning.\n2. Rate valid for 30 business days.');
  const [notes, setNotes] = useState(initialData?.notes || 'HVAC project deployment quotes. Material charges details appended in items ledger.');

  const [items, setItems] = useState<QuotationLineItem[]>(
    initialData?.items || [
      { description: 'Split Direct Expansion AC Unit 1.5Ton (Inverter copper coil)', unit: 'set', unit_price: 45000, quantity: 2, total: 90000 },
      { description: 'Wall Mounting bracket & structural vibration pads', unit: 'piece', unit_price: 1500, quantity: 2, total: 3000 }
    ]
  );

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Line item change triggers
  const handleItemFieldChange = (index: number, field: keyof QuotationLineItem, value: any) => {
    const updatedItems = [...items];
    const item = { ...updatedItems[index] };

    if (field === 'description') {
      item.description = value;
    } else if (field === 'unit') {
      item.unit = value;
    } else {
      const numVal = Math.max(0, Number(value) || 0);
      if (field === 'quantity') {
        item.quantity = numVal;
      } else if (field === 'unit_price') {
        item.unit_price = numVal;
      }
    }
    // Calculate total on change
    item.total = item.quantity * item.unit_price;
    updatedItems[index] = item;
    setItems(updatedItems);
  };

  const handleAddItemRow = () => {
    setItems([...items, { description: '', unit: 'set', unit_price: 0, quantity: 1, total: 0 }]);
  };

  const handleRemoveItemRow = (index: number) => {
    if (items.length <= 1) return;
    setItems(items.filter((_, idx) => idx !== index));
  };

  // Math Computations
  const subtotal = useMemo(() => {
    return items.reduce((acc, item) => acc + item.total, 0);
  }, [items]);

  const taxAmount = useMemo(() => {
    return Math.round(subtotal * (taxRate / 100));
  }, [subtotal, taxRate]);

  const grandTotal = useMemo(() => {
    return Math.max(0, subtotal + taxAmount - discountAmount);
  }, [subtotal, taxAmount, discountAmount]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientId) {
      alert("Please select a Corporate Client.");
      return;
    }
    setIsSubmitting(true);

    const clientObj = clients.find(c => c.id === clientId);
    const projObj = projects.find(p => p.id === projectId);

    const packedQuotation: Quotation = {
      id: initialData?.id || `qt_${Date.now()}`,
      quotation_number: quotationNumber,
      client_id: clientId,
      client_name: clientObj ? clientObj.client_name : '',
      project_id: projectId || undefined,
      project_name: projObj ? projObj.name : undefined,
      quotation_date: quotationDate,
      valid_until: validUntil,
      status,
      subtotal,
      tax_rate: taxRate,
      tax_amount: taxAmount,
      discount_amount: discountAmount,
      grand_total: grandTotal,
      terms_conditions: terms,
      notes,
      items
    };

    try {
      if (mode === 'create') {
        await onAdd(packedQuotation);
      } else {
        await onUpdate(packedQuotation);
      }
      onClose();
    } catch (_) {
      alert("Failed to submit quotation. Trace server log stream.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 overflow-y-auto animate-fade-in">
      <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-4xl shadow-2xl overflow-hidden mt-10 mb-10 flex flex-col max-h-[90vh]">
        
        {/* Header decoration */}
        <div className="p-5 bg-slate-50 border-b border-slate-150 flex justify-between items-center shrink-0">
          <div>
            <h3 className="text-sm font-black text-slate-900 tracking-tight flex items-center gap-1.5">
              <FileSpreadsheet className="w-5 h-5 text-indigo-600" />
              {mode === 'create' ? 'Assemble Commercial Client Quotation' : `Configure Quotation Document: ${quotationNumber}`}
            </h3>
            <p className="text-[11px] text-slate-500 font-sans font-medium mt-0.5">
              Enter itemized products, labor parameters, taxes, and validity terms. Computed aggregates auto-save directly to live SQL.
            </p>
          </div>
          <button 
            type="button" 
            onClick={onClose} 
            className="p-1 px-3 bg-slate-150 hover:bg-slate-200 text-xs font-black rounded-lg cursor-pointer text-slate-800 transition-colors"
          >
            Cancel
          </button>
        </div>

        {/* Modal Form body scrollable */}
        <form onSubmit={onSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4.5">
            {/* Col 1 */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-500 uppercase font-mono tracking-wider">Quote Reference No.*</label>
              <input
                type="text"
                required
                className="w-full text-xs font-bold border border-slate-250 p-2.5 rounded-xl font-mono focus:ring-1 focus:ring-indigo-500 outline-none"
                value={quotationNumber}
                onChange={(e) => setQuotationNumber(e.target.value)}
              />
            </div>

            {/* Col 2 */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-500 uppercase font-mono tracking-wider">Quote Date*</label>
              <input
                type="date"
                required
                className="w-full text-xs font-semibold border border-slate-250 p-2.5 rounded-xl focus:ring-1 focus:ring-indigo-500 outline-none"
                value={quotationDate}
                onChange={(e) => setQuotationDate(e.target.value)}
              />
            </div>

            {/* Col 3 */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-500 uppercase font-mono tracking-wider">Valid Until</label>
              <input
                type="date"
                placeholder="Validity expiration"
                className="w-full text-xs font-semibold border border-slate-250 p-2.5 rounded-xl focus:ring-1 focus:ring-indigo-500 outline-none"
                value={validUntil}
                onChange={(e) => setValidUntil(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4.5">
            {/* Client Picker */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-500 uppercase font-mono tracking-wider">Corporate Client Link*</label>
              <select
                required
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                className="w-full text-xs font-bold border border-slate-250 p-2.5 rounded-xl bg-white focus:ring-1 focus:ring-indigo-500 outline-none"
              >
                <option value="">-- Choose Corporate Client --</option>
                {clients.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.client_name} - ({c.client_type})
                  </option>
                ))}
              </select>
            </div>

            {/* Project Picker */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-500 uppercase font-mono tracking-wider">Related HVAC Job / Project Link</label>
              <select
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="w-full text-xs font-semibold border border-slate-250 p-2.5 rounded-xl bg-white focus:ring-1 focus:ring-indigo-500 outline-none"
              >
                <option value="">-- Optional (Unlinked / General Inquiry) --</option>
                {projects.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.job_type})
                  </option>
                ))}
              </select>
            </div>

            {/* Status Picker */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-500 uppercase font-mono tracking-wider">Document Operational Status*</label>
              <select
                required
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full text-xs font-bold border border-slate-250 p-2.5 rounded-xl bg-white focus:ring-1 focus:ring-indigo-500 outline-none"
              >
                <option value="Draft">Draft</option>
                <option value="Sent">Sent (Awaiting customer reply)</option>
                <option value="Approved">Approved (Convert to contract)</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>

          {/* DYNAMIC LINE ITEMS */}
          <div className="space-y-3.5 pt-2">
            <div className="flex justify-between items-center">
              <h4 className="text-xs font-black text-slate-750 uppercase tracking-wide">Itemized Products & Installation Material Ledger</h4>
              <button
                type="button"
                onClick={handleAddItemRow}
                className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-extrabold text-[10.5px] p-1.5 px-3 rounded-lg border border-indigo-200 flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Item Line
              </button>
            </div>

            {/* Ledger table editable */}
            <div className="border border-slate-150 rounded-xl overflow-hidden bg-slate-50/50">
              <table className="w-full text-left font-sans text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100/85 border-b border-slate-200 text-[10.5px] font-bold text-slate-500 uppercase font-mono">
                    <th className="p-3 pl-4">Item Description*</th>
                    <th className="p-3 w-20">Unit</th>
                    <th className="p-3 w-24">Price (₹)*</th>
                    <th className="p-3 w-20">Qty*</th>
                    <th className="p-3 w-28 text-right">Row Net Total</th>
                    <th className="p-3 w-12 pr-4 text-center"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150">
                  {items.map((item, index) => (
                    <tr key={index} className="bg-white hover:bg-slate-50/40">
                      <td className="p-2 pl-4">
                        <input
                          type="text"
                          required
                          placeholder="e.g. Copper wiring, installation labor, ducting layout, etc."
                          value={item.description}
                          onChange={(e) => handleItemFieldChange(index, 'description', e.target.value)}
                          className="w-full p-2 text-xs border border-slate-200 rounded-lg outline-none focus:border-indigo-400 font-semibold"
                        />
                      </td>
                      <td className="p-2">
                        <select
                          value={item.unit}
                          onChange={(e) => handleItemFieldChange(index, 'unit', e.target.value)}
                          className="w-full p-2 text-xs border border-slate-200 rounded-lg bg-white outline-none"
                        >
                          <option value="set">set</option>
                          <option value="piece">piece</option>
                          <option value="meter">meter</option>
                          <option value="hours">hours</option>
                          <option value="lot">lot</option>
                          <option value="kg">kg</option>
                        </select>
                      </td>
                      <td className="p-2">
                        <input
                          type="number"
                          required
                          min="0"
                          value={item.unit_price}
                          onChange={(e) => handleItemFieldChange(index, 'unit_price', e.target.value)}
                          className="w-full p-2 text-xs border border-slate-200 rounded-lg text-right font-mono"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="number"
                          required
                          min="1"
                          value={item.quantity}
                          onChange={(e) => handleItemFieldChange(index, 'quantity', e.target.value)}
                          className="w-full p-2 text-xs border border-slate-200 rounded-lg text-center font-mono"
                        />
                      </td>
                      <td className="p-2 text-right font-bold text-slate-800 font-mono pr-4 select-none">
                        {formatRupees(item.total)}
                      </td>
                      <td className="p-2 pr-4 text-center">
                        <button
                          type="button"
                          onClick={() => handleRemoveItemRow(index)}
                          disabled={items.length <= 1}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* LOWER SECTION: TERMS, NOTES & SUMMARY BOX */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            
            {/* Left side text blocks */}
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-500 uppercase font-mono tracking-wider">Terms & Corporate Conditions</label>
                <textarea
                  rows={4}
                  className="w-full text-slate-700 text-xs border border-slate-250 p-2.5 rounded-xl font-sans focus:ring-1 focus:ring-indigo-500 outline-none leading-relaxed"
                  value={terms}
                  onChange={(e) => setTerms(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-500 uppercase font-mono tracking-wider">Manager Notes / Remarks (Internal)</label>
                <textarea
                  rows={2}
                  className="w-full text-slate-700 text-xs border border-slate-250 p-2.5 rounded-xl font-sans focus:ring-1 focus:ring-indigo-500 outline-none leading-relaxed"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </div>

            {/* Right side aggregations summary card */}
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 flex flex-col justify-between">
              <span className="text-[10px] font-black text-indigo-950 uppercase tracking-wider font-mono border-b border-indigo-100 pb-2 mb-2 block">
                Quote Ledger Financial Aggregates
              </span>

              <div className="space-y-3 font-sans text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal Amount:</span>
                  <span className="font-semibold font-mono text-slate-800">{formatRupees(subtotal)}</span>
                </div>

                <div className="flex justify-between items-center text-slate-600 gap-4">
                  <span className="flex items-center gap-1.5">
                    Taxes / Corporate GST %:
                    <input
                      type="number"
                      min="0"
                      max="100"
                      className="w-12 text-center text-xs p-1 border border-slate-350 focus:border-indigo-400 rounded bg-white font-semibold font-mono"
                      value={taxRate}
                      onChange={(e) => setTaxRate(Math.max(0, parseInt(e.target.value) || 0))}
                    />
                  </span>
                  <span className="font-semibold font-mono text-slate-800">{formatRupees(taxAmount)}</span>
                </div>

                <div className="flex justify-between items-center text-slate-600 gap-4">
                  <span className="flex items-center gap-1.5">
                    Discount / Deductions (₹):
                    <input
                      type="number"
                      min="0"
                      className="w-24 text-right text-xs p-1 border border-slate-350 focus:border-indigo-400 rounded bg-white font-semibold font-mono"
                      value={discountAmount}
                      onChange={(e) => setDiscountAmount(Math.max(0, parseInt(e.target.value) || 0))}
                    />
                  </span>
                  <span className="font-semibold font-mono text-slate-800">- {formatRupees(discountAmount)}</span>
                </div>

                <div className="flex justify-between items-center text-slate-900 border-t border-slate-200 pt-3.5 mt-2">
                  <strong className="text-slate-900 text-sm tracking-tight font-black">Grand Total (Tax Included)</strong>
                  <span className="text-base font-black font-mono text-indigo-700">{formatRupees(grandTotal)}</span>
                </div>
              </div>
            </div>

          </div>

          {/* Form Actions */}
          <div className="flex justify-end gap-3 border-t border-slate-150 pt-5 mt-2 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all cursor-pointer"
            >
              Discard Forms
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-indigo-650 hover:bg-indigo-700 disabled:opacity-50 text-white font-black text-xs px-6 py-2.5 rounded-xl shadow-md transition-all cursor-pointer"
            >
              {isSubmitting ? 'Syncing Schema...' : mode === 'create' ? 'Publish Quotation Document' : 'Update Quotation Record'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}

// ==========================================================
// SUB-COMPONENT: PURCHASE ORDER FORM MODAL
// ==========================================================
interface PurchaseOrderFormModalProps {
  mode: 'create' | 'edit';
  initialData?: PurchaseOrder;
  clients: Client[];
  projects: Project[];
  onClose: () => void;
  onAdd: (po: PurchaseOrder) => Promise<void>;
  onUpdate: (po: PurchaseOrder) => Promise<void>;
  formatRupees: (val: number) => string;
}

function PurchaseOrderFormModal({
  mode,
  initialData,
  clients,
  projects,
  onClose,
  onAdd,
  onUpdate,
  formatRupees
}: PurchaseOrderFormModalProps) {
  const [poNumber, setPoNumber] = useState(
    initialData?.po_number || `PO-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`
  );
  
  // Vendor Info
  const [vendorName, setVendorName] = useState(initialData?.vendor_name || '');
  const [vendorAddress, setVendorAddress] = useState(initialData?.vendor_address || 'Delhi HVAC Supply Warehouse, Okhla Phase III, New Delhi');
  const [vendorGst, setVendorGst] = useState(initialData?.vendor_gst || '07AAAAA1111A1Z1');
  
  // Clients/Projects details (linked)
  const [clientId, setClientId] = useState(initialData?.client_id || '');
  const [projectId, setProjectId] = useState(initialData?.project_id || '');
  
  const [poDate, setPoDate] = useState(initialData?.po_date || new Date().toISOString().split('T')[0]);
  const [deliveryDate, setDeliveryDate] = useState(initialData?.delivery_date || '');
  const [status, setStatus] = useState<PurchaseOrder['status']>(initialData?.status || 'Draft');
  
  const [taxRate, setTaxRate] = useState<number>(initialData?.tax_rate !== undefined ? initialData.tax_rate : 18);
  const [shippingCost, setShippingCost] = useState<number>(initialData?.shipping_handling || 1200);
  const [paymentTerms, setPaymentTerms] = useState(initialData?.payment_terms || 'Net 30');
  const [notes, setNotes] = useState(initialData?.notes || 'Raw copper coil tubing and safety gear required for active site technicians.');

  const [items, setItems] = useState<PurchaseOrderLineItem[]>(
    initialData?.items || [
      { description: 'Premium grade insulated copper tubing (1/4" & 1/2" dia, 15m rolls)', quantity: 5, unit_price: 3800, total: 19000 },
      { description: 'R-410A Refrigerant Cylinders (Net weight 10kg canister)', quantity: 3, unit_price: 6500, total: 19500 }
    ]
  );
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleItemFieldChange = (index: number, field: keyof PurchaseOrderLineItem, value: any) => {
    const updatedItems = [...items];
    const item = { ...updatedItems[index] };

    if (field === 'description') {
      item.description = value;
    } else {
      const numVal = Math.max(0, Number(value) || 0);
      if (field === 'quantity') {
        item.quantity = numVal;
      } else if (field === 'unit_price') {
        item.unit_price = numVal;
      }
    }
    // Calculate total on change
    item.total = item.quantity * item.unit_price;
    updatedItems[index] = item;
    setItems(updatedItems);
  };

  const handleAddItemRow = () => {
    setItems([...items, { description: '', quantity: 1, unit_price: 0, total: 0 }]);
  };

  const handleRemoveItemRow = (index: number) => {
    if (items.length <= 1) return;
    setItems(items.filter((_, idx) => idx !== index));
  };

  const subtotal = useMemo(() => {
    return items.reduce((acc, item) => acc + item.total, 0);
  }, [items]);

  const taxAmount = useMemo(() => {
    return Math.round(subtotal * (taxRate / 100));
  }, [subtotal, taxRate]);

  const grandTotal = useMemo(() => {
    return Math.max(0, subtotal + taxAmount + shippingCost);
  }, [subtotal, taxAmount, shippingCost]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vendorName) {
      alert("Please provide the Vendor/Supplier Name.");
      return;
    }
    setIsSubmitting(true);

    const clientObj = clients.find(c => c.id === clientId);
    const projObj = projects.find(p => p.id === projectId);

    const packedPo: PurchaseOrder = {
      id: initialData?.id || `po_${Date.now()}`,
      po_number: poNumber,
      vendor_name: vendorName,
      vendor_address: vendorAddress,
      vendor_gst: vendorGst,
      client_id: clientId || undefined,
      client_name: clientObj ? clientObj.client_name : undefined,
      project_id: projectId || undefined,
      project_name: projObj ? projObj.name : undefined,
      po_date: poDate,
      delivery_date: deliveryDate,
      status,
      subtotal,
      tax_rate: taxRate,
      tax_amount: taxAmount,
      shipping_handling: shippingCost,
      grand_total: grandTotal,
      payment_terms: paymentTerms,
      notes,
      items
    };

    try {
      if (mode === 'create') {
        await onAdd(packedPo);
      } else {
        await onUpdate(packedPo);
      }
      onClose();
    } catch (_) {
      alert("Failed to submit purchase order. Trace server logs.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 overflow-y-auto animate-fade-in">
      <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-4xl shadow-2xl overflow-hidden mt-10 mb-10 flex flex-col max-h-[90vh]">
        
        {/* Header decoration */}
        <div className="p-5 bg-slate-50 border-b border-slate-150 flex justify-between items-center shrink-0">
          <div>
            <h3 className="text-sm font-black text-slate-900 tracking-tight flex items-center gap-1.5">
              <Receipt className="w-5 h-5 text-indigo-600" />
              {mode === 'create' ? 'Issue New Commercial Purchase Order' : `Modify Purchase Order: ${poNumber}`}
            </h3>
            <p className="text-[11px] text-slate-500 font-sans font-medium mt-0.5">
              Set details for supplier materials, linked job sights, freight values, and save to Neon Postgres live tables.
            </p>
          </div>
          <button 
            type="button" 
            onClick={onClose} 
            className="p-1 px-3 bg-slate-150 hover:bg-slate-200 text-xs font-black rounded-lg cursor-pointer text-slate-800 transition-colors"
          >
            Cancel
          </button>
        </div>

        {/* Modal Form body scrollable */}
        <form onSubmit={onSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4.5">
            {/* Col 1 */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-500 uppercase font-mono tracking-wider">Purchase Order No.*</label>
              <input
                type="text"
                required
                className="w-full text-xs font-bold border border-slate-250 p-2.5 rounded-xl font-mono focus:ring-1 focus:ring-indigo-500 outline-none"
                value={poNumber}
                onChange={(e) => setPoNumber(e.target.value)}
              />
            </div>

            {/* Col 2 */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-500 uppercase font-mono tracking-wider">PO Date*</label>
              <input
                type="date"
                required
                className="w-full text-xs font-semibold border border-slate-250 p-2.5 rounded-xl focus:ring-1 focus:ring-indigo-500 outline-none"
                value={poDate}
                onChange={(e) => setPoDate(e.target.value)}
              />
            </div>

            {/* Col 3 */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-500 uppercase font-mono tracking-wider">Expected Delivery Date</label>
              <input
                type="date"
                className="w-full text-xs font-semibold border border-slate-250 p-2.5 rounded-xl focus:ring-1 focus:ring-indigo-500 outline-none"
                value={deliveryDate}
                onChange={(e) => setDeliveryDate(e.target.value)}
              />
            </div>
          </div>

          {/* VENDOR INFORMATION ROW */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
            <h4 className="text-[10.5px] font-black text-indigo-950 uppercase tracking-wide">Supplier / Material Vendor Metadata</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4.5">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase font-sans">Vendor Business Name*</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Voltas Distributing Inc"
                  className="w-full text-xs font-semibold border border-slate-250 p-2.5 rounded-xl focus:ring-1 focus:ring-indigo-500 outline-none bg-white"
                  value={vendorName}
                  onChange={(e) => setVendorName(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase font-sans">Vendor Address Location</label>
                <input
                  type="text"
                  placeholder="Street and warehouse point"
                  className="w-full text-xs font-semibold border border-slate-250 p-2.5 rounded-xl focus:ring-1 focus:ring-indigo-500 outline-none bg-white"
                  value={vendorAddress}
                  onChange={(e) => setVendorAddress(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase font-sans">Vendor GST Registrations</label>
                <input
                  type="text"
                  placeholder="e.g. 07AAABBB1234A1Z1"
                  className="w-full text-xs font-semibold border border-slate-250 p-2.5 rounded-xl focus:ring-1 focus:ring-indigo-500 outline-none font-mono bg-white"
                  value={vendorGst}
                  onChange={(e) => setVendorGst(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4.5">
            {/* Client Picker */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-500 uppercase font-mono tracking-wider">Associated Corporate Client Link</label>
              <select
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                className="w-full text-xs font-semibold border border-slate-250 p-2.5 rounded-xl bg-white focus:ring-1 focus:ring-indigo-500 outline-none"
              >
                <option value="">-- Choose Corporate Client (Optional) --</option>
                {clients.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.client_name}
                  </option>
                ))}
              </select>
            </div>

            {/* Project Picker */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-500 uppercase font-mono tracking-wider">Linked HVAC Job (Project)</label>
              <select
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="w-full text-xs font-semibold border border-slate-250 p-2.5 rounded-xl bg-white focus:ring-1 focus:ring-indigo-500 outline-none"
              >
                <option value="">-- Choose HVAC Project (Optional) --</option>
                {projects.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.job_type})
                  </option>
                ))}
              </select>
            </div>

            {/* Status Picker */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-500 uppercase font-mono tracking-wider">Operational Status*</label>
              <select
                required
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full text-xs font-bold border border-slate-250 p-2.5 rounded-xl bg-white focus:ring-1 focus:ring-indigo-500 outline-none"
              >
                <option value="Draft">Draft</option>
                <option value="Sent">Sent to Vendor</option>
                <option value="Approved">Approved / Procured</option>
                <option value="Received">Inventory Received</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
          </div>

          {/* DYNAMIC LINE ITEMS */}
          <div className="space-y-3.5 pt-2">
            <div className="flex justify-between items-center">
              <h4 className="text-xs font-black text-slate-750 uppercase tracking-wide">Inventory Materials & Tool Supply Lines</h4>
              <button
                type="button"
                onClick={handleAddItemRow}
                className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-extrabold text-[10.5px] p-1.5 px-3 rounded-lg border border-indigo-200 flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Item Line
              </button>
            </div>

            {/* Ledger table editable */}
            <div className="border border-slate-150 rounded-xl overflow-hidden bg-slate-50/50">
              <table className="w-full text-left font-sans text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100/85 border-b border-slate-200 text-[10.5px] font-bold text-slate-500 uppercase font-mono">
                    <th className="p-3 pl-4">Material / Product Description*</th>
                    <th className="p-3 w-28 text-right">Unit Net Price (₹)*</th>
                    <th className="p-3 w-24 text-center">Quantity*</th>
                    <th className="p-3 w-32 text-right border-l border-slate-150">Aggregate Code Net</th>
                    <th className="p-3 w-12 pr-4 text-center"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150">
                  {items.map((item, index) => (
                    <tr key={index} className="bg-white hover:bg-slate-50/40">
                      <td className="p-2 pl-4">
                        <input
                          type="text"
                          required
                          placeholder="e.g. Copper wire rolls, HVAC tools, gas filters, thermostat modules..."
                          value={item.description}
                          onChange={(e) => handleItemFieldChange(index, 'description', e.target.value)}
                          className="w-full p-2 text-xs border border-slate-200 rounded-lg outline-none focus:border-indigo-400 font-semibold"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="number"
                          required
                          min="0"
                          value={item.unit_price}
                          onChange={(e) => handleItemFieldChange(index, 'unit_price', e.target.value)}
                          className="w-full p-2 text-xs border border-slate-200 rounded-lg text-right font-mono"
                        />
                      </td>
                      <td className="p-2 text-center">
                        <input
                          type="number"
                          required
                          min="1"
                          value={item.quantity}
                          onChange={(e) => handleItemFieldChange(index, 'quantity', e.target.value)}
                          className="w-16 p-2 text-xs border border-slate-200 rounded-lg text-center font-mono inline-block"
                        />
                      </td>
                      <td className="p-2 text-right font-bold text-slate-800 font-mono pr-4 select-none border-l border-slate-150 bg-slate-50/25">
                        {formatRupees(item.total)}
                      </td>
                      <td className="p-2 pr-4 text-center">
                        <button
                          type="button"
                          onClick={() => handleRemoveItemRow(index)}
                          disabled={items.length <= 1}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* LOWER SECTION: PAYMENT DETAILS & ESTIMATOR BOX */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            
            {/* Left side parameters */}
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-500 uppercase font-mono tracking-wider">Contractual Payment Terms</label>
                <input
                  type="text"
                  placeholder="e.g. Net 30, COD, 30% advance with 70% immediate verification"
                  className="w-full text-xs font-semibold border border-slate-250 p-2.5 rounded-xl focus:ring-1 focus:ring-indigo-500 outline-none"
                  value={paymentTerms}
                  onChange={(e) => setPaymentTerms(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-500 uppercase font-mono tracking-wider">Fulfillment & Operations Notes</label>
                <textarea
                  rows={3}
                  className="w-full text-slate-700 text-xs border border-slate-250 p-2.5 rounded-xl font-sans focus:ring-1 focus:ring-indigo-500 outline-none leading-relaxed"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </div>

            {/* Right side aggregations summary card */}
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 flex flex-col justify-between">
              <span className="text-[10px] font-black text-indigo-950 uppercase tracking-wider font-mono border-b border-indigo-100 pb-2 mb-2 block">
                Purchase Order Aggregate Commitments
              </span>

              <div className="space-y-3 font-sans text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Gross Items Subtotal:</span>
                  <span className="font-semibold font-mono text-slate-800">{formatRupees(subtotal)}</span>
                </div>

                <div className="flex justify-between items-center text-slate-600 gap-4">
                  <span className="flex items-center gap-1.5">
                    Central/State GST %:
                    <input
                      type="number"
                      min="0"
                      max="100"
                      className="w-12 text-center text-xs p-1 border border-slate-350 focus:border-indigo-400 rounded bg-white font-semibold font-mono"
                      value={taxRate}
                      onChange={(e) => setTaxRate(Math.max(0, parseInt(e.target.value) || 0))}
                    />
                  </span>
                  <span className="font-semibold font-mono text-slate-800">{formatRupees(taxAmount)}</span>
                </div>

                <div className="flex justify-between items-center text-slate-600 gap-4">
                  <span className="flex items-center gap-1.5">
                    Shipping & Handling Cost (₹):
                    <input
                      type="number"
                      min="0"
                      className="w-24 text-right text-xs p-1 border border-slate-350 focus:border-indigo-400 rounded bg-white font-semibold font-mono"
                      value={shippingCost}
                      onChange={(e) => setShippingCost(Math.max(0, parseInt(e.target.value) || 0))}
                    />
                  </span>
                  <span className="font-semibold font-mono text-slate-800">+{formatRupees(shippingCost)}</span>
                </div>

                <div className="flex justify-between items-center text-slate-900 border-t border-slate-200 pt-3.5 mt-2">
                  <strong className="text-slate-900 text-sm tracking-tight font-black">Contract total amount:</strong>
                  <span className="text-base font-black font-mono text-indigo-700">{formatRupees(grandTotal)}</span>
                </div>
              </div>
            </div>

          </div>

          {/* Form Actions */}
          <div className="flex justify-end gap-3 border-t border-slate-150 pt-5 mt-2 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all cursor-pointer"
            >
              Discard
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-indigo-650 hover:bg-indigo-700 disabled:opacity-50 text-white font-black text-xs px-6 py-2.5 rounded-xl shadow-md transition-all cursor-pointer"
            >
              {isSubmitting ? 'Syncing...' : mode === 'create' ? 'Issue Purchase Order' : 'Update PO Record'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}

// ==========================================================
// SUB-COMPONENT: QUOTATION DOCUMENT PRINT PREVIEW MODAL
// ==========================================================
interface QuotationPreviewModalProps {
  quote: Quotation;
  onClose: () => void;
  formatRupees: (value: number) => string;
}

function QuotationPreviewModal({ quote, onClose, formatRupees }: QuotationPreviewModalProps) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center z-50 p-4 overflow-y-auto animate-fade-in unique-invoice-viewer">
      <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-3xl shadow-2xl overflow-hidden my-6 flex flex-col max-h-[92vh]">
        
        {/* Controls block (Hidden when printing!) */}
        <div className="p-4 bg-slate-50 border-b border-slate-150 flex justify-between items-center print:hidden shrink-0">
          <div className="flex items-center gap-2">
            <span className="bg-indigo-100 text-indigo-800 text-[10px] font-black uppercase tracking-wider p-1 px-2.5 rounded-full border border-indigo-200">
              PDF-PREVIEW GENERATOR
            </span>
            <span className="text-xs text-slate-400 font-mono font-bold">{quote.quotation_number}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="bg-indigo-650 hover:bg-indigo-700 text-white font-black text-xs p-2 px-4 rounded-xl flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1 px-3 bg-slate-205 hover:bg-slate-200 text-xs text-slate-800 font-bold rounded-xl transition-colors cursor-pointer border border-slate-200"
            >
              Exit View
            </button>
          </div>
        </div>

        {/* Printable Paper Form Frame */}
        <div className="flex-1 overflow-y-auto p-8 md:p-11 bg-white" id="invoice-printable-zone">
          
          {/* Header row */}
          <div className="flex flex-col sm:flex-row justify-between items-start gap-6 border-b-2 border-slate-800 pb-8">
            <div className="space-y-1">
              <span className="text-indigo-650 text-xl font-black uppercase tracking-tight block">Wrench & HVAC Co.</span>
              <span className="text-[10px] font-bold text-slate-405 tracking-wider block font-serif leading-relaxed">
                Super Cool HVAC Facility Projects Pvt Ltd<br />
                Okhla Industrial Area, Sector 5<br />
                New Delhi, DL 110020<br />
                GSTIN: 07AABCW4001F1Z2
              </span>
            </div>
            <div className="text-left sm:text-right space-y-1.5">
              <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tight">QUOTATION PROPOSAL</h2>
              <p className="text-xs font-bold text-slate-500 font-mono">
                No: <strong className="text-indigo-950">{quote.quotation_number}</strong>
              </p>
              <div className="text-[10px] font-medium font-mono text-slate-400">
                <p>Dated: {quote.quotation_date}</p>
                <p>Valid Till: {quote.valid_until || 'Next 30 Days'}</p>
              </div>
            </div>
          </div>

          {/* Parties row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-8 pb-8 text-[11px] leading-relaxed">
            <div className="space-y-1">
              <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 font-mono block">QUOTED TO:</span>
              <strong className="text-xs text-slate-900 font-black block">{quote.client_name || 'Generic Corporate Lead'}</strong>
              <p className="text-slate-500 font-semibold font-sans">
                Corporate Client Operations Division<br />
                Active Registered Commercial Address Area
              </p>
            </div>
            
            {quote.project_name && (
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-150 text-[10px] space-y-1 font-sans">
                <span className="font-extrabold uppercase tracking-wide text-indigo-950 block">Associated Project Task:</span>
                <p className="text-slate-700 font-semibold">{quote.project_name}</p>
                <p className="text-slate-400">Reference Project ID: {quote.project_id || 'N/A'}</p>
              </div>
            )}
          </div>

          {/* Materials Table items */}
          <div className="pt-2">
            <table className="w-full text-left text-[11px] border-collapse font-sans">
              <thead>
                <tr className="bg-slate-100 border-b-2 border-slate-800 text-[10px] font-bold text-slate-650 uppercase font-mono">
                  <th className="p-2.5 pl-4"># Description</th>
                  <th className="p-2.5 text-center w-16">Unit</th>
                  <th className="p-2.5 text-right w-24">Price (₹)</th>
                  <th className="p-2.5 text-center w-16">Qty</th>
                  <th className="p-2.5 text-right w-28 pr-4">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {quote.items.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/20">
                    <td className="p-2.5 pl-4">
                      <strong className="text-slate-800 block font-semibold">{item.description}</strong>
                    </td>
                    <td className="p-2.5 text-center text-slate-500 font-mono uppercase">{item.unit}</td>
                    <td className="p-2.5 text-right font-mono text-slate-600">{formatRupees(item.unit_price)}</td>
                    <td className="p-2.5 text-center font-mono text-slate-600">{item.quantity}</td>
                    <td className="p-2.5 text-right font-bold text-indigo-950 font-mono pr-4">
                      {formatRupees(item.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* LOWER AGGREGATES ROW */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t-2 border-slate-200 pb-12">
            
            <div className="space-y-4">
              <div className="space-y-1">
                <span className="text-[8px] font-bold tracking-wider text-slate-400 font-mono block">TERMS & SPECIAL BUSINESS GUIDELINES:</span>
                <p className="text-[10px] font-medium text-slate-500 whitespace-pre-wrap leading-normal italic pl-2 border-l-2 border-indigo-200">
                  {quote.terms_conditions || '1. 100% upfront.'}
                </p>
              </div>

              {quote.notes && (
                <div className="space-y-1 text-[9.5px]">
                  <span className="font-semibold text-slate-400 block font-mono">Client Notes:</span>
                  <p className="text-slate-500">{quote.notes}</p>
                </div>
              )}
            </div>

            <div className="space-y-2.5 text-[11px] text-right ml-auto w-full max-w-sm">
              <div className="flex justify-between border-b border-slate-100 pb-1.5 text-slate-500">
                <span>Items Subtotal:</span>
                <span className="font-mono text-slate-800">{formatRupees(quote.subtotal)}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-1.5 text-slate-500">
                <span>Central/State GST ({quote.tax_rate}%):</span>
                <span className="font-mono text-slate-800">{formatRupees(quote.tax_amount)}</span>
              </div>
              {quote.discount_amount > 0 && (
                <div className="flex justify-between border-b border-indigo-50 pb-1.5 text-emerald-600">
                  <span>Special Discount Applied:</span>
                  <span className="font-mono hover:underline">- {formatRupees(quote.discount_amount)}</span>
                </div>
              )}
              <div className="flex justify-between items-center text-slate-900 border-t-2 border-slate-600 pt-2.5">
                <strong className="text-slate-900 font-extrabold uppercase font-mono tracking-tight text-[11.5px]">CONSOLIDATED NET DECR:</strong>
                <span className="text-sm font-black font-mono text-indigo-700">{formatRupees(quote.grand_total)}</span>
              </div>
            </div>

          </div>

          {/* Signature panel */}
          <div className="flex justify-between pt-16 border-t border-slate-100 text-[10px] leading-relaxed">
            <div className="text-slate-450 italic">
              * This is a computer-generated quote document, synced with database state and requires no structural physical signatures.
            </div>
            <div className="text-right space-y-4">
              <div className="w-44 border-b border-slate-400 ml-auto"></div>
              <strong className="font-bold text-slate-700 uppercase tracking-wide block">Authorized Project Director</strong>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}

// ==========================================================
// SUB-COMPONENT: PURCHASE ORDER PRINT PREVIEW MODAL
// ==========================================================
interface PurchaseOrderPreviewModalProps {
  po: PurchaseOrder;
  onClose: () => void;
  formatRupees: (value: number) => string;
}

function PurchaseOrderPreviewModal({ po, onClose, formatRupees }: PurchaseOrderPreviewModalProps) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center z-50 p-4 overflow-y-auto animate-fade-in unique-po-viewer">
      <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-3xl shadow-2xl overflow-hidden my-6 flex flex-col max-h-[92vh]">
        
        {/* Controls block (Hidden when printing!) */}
        <div className="p-4 bg-slate-50 border-b border-slate-150 flex justify-between items-center print:hidden shrink-0">
          <div className="flex items-center gap-2">
            <span className="bg-purple-100 text-purple-800 text-[10px] font-black uppercase tracking-wider p-1 px-2.5 rounded-full border border-purple-200">
              PURCHASE ORDER EMITTER
            </span>
            <span className="text-xs text-slate-400 font-mono font-bold">{po.po_number}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="bg-indigo-650 hover:bg-indigo-700 text-white font-black text-xs p-2 px-4 rounded-xl flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1 px-3 bg-slate-205 hover:bg-slate-200 text-xs text-slate-800 font-bold rounded-xl transition-colors cursor-pointer border border-slate-200"
            >
              Exit View
            </button>
          </div>
        </div>

        {/* Printable Paper Form Frame */}
        <div className="flex-1 overflow-y-auto p-8 md:p-11 bg-white" id="po-printable-zone">
          
          {/* Header row */}
          <div className="flex flex-col sm:flex-row justify-between items-start gap-6 border-b-2 border-slate-800 pb-8">
            <div className="space-y-1">
              <span className="text-purple-650 text-xl font-black uppercase tracking-tight block flex items-center gap-1">
                <Truck className="w-5 h-5 text-purple-600 inline" /> Wrench & HVAC Co.
              </span>
              <span className="text-[10px] font-bold text-slate-405 tracking-wider block font-serif leading-relaxed">
                Super Cool HVAC Facility Projects Pvt Ltd<br />
                Okhla Industrial Area, Sector 5<br />
                New Delhi, DL 110020<br />
                GSTIN: 07AABCW4001F1Z2
              </span>
            </div>
            <div className="text-left sm:text-right space-y-1.5">
              <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tight">PURCHASE ORDER</h2>
              <p className="text-xs font-bold text-slate-500 font-mono">
                Order No: <strong className="text-indigo-950">{po.po_number}</strong>
              </p>
              <div className="text-[10px] font-medium font-mono text-slate-400">
                <p>PO Issued Date: {po.po_date}</p>
                <p>Expected DeliveryDate: {po.delivery_date || 'Awaiting schedules'}</p>
              </div>
            </div>
          </div>

          {/* Vendors & Clients row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-8 pb-8 text-[11px] leading-relaxed">
            <div className="space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-200">
              <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 font-mono block">SUPPLIER / MATERIAL VENDOR:</span>
              <strong className="text-xs text-slate-900 font-black block">{po.vendor_name}</strong>
              <p className="text-slate-500 font-semibold font-sans">
                Address: {po.vendor_address || 'Registered warehouse contact point.'}<br />
                GSTIN: <span className="font-mono">{po.vendor_gst || 'N/A'}</span>
              </p>
            </div>
            
            <div className="space-y-1.5">
              <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 font-mono block font-bold">SHIPMENT DELIVER TO:</span>
              <strong className="text-xs text-slate-900 font-black block">Central Storage & HVAC Logistics Depot</strong>
              <p className="text-slate-500 font-semibold">
                Super Cool HVAC Warehouse, Depot 4B,<br />
                Mayapuri Industrial Area Phase II, Delhi DL
              </p>
              {po.project_name && (
                <p className="text-[10px] text-slate-450 italic mt-1 font-mono">
                  Job Reference: {po.project_name}
                </p>
              )}
            </div>
          </div>

          {/* Materials Table items */}
          <div className="pt-2">
            <table className="w-full text-left text-[11px] border-collapse font-sans">
              <thead>
                <tr className="bg-slate-100 border-b-2 border-slate-800 text-[10px] font-bold text-slate-650 uppercase font-mono">
                  <th className="p-2.5 pl-4"># Material Item Details Description</th>
                  <th className="p-2.5 text-right w-28">Unit Price (₹)</th>
                  <th className="p-2.5 text-center w-20">Quantity</th>
                  <th className="p-2.5 text-right w-28 pr-4">Total Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {po.items.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/20">
                    <td className="p-2.5 pl-4 font-semibold">{item.description}</td>
                    <td className="p-2.5 text-right font-mono text-slate-600">{formatRupees(item.unit_price)}</td>
                    <td className="p-2.5 text-center font-mono text-slate-600">{item.quantity}</td>
                    <td className="p-2.5 text-right font-bold text-indigo-950 font-mono pr-4">
                      {formatRupees(item.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* LOWER AGGREGATES ROW */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t-2 border-slate-200 pb-12">
            
            <div className="space-y-4">
              <div className="space-y-1">
                <span className="text-[8px] font-bold tracking-wider text-slate-400 font-mono block">CONTRACTUAL PAYMENT TERMS:</span>
                <p className="text-[10px] font-medium text-slate-505 bg-slate-50 p-2.5 rounded-lg border border-slate-150 font-mono uppercase tracking-tight leading-normal">
                  {po.payment_terms || 'Net 30'}
                </p>
              </div>

              {po.notes && (
                <div className="space-y-1 text-[9.5px]">
                  <span className="font-semibold text-slate-400 block font-mono">Operations Notes:</span>
                  <p className="text-slate-500">{po.notes}</p>
                </div>
              )}
            </div>

            <div className="space-y-2.5 text-[11px] text-right ml-auto w-full max-w-sm">
              <div className="flex justify-between border-b border-slate-100 pb-1.5 text-slate-500">
                <span>Items Gross Subtotal:</span>
                <span className="font-mono text-slate-800">{formatRupees(po.subtotal)}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-1.5 text-slate-500">
                <span>Central/State GST ({po.tax_rate}%):</span>
                <span className="font-mono text-slate-800">{formatRupees(po.tax_amount)}</span>
              </div>
              {po.shipping_handling !== undefined && po.shipping_handling > 0 && (
                <div className="flex justify-between border-b border-indigo-50 pb-1.5 text-slate-500">
                  <span>Shipping & Freight Charges:</span>
                  <span className="font-mono text-slate-800">+{formatRupees(po.shipping_handling)}</span>
                </div>
              )}
              <div className="flex justify-between items-center text-slate-900 border-t-2 border-slate-600 pt-2.5 font-bold">
                <strong className="text-slate-900 font-extrabold uppercase font-mono tracking-tight text-[11.5px]">COMMITMENT GRAND TOTAL:</strong>
                <span className="text-sm font-black font-mono text-indigo-700">{formatRupees(po.grand_total)}</span>
              </div>
            </div>

          </div>

          {/* Signature panel */}
          <div className="flex justify-between pt-16 border-t border-slate-100 text-[10px] leading-relaxed">
            <div className="text-slate-450 italic">
              * This is an official commercial purchase order record issued from active warehouse systems under our terms and trade agreements.
            </div>
            <div className="text-right space-y-4">
              <div className="w-44 border-b border-slate-400 ml-auto"></div>
              <strong className="font-bold text-slate-700 uppercase tracking-wide block">Operations & Procurement lead</strong>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
