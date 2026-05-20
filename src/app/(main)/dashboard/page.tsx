'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useTranslation } from '@/shared/lib/i18n'
import { isAdminAuthenticated, logoutAdmin } from '@/features/auth/actions'
import { getAllLeads, editLeadAction, deleteLeadAction } from '@/features/leads/actions'
import Link from 'next/link'

export default function DashboardPage() {
  const router = useRouter()
  const { language, t } = useTranslation()
  
  // App States
  const [authorized, setAuthorized] = useState<boolean | null>(null)
  const [leads, setLeads] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  // Search / Filters
  const [searchTerm, setSearchTerm] = useState('')
  const [filterCity, setFilterCity] = useState('all')
  const [filterTrade, setFilterTrade] = useState('all')
  
  // Modals / Editors State
  const [editingLead, setEditingLead] = useState<any | null>(null)
  const [deletingLeadId, setDeletingLeadId] = useState<string | null>(null)
  const [formStatus, setFormStatus] = useState<{
    type: 'idle' | 'loading' | 'success' | 'error'
    message?: string
  }>({ type: 'idle' })

  // 1. Verify Authentication & Load Leads
  useEffect(() => {
    async function initDashboard() {
      const auth = await isAdminAuthenticated()
      if (!auth) {
        setAuthorized(false)
        router.push('/login')
      } else {
        setAuthorized(true)
        loadLeadsList()
      }
    }
    initDashboard()
  }, [router])

  const loadLeadsList = async () => {
    setLoading(true)
    try {
      const result = await getAllLeads()
      if (result.success && result.leads) {
        setLeads(result.leads)
      }
    } catch (err) {
      console.error('Failed to load leads:', err)
    } finally {
      setLoading(false)
    }
  }

  // 2. Auth Sign Out
  const handleLogout = async () => {
    await logoutAdmin()
    router.push('/login')
    router.refresh()
  }

  // 3. Search & Filters filtering logic
  const filteredLeads = leads.filter(lead => {
    const matchesSearch = 
      (lead.full_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (lead.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (lead.phone || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (lead.message_content || '').toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesCity = filterCity === 'all' || lead.target_city === filterCity
    const matchesTrade = filterTrade === 'all' || lead.trade_type === filterTrade

    return matchesSearch && matchesCity && matchesTrade
  })

  // 4. Extract active filter options dynamically to avoid static lists
  const availableCities = Array.from(new Set(leads.map(l => l.target_city))).filter(Boolean)
  const availableTrades = Array.from(new Set(leads.map(l => l.trade_type))).filter(Boolean)

  // 5. Excel/CSV compilation and triggers download
  const handleDownloadCSV = () => {
    if (filteredLeads.length === 0) return
    
    const headers = ['ID', 'Date Created', 'Full Name', 'Email', 'Phone', 'Target City', 'Trade Category', 'Language Preference', 'Message / Goals']
    const csvContent = [
      headers.join(','),
      ...filteredLeads.map(lead => [
        lead.id,
        new Date(lead.created_at).toLocaleString(),
        `"${(lead.full_name || '').replace(/"/g, '""')}"`,
        `"${(lead.email || '').replace(/"/g, '""')}"`,
        `"${(lead.phone || '').replace(/"/g, '""')}"`,
        `"${(lead.target_city || '').replace(/"/g, '""')}"`,
        `"${(lead.trade_type || '').replace(/"/g, '""')}"`,
        lead.lang_pref ? lead.lang_pref.toUpperCase() : 'EN',
        `"${(lead.message_content || '').replace(/"/g, '""')}"`
      ].join(','))
    ].join('\n')
    
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.setAttribute('href', url)
    link.setAttribute('download', `f2g_digital_leads_${new Date().toISOString().slice(0, 10)}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  // 6. Delete Action Execution
  const handleDeleteConfirm = async () => {
    if (!deletingLeadId) return
    setFormStatus({ type: 'loading' })
    try {
      const result = await deleteLeadAction(deletingLeadId)
      if (result.success) {
        setLeads(prev => prev.filter(l => l.id !== deletingLeadId))
        setDeletingLeadId(null)
        setFormStatus({ type: 'idle' })
      } else {
        setFormStatus({ type: 'error', message: 'Failed to delete lead from database.' })
      }
    } catch (err) {
      setFormStatus({ type: 'error', message: 'An error occurred during deletion.' })
    }
  }

  // 7. Update Lead Submission
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingLead) return
    setFormStatus({ type: 'loading' })
    
    try {
      const result = await editLeadAction(editingLead.id, {
        fullName: editingLead.full_name,
        email: editingLead.email,
        phone: editingLead.phone,
        city: editingLead.target_city,
        trade: editingLead.trade_type,
        message: editingLead.message_content,
        langPref: editingLead.lang_pref
      })

      if (result.success) {
        setLeads(prev => prev.map(l => l.id === editingLead.id ? editingLead : l))
        setEditingLead(null)
        setFormStatus({ type: 'idle' })
      } else {
        setFormStatus({ type: 'error', message: 'Failed to save changes.' })
      }
    } catch (err) {
      setFormStatus({ type: 'error', message: 'An unexpected error occurred.' })
    }
  }

  if (authorized === null) {
    return (
      <div className="min-h-screen bg-darkBg text-white flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 rounded-full border-4 border-accentPurple border-t-transparent animate-spin"></div>
          <p className="text-sm font-semibold tracking-wider uppercase text-textMuted">Checking Authorization Session...</p>
        </div>
      </div>
    )
  }

  if (authorized === false) {
    return (
      <div className="min-h-screen bg-darkBg text-white flex items-center justify-center p-6 text-center">
        <div className="glass-panel max-w-sm p-8 border border-darkBorder rounded-3xl">
          <span className="text-4xl block mb-4">🔒</span>
          <h2 className="text-2xl font-bold mb-2">Access Restrained</h2>
          <p className="text-textMuted text-sm mb-6">You must be logged in as an administrator to view the contact database.</p>
          <Link href="/login" className="px-6 py-3 bg-gradient-primary rounded-xl font-bold text-sm shadow-neon-purple block text-center">
            Go to Login Page
          </Link>
        </div>
      </div>
    )
  }

  // Dashboard Stats Calculations
  const esLeadsCount = leads.filter(l => l.lang_pref === 'es').length
  const enLeadsCount = leads.filter(l => l.lang_pref === 'en').length

  return (
    <main className="min-h-screen bg-darkBg text-white relative bg-grid-pattern overflow-x-hidden p-6 md:p-12">
      
      {/* Glow Blur Orbs */}
      <div className="absolute top-[-10%] right-[-10%] w-[400px] h-[400px] rounded-full bg-accentPurple opacity-15 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-accentIndigo opacity-10 blur-[130px] pointer-events-none"></div>

      <div className="max-w-7xl mx-auto relative z-10 space-y-8">
        
        {/* Navigation / Header */}
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-darkBorder">
          <div>
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-gradient-primary flex items-center justify-center font-black text-sm">F2G</span>
              <h1 className="text-2xl font-black tracking-tight">F2G Control <span className="text-gradient">Dashboard</span></h1>
            </div>
            <p className="text-textMuted text-xs font-semibold uppercase tracking-wider mt-1">
              💼 {language === 'en' ? 'Bilingual Leads Database Manager' : 'Gestor de Base de Datos Bilingüe'}
            </p>
          </div>
          
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button 
              onClick={loadLeadsList} 
              className="px-4 py-2 text-xs font-bold rounded-xl border border-darkBorder hover:bg-white/5 transition-colors flex items-center gap-1"
            >
              🔄 Refresh List
            </button>
            <button 
              onClick={handleLogout}
              className="px-4 py-2 text-xs font-bold rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-all flex items-center gap-1.5"
            >
              🚪 Sign Out / Cerrar Sesión
            </button>
          </div>
        </header>

        {/* Dashboard Stats Panel */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          
          <div className="glass-panel p-6 border border-darkBorder rounded-2xl">
            <span className="text-textMuted text-xs font-bold uppercase tracking-wider block mb-1">Total Contacts / Leads</span>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-black text-white">{leads.length}</span>
              <span className="text-accentGreen text-xs font-bold">✓ Active database</span>
            </div>
          </div>

          <div className="glass-panel p-6 border border-darkBorder rounded-2xl">
            <span className="text-textMuted text-xs font-bold uppercase tracking-wider block mb-1">Bilingual Profile</span>
            <div className="flex items-center gap-4 mt-2">
              <div className="text-xs">
                <span className="block font-bold text-accentPurple">🇬🇧 EN Leads</span>
                <span className="text-lg font-black text-white">{enLeadsCount}</span>
              </div>
              <div className="text-xs border-l border-darkBorder pl-4">
                <span className="block font-bold text-accentGreen">🇪🇸 ES Leads</span>
                <span className="text-lg font-black text-white">{esLeadsCount}</span>
              </div>
            </div>
          </div>

          <div className="glass-panel p-6 border border-darkBorder rounded-2xl">
            <span className="text-textMuted text-xs font-bold uppercase tracking-wider block mb-1">Primary Trade</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-white truncate max-w-[200px]">
                {leads.length > 0 ? (
                  (() => {
                    const counts = leads.reduce((acc, lead) => {
                      acc[lead.trade_type] = (acc[lead.trade_type] || 0) + 1
                      return acc
                    }, {} as Record<string, number>)
                    return Object.keys(counts).reduce((a, b) => counts[a] > counts[b] ? a : b)
                  })()
                ) : 'N/A'}
              </span>
              <span className="text-xs text-textMuted">Top request</span>
            </div>
          </div>

          <div className="glass-panel p-6 border border-darkBorder rounded-2xl">
            <span className="text-textMuted text-xs font-bold uppercase tracking-wider block mb-1">Active Target City</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-white truncate max-w-[200px]">
                {leads.length > 0 ? (
                  (() => {
                    const counts = leads.reduce((acc, lead) => {
                      acc[lead.target_city] = (acc[lead.target_city] || 0) + 1
                      return acc
                    }, {} as Record<string, number>)
                    return Object.keys(counts).reduce((a, b) => counts[a] > counts[b] ? a : b)
                  })()
                ) : 'N/A'}
              </span>
              <span className="text-xs text-textMuted">Top area</span>
            </div>
          </div>

        </section>

        {/* Database Search & Controls */}
        <section className="glass-panel p-6 border border-darkBorder rounded-2xl space-y-4">
          <div className="flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center">
            
            {/* Realtime Search Input */}
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-textMuted pointer-events-none">🔍</span>
              <input 
                type="text"
                placeholder="Search leads by name, email, phone or goals..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-white/5 border border-darkBorder focus:border-accentPurple focus:outline-none rounded-xl text-sm transition-colors text-white"
              />
            </div>

            {/* Dynamic City and Trade Dropdowns */}
            <div className="flex flex-wrap items-center gap-3">
              <select 
                value={filterCity}
                onChange={(e) => setFilterCity(e.target.value)}
                className="px-4 py-3 bg-[#13131A] border border-darkBorder focus:border-accentPurple focus:outline-none rounded-xl text-xs text-white"
              >
                <option value="all">📍 All Cities (Todas)</option>
                {availableCities.map(city => (
                  <option key={city} value={city}>{city}</option>
                ))}
              </select>

              <select 
                value={filterTrade}
                onChange={(e) => setFilterTrade(e.target.value)}
                className="px-4 py-3 bg-[#13131A] border border-darkBorder focus:border-accentPurple focus:outline-none rounded-xl text-xs text-white"
              >
                <option value="all">🛠️ All Trades (Oficios)</option>
                {availableTrades.map(trade => (
                  <option key={trade} value={trade}>{trade}</option>
                ))}
              </select>

              <button 
                onClick={handleDownloadCSV}
                className="px-5 py-3 rounded-xl bg-accentGreen text-darkBg font-extrabold text-xs shadow-neon-green hover:shadow-neon-purple transition-all duration-300 flex items-center gap-1.5"
              >
                💾 Export CSV Spreadsheet
              </button>
            </div>

          </div>
        </section>

        {/* Database List / Grid Layout */}
        <section className="glass-panel border border-darkBorder rounded-2xl overflow-hidden shadow-glass">
          {loading ? (
            <div className="p-20 text-center text-textMuted font-bold text-sm">
              <div className="w-8 h-8 rounded-full border-2 border-accentPurple border-t-transparent animate-spin mx-auto mb-4"></div>
              Loading database contacts...
            </div>
          ) : filteredLeads.length === 0 ? (
            <div className="p-20 text-center text-textMuted font-medium text-sm">
              ⚠️ No leads found matching your active filters.
            </div>
          ) : (
            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-darkBorder bg-white/5 text-textMuted text-xs font-bold uppercase tracking-wider">
                    <th className="py-4 px-6">Name / Client</th>
                    <th className="py-4 px-6">Contact Info</th>
                    <th className="py-4 px-6">Location</th>
                    <th className="py-4 px-6">Requested Trade</th>
                    <th className="py-4 px-6">Goals Summary</th>
                    <th className="py-4 px-6">Lang</th>
                    <th className="py-4 px-6 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-darkBorder bg-darkCard/20">
                  {filteredLeads.map((lead) => (
                    <tr key={lead.id} className="hover:bg-white/5 transition-colors">
                      {/* Name */}
                      <td className="py-4 px-6 font-bold text-white">
                        <div>
                          {lead.full_name}
                          <span className="block text-[10px] text-textMuted font-normal mt-0.5">
                            📅 {new Date(lead.created_at).toLocaleDateString()} at {new Date(lead.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </td>
                      
                      {/* Contact Info */}
                      <td className="py-4 px-6 text-xs space-y-1">
                        <a href={`mailto:${lead.email}`} className="block text-accentPurple hover:underline font-semibold">{lead.email}</a>
                        <a href={`tel:${lead.phone}`} className="block text-accentGreen hover:underline font-bold">{lead.phone}</a>
                      </td>

                      {/* Location */}
                      <td className="py-4 px-6">
                        <span className="inline-block px-2.5 py-1 rounded-full bg-white/5 border border-darkBorder text-xs font-semibold text-white">
                          📍 {lead.target_city}
                        </span>
                      </td>

                      {/* Trade */}
                      <td className="py-4 px-6">
                        <span className="inline-block px-2.5 py-1 rounded-full bg-accentPurple/10 border border-accentPurple/20 text-xs font-bold text-accentPurple capitalize">
                          🛠️ {lead.trade_type}
                        </span>
                      </td>

                      {/* Goals / Message */}
                      <td className="py-4 px-6 max-w-xs truncate text-xs text-textMuted" title={lead.message_content}>
                        {lead.message_content || <span className="italic text-textMuted/40">No message provided</span>}
                      </td>

                      {/* Preferred language */}
                      <td className="py-4 px-6">
                        <span className="inline-block text-xs font-black uppercase text-textMuted border border-darkBorder px-1.5 py-0.5 rounded">
                          {lead.lang_pref || 'EN'}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-6 text-center">
                        <div className="flex justify-center items-center gap-2">
                          <button 
                            onClick={() => setEditingLead({ ...lead })}
                            className="p-2 rounded-lg bg-white/5 border border-darkBorder hover:border-accentPurple hover:text-accentPurple text-xs font-bold transition-all"
                            title="Edit Lead Details"
                          >
                            ✏️ Edit
                          </button>
                          <button 
                            onClick={() => setDeletingLeadId(lead.id)}
                            className="p-2 rounded-lg bg-red-500/5 border border-red-500/10 hover:border-red-500 hover:text-red-400 text-xs font-bold transition-all text-red-500"
                            title="Delete Lead Permanent"
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

      </div>

      {/* EDIT MODAL DIALOG */}
      {editingLead && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="glass-panel border border-darkBorder rounded-3xl p-8 max-w-lg w-full space-y-6 shadow-neon-purple animate-fade-in relative max-h-[90vh] overflow-y-auto">
            
            <button 
              onClick={() => setEditingLead(null)}
              className="absolute top-4 right-4 text-textMuted hover:text-white font-extrabold text-lg"
            >
              ✕
            </button>

            <div>
              <h3 className="text-2xl font-black text-gradient">Edit Contact Details</h3>
              <p className="text-xs text-textMuted font-semibold uppercase mt-1">Inline Database Update Action</p>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4">
              
              {formStatus.type === 'error' && (
                <div className="p-3 rounded-lg border border-red-500/20 bg-red-500/5 text-red-400 font-semibold text-xs">
                  ⚠️ {formStatus.message}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Full name */}
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label className="text-xs font-bold text-textMuted uppercase">Full Name</label>
                  <input 
                    type="text"
                    required
                    value={editingLead.full_name || ''}
                    onChange={(e) => setEditingLead({ ...editingLead, full_name: e.target.value })}
                    className="w-full px-4 py-2.5 bg-white/5 border border-darkBorder focus:border-accentPurple focus:outline-none rounded-xl text-sm text-white"
                  />
                </div>

                {/* Email */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-textMuted uppercase">Email</label>
                  <input 
                    type="email"
                    required
                    value={editingLead.email || ''}
                    onChange={(e) => setEditingLead({ ...editingLead, email: e.target.value })}
                    className="w-full px-4 py-2.5 bg-white/5 border border-darkBorder focus:border-accentPurple focus:outline-none rounded-xl text-sm text-white"
                  />
                </div>

                {/* Phone */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-textMuted uppercase">Phone</label>
                  <input 
                    type="tel"
                    required
                    value={editingLead.phone || ''}
                    onChange={(e) => setEditingLead({ ...editingLead, phone: e.target.value })}
                    className="w-full px-4 py-2.5 bg-white/5 border border-darkBorder focus:border-accentPurple focus:outline-none rounded-xl text-sm text-white"
                  />
                </div>

                {/* City */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-textMuted uppercase">Target City</label>
                  <input 
                    type="text"
                    required
                    value={editingLead.target_city || ''}
                    onChange={(e) => setEditingLead({ ...editingLead, target_city: e.target.value })}
                    className="w-full px-4 py-2.5 bg-white/5 border border-darkBorder focus:border-accentPurple focus:outline-none rounded-xl text-sm text-white"
                  />
                </div>

                {/* Trade */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-textMuted uppercase">Trade Category</label>
                  <input 
                    type="text"
                    required
                    value={editingLead.trade_type || ''}
                    onChange={(e) => setEditingLead({ ...editingLead, trade_type: e.target.value })}
                    className="w-full px-4 py-2.5 bg-white/5 border border-darkBorder focus:border-accentPurple focus:outline-none rounded-xl text-sm text-white"
                  />
                </div>

                {/* Language Preference */}
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label className="text-xs font-bold text-textMuted uppercase">Language Preference</label>
                  <select 
                    value={editingLead.lang_pref || 'en'}
                    onChange={(e) => setEditingLead({ ...editingLead, lang_pref: e.target.value as any })}
                    className="w-full px-4 py-2.5 bg-darkCard border border-darkBorder focus:border-accentPurple focus:outline-none rounded-xl text-sm text-white"
                  >
                    <option value="en">English (EN)</option>
                    <option value="es">Español (ES)</option>
                  </select>
                </div>

                {/* Message */}
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label className="text-xs font-bold text-textMuted uppercase">Message Content</label>
                  <textarea 
                    rows={3}
                    value={editingLead.message_content || ''}
                    onChange={(e) => setEditingLead({ ...editingLead, message_content: e.target.value })}
                    className="w-full px-4 py-2.5 bg-white/5 border border-darkBorder focus:border-accentPurple focus:outline-none rounded-xl text-sm text-white resize-none"
                  />
                </div>

              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-darkBorder">
                <button 
                  type="button"
                  onClick={() => setEditingLead(null)}
                  className="px-5 py-2.5 text-xs font-bold rounded-xl border border-darkBorder hover:bg-white/5 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={formStatus.type === 'loading'}
                  className="px-5 py-2.5 text-xs font-bold rounded-xl bg-gradient-primary hover:shadow-neon-purple transition-all disabled:opacity-50"
                >
                  {formStatus.type === 'loading' ? 'Saving...' : 'Save Database changes'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRM DIALOG */}
      {deletingLeadId && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="glass-panel border border-red-500/20 rounded-3xl p-8 max-w-sm w-full space-y-6 shadow-neon-purple animate-fade-in text-center">
            <span className="text-4xl block mb-2">⚠️</span>
            
            <div>
              <h3 className="text-xl font-black text-white">Permanently Delete Lead?</h3>
              <p className="text-xs text-textMuted mt-1">This operation is destructive and cannot be undone.</p>
            </div>

            <div className="flex justify-center gap-3 pt-4">
              <button 
                onClick={() => setDeletingLeadId(null)}
                className="px-5 py-2.5 text-xs font-bold rounded-xl border border-darkBorder hover:bg-white/5 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleDeleteConfirm}
                disabled={formStatus.type === 'loading'}
                className="px-5 py-2.5 text-xs font-bold rounded-xl bg-red-600 hover:bg-red-500 text-white transition-all disabled:opacity-50"
              >
                {formStatus.type === 'loading' ? 'Deleting...' : 'Destruct Lead'}
              </button>
            </div>
          </div>
        </div>
      )}

    </main>
  )
}
