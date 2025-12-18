import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  "https://cfymedcsaebkhbhqazza.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNmeW1lZGNzYWVia2hiaHFhenphIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg3OTY5ODUsImV4cCI6MjA3NDM3Mjk4NX0.K3LWQDzgq1OHjrlPEe1S0FHF8pULPVReg3tT-oqRBPg"
);
