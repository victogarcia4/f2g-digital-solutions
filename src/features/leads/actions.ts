'use server'

import { supabase } from '@/shared/lib/supabase'
import { Resend } from 'resend'
import fs from 'fs'
import path from 'path'
import crypto from 'crypto'

export type LeadInput = {
  fullName: string
  email: string
  phone: string
  city: string
  trade: string
  message: string
  langPref: 'en' | 'es'
}

// Local Database File configuration
const LOCAL_DB_PATH = path.join(process.cwd(), 'src/features/leads/leads_db.json')

function readLocalLeads(): any[] {
  try {
    if (!fs.existsSync(LOCAL_DB_PATH)) {
      fs.mkdirSync(path.dirname(LOCAL_DB_PATH), { recursive: true })
      fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify([], null, 2))
      return []
    }
    const data = fs.readFileSync(LOCAL_DB_PATH, 'utf-8')
    return JSON.parse(data || '[]')
  } catch (err) {
    console.error('Error reading local JSON leads database:', err)
    return []
  }
}

function writeLocalLeads(leads: any[]): boolean {
  try {
    fs.mkdirSync(path.dirname(LOCAL_DB_PATH), { recursive: true })
    fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(leads, null, 2))
    return true
  } catch (err) {
    console.error('Error writing to local JSON leads database:', err)
    return false
  }
}

export async function submitLead(input: LeadInput) {
  // 1. Basic validation
  if (!input.fullName || !input.email || !input.phone || !input.city || !input.trade) {
    return { success: false, error: 'All fields except message are required.' }
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(input.email)) {
    return { success: false, error: 'Invalid email address.' }
  }

  try {
    const leadId = crypto.randomUUID()
    const createdAtStr = new Date().toISOString()

    const newLeadRecord = {
      id: leadId,
      full_name: input.fullName,
      email: input.email,
      phone: input.phone,
      target_city: input.city,
      trade_type: input.trade,
      message_content: input.message || '',
      lang_pref: input.langPref,
      created_at: createdAtStr
    }

    // A. Always save to local JSON file as reliable backup & local dev server persistence
    const localLeads = readLocalLeads()
    localLeads.push(newLeadRecord)
    writeLocalLeads(localLeads)

    // B. Insert into Supabase (if keys are set)
    let dbSuccess = false
    let dbErrorMsg = ''
    
    if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_URL !== 'your_supabase_url') {
      const { error } = await supabase
        .from('leads')
        .insert([newLeadRecord])
      
      if (error) {
        console.error('Supabase Insertion Error:', error)
        dbErrorMsg = error.message
      } else {
        dbSuccess = true
      }
    } else {
      console.warn('Supabase URL not configured, skipping database write.')
      dbErrorMsg = 'Supabase keys not configured in .env.local'
    }

    // C. Send Notification to vhgarcia100.ai@gmail.com via Resend
    let emailSuccess = false
    let emailErrorMsg = ''
    
    if (process.env.RESEND_API_KEY) {
      const resend = new Resend(process.env.RESEND_API_KEY)
      
      // Dispatch Alert
      const adminEmail = await resend.emails.send({
        from: 'F2G Lead Alerts <leads@f2gdigital.com>',
        to: 'vhgarcia100.ai@gmail.com',
        subject: `[NEW LEAD] - ${input.trade} in ${input.city} - ${input.fullName}`,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #1a1a24; border-radius: 8px; background-color: #0A0A0C; color: #ffffff;">
            <h2 style="color: #A855F7; border-bottom: 2px solid rgba(255,255,255,0.08); padding-bottom: 10px;">New Contractor Lead Received!</h2>
            <p style="margin: 15px 0;"><strong>Name:</strong> ${input.fullName}</p>
            <p style="margin: 15px 0;"><strong>Phone:</strong> <a href="tel:${input.phone}" style="color: #6366F1; text-decoration: none; font-weight: bold;">${input.phone}</a> (Click to Dial)</p>
            <p style="margin: 15px 0;"><strong>Email:</strong> <a href="mailto:${input.email}" style="color: #6366F1; text-decoration: none;">${input.email}</a></p>
            <p style="margin: 15px 0;"><strong>Target City:</strong> ${input.city}</p>
            <p style="margin: 15px 0;"><strong>Trade Category:</strong> ${input.trade}</p>
            <div style="margin: 20px 0; padding: 15px; background: rgba(255,255,255,0.03); border-left: 4px solid #10B981; border-radius: 4px;">
              <strong style="display: block; margin-bottom: 5px; color: #10B981;">Message / Growth Goals:</strong>
              <p style="margin: 0; line-height: 1.5;">${input.message || 'No message provided.'}</p>
            </div>
            <p style="font-size: 12px; color: #94A3B8; border-top: 1px solid rgba(255,255,255,0.08); padding-top: 10px; margin-top: 20px;">
              Generated via F2G Digital Solutions | Preferred Language: ${input.langPref.toUpperCase()}
            </p>
          </div>
        `
      })

      if (adminEmail.error) {
        console.error('Resend Admin Notification Error:', adminEmail.error)
        emailErrorMsg = adminEmail.error.message
      } else {
        emailSuccess = true
      }

      // Send Auto-responder to lead
      const clientSubject = input.langPref === 'es' 
        ? 'Recibimos tu solicitud de auditoría - F2G Digital Solutions'
        : 'We received your digital audit request - F2G Digital Solutions'
        
      const clientHtml = input.langPref === 'es'
        ? `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #1a1a24; border-radius: 8px; background-color: #0A0A0C; color: #ffffff;">
            <h2 style="color: #10B981;">¡Hola ${input.fullName}!</h2>
            <p>Gracias por contactarnos. Hemos recibido tu solicitud para realizar una auditoría digital y crear tu plan de crecimiento para tu negocio de <strong>${input.trade}</strong> en <strong>${input.city}</strong>.</p>
            <p>Nuestros expertos ya están revisando la competencia en tu zona y nos pondremos en contacto contigo en menos de <strong>2 horas hábiles</strong>.</p>
            <br />
            <p style="margin: 0;">Atentamente,</p>
            <strong style="color: #A855F7;">El equipo de F2G Digital Solutions</strong>
            <p style="font-size: 12px; color: #94A3B8; margin-top: 20px;">Texas Contractor Growth Engineers</p>
          </div>
        `
        : `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #1a1a24; border-radius: 8px; background-color: #0A0A0C; color: #ffffff;">
            <h2 style="color: #10B981;">Hi ${input.fullName}!</h2>
            <p>Thank you for reaching out. We have received your request for a local digital audit and growth roadmap for your <strong>${input.trade}</strong> business in <strong>${input.city}</strong>.</p>
            <p>Our team is currently analyzing local competition in your target area, and we will get back to you with the results within <strong>2 business hours</strong>.</p>
            <br />
            <p style="margin: 0;">Best regards,</p>
            <strong style="color: #A855F7;">The F2G Digital Solutions Team</strong>
            <p style="font-size: 12px; color: #94A3B8; margin-top: 20px;">Texas Contractor Growth Engineers</p>
          </div>
        `

      await resend.emails.send({
        from: 'F2G Digital Solutions <info@f2gdigital.com>',
        to: input.email,
        subject: clientSubject,
        html: clientHtml
      })
    } else {
      console.warn('Resend API key not configured, skipping email dispatch.')
      emailErrorMsg = 'Resend API key not configured in .env.local'
    }

    return { 
      success: true, 
      dbSaved: dbSuccess, 
      emailSent: emailSuccess,
      dbError: dbErrorMsg,
      emailError: emailErrorMsg
    }

  } catch (error: any) {
    console.error('Lead Submission Action Failed:', error)
    return { success: false, error: error.message || 'An unexpected error occurred during submission.' }
  }
}

// ADMIN DASHBOARD ACTIONS

export async function getAllLeads() {
  try {
    // 1. Try reading from Supabase first
    if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_URL !== 'your_supabase_url') {
      const { data, error } = await supabase
        .from('leads')
        .select('*')
        .order('created_at', { ascending: false })
      
      if (!error && data && data.length > 0) {
        // Sync database records locally to keep local backup updated
        writeLocalLeads(data)
        return { success: true, leads: data }
      } else if (error) {
        console.error('Supabase query failed, falling back to local DB:', error)
      }
    }

    // 2. Fall back to local persistent JSON
    const localLeads = readLocalLeads()
    // Sort descending by created_at
    localLeads.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    return { success: true, leads: localLeads }
  } catch (error: any) {
    console.error('Error fetching leads:', error)
    return { success: false, error: error.message || 'Failed to fetch leads.' }
  }
}

export async function editLeadAction(id: string, updatedData: {
  fullName?: string
  email?: string
  phone?: string
  city?: string
  trade?: string
  message?: string
  langPref?: 'en' | 'es'
}) {
  try {
    // 1. Update in local JSON database
    const localLeads = readLocalLeads()
    const index = localLeads.findIndex(l => String(l.id) === String(id))
    
    if (index !== -1) {
      localLeads[index] = {
        ...localLeads[index],
        full_name: updatedData.fullName ?? localLeads[index].full_name,
        email: updatedData.email ?? localLeads[index].email,
        phone: updatedData.phone ?? localLeads[index].phone,
        target_city: updatedData.city ?? localLeads[index].target_city,
        trade_type: updatedData.trade ?? localLeads[index].trade_type,
        message_content: updatedData.message ?? localLeads[index].message_content,
        lang_pref: updatedData.langPref ?? localLeads[index].lang_pref
      }
      writeLocalLeads(localLeads)
    }

    // 2. Update in Supabase if configured
    if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_URL !== 'your_supabase_url') {
      const { error } = await supabase
        .from('leads')
        .update({
          full_name: updatedData.fullName,
          email: updatedData.email,
          phone: updatedData.phone,
          target_city: updatedData.city,
          trade_type: updatedData.trade,
          message_content: updatedData.message,
          lang_pref: updatedData.langPref
        })
        .eq('id', id)
      
      if (error) {
        console.error('Supabase update failed:', error)
      }
    }

    return { success: true }
  } catch (error: any) {
    console.error('Error editing lead:', error)
    return { success: false, error: error.message || 'Failed to edit lead.' }
  }
}

export async function deleteLeadAction(id: string) {
  try {
    // 1. Delete from local JSON database
    const localLeads = readLocalLeads()
    const filteredLeads = localLeads.filter(l => String(l.id) !== String(id))
    writeLocalLeads(filteredLeads)

    // 2. Delete from Supabase if configured
    if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_URL !== 'your_supabase_url') {
      const { error } = await supabase
        .from('leads')
        .delete()
        .eq('id', id)
      
      if (error) {
        console.error('Supabase delete failed:', error)
      }
    }

    return { success: true }
  } catch (error: any) {
    console.error('Error deleting lead:', error)
    return { success: false, error: error.message || 'Failed to delete lead.' }
  }
}
