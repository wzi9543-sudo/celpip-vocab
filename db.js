// Supabase client — loaded via CDN in index.html before this file
const { createClient } = supabase;
const db = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function dbGetDue() {
  const t = today();
  const { data, error } = await db
    .from('words')
    .select('*')
    .lte('next_review', t)
    .eq('mastered', false)
    .order('next_review');
  if (error) throw error;
  return data;
}

async function dbGetAll() {
  const { data, error } = await db
    .from('words')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}

async function dbGetWord(id) {
  const { data, error } = await db.from('words').select('*').eq('id', id).single();
  if (error) throw error;
  return data;
}

async function dbUpdateWord(id, fields) {
  const { error } = await db.from('words').update(fields).eq('id', id);
  if (error) throw error;
}

async function dbAddWord(wordObj) {
  const { data, error } = await db.from('words').insert(wordObj).select().single();
  if (error) throw error;
  return data;
}

async function dbAddWords(wordObjs) {
  const { error } = await db.from('words').insert(wordObjs);
  if (error) throw error;
}

async function dbDeleteWord(id) {
  const { error } = await db.from('words').delete().eq('id', id);
  if (error) throw error;
}

async function dbCount() {
  const { count, error } = await db
    .from('words')
    .select('*', { count: 'exact', head: true });
  if (error) throw error;
  return count;
}
