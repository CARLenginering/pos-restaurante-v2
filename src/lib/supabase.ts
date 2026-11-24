import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://axlkugyzuzbulfayjspn.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF4bGt1Z3l6dXpidWxmYXlqc3BuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ3MzI4MjAsImV4cCI6MjExMDMwODgyMH0.hklGVXSUqpIQM7R_hXdcua9ACU--8cr3tk_s6OQhKhE'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)