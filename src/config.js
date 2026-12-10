// Clé "publishable" Supabase : conçue pour être publique (lecture limitée par les règles RLS).
export const SUPABASE_URL = "https://vcyfqcyjjbgmpczctsca.supabase.co";
export const SUPABASE_KEY = "sb_publishable_GIXBXxCCUFUpBffnSxSOzQ_Va4j5NqG";
// "preview" = lit public/preview-stories.json ; "supabase" = lit la base
export const SOURCE = (typeof __SOURCE__ !== "undefined" ? __SOURCE__ : "supabase");
