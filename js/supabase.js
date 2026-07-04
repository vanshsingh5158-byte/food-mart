

const SUPABASE_URL = 'https://nhikovbkrfyfngtjhqgq.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5oaWtvdmJrcmZ5Zm5ndGpocWdxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIyMjE2OTgsImV4cCI6MjA5Nzc5NzY5OH0.5BWZS49OdiGOzu9JXCehRVfmbhY4W2FQ47ty3JcglaI';

// Create and export the Supabase client
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
