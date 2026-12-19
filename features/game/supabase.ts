import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

/**
 * عميل Supabase إن توفّرت المفاتيح العامة، وإلا null — والنتيجة أن الغرفة تعمل
 * بالوضع المحلي (بين تبويبات نفس المتصفح) بدون أي إعداد.
 * ملاحظة: المفاتيح هنا anon/public بطبيعتها، وما في أي JWT حساس مخزّن بالمتصفح.
 */
export const supabase: SupabaseClient | null = url && key ? createClient(url, key) : null
