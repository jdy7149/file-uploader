const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY,
);

const uploadsBucket = supabase.storage.from('uploads');

module.exports = { supabase, uploadsBucket };
