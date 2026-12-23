import { createClient } from '@supabase/supabase-js'
// Public browser credentials. Access is controlled by Supabase policies, not these values.
// NEVER put a service_role key or database password here.
export const supabase = createClient(
  'https://xgujaisajtgqdysvmibc.supabase.co',
  'sb_publishable_9EzTiBpwA2QTrnA0HKmndA_i8ezwveG'
)
export const BUCKET = 'house-models'
