
import { createClient } from '@supabase/supabase-js'

const supabaseUrl=process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey=process.env.EXPO_PUBLIC_SUPABASE_KEY!;

if(!supabaseUrl || !supabaseAnonKey){
    throw new Error(
        "Missing Supabase env vars. Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_KEY to your .env file",
        
    );
}

export function createClerkSupabaseClient(
    getToken:()=>Promise<string|null>,
){
    return createClient(supabaseUrl, supabaseAnonKey,{
        async accessToken() {
            const token=await getToken()

            if (token) {
  const payload = JSON.parse(
    atob(token.split(".")[1])
  );

  console.log("JWT role:", payload.role);
  console.log("JWT subject:", payload.sub);
}
            return getToken();
        }
    })
}
