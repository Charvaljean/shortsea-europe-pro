import { supabase } from './supabaseClient';

export async function logToolUsage(userId: string, toolName: string) {
  await supabase.from('tool_usage_log').insert({
    user_id: userId,
    tool_name: toolName
  });
}

export async function getDailyUsageCount(userId: string, toolName: string) {
  const { data, error } = await supabase
    .from('tool_usage_log')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('tool_name', toolName)
    .gte('timestamp', new Date().toISOString().split('T')[0]); // vandaag

  if (error) return 0;
  return data?.length ?? 0;
}
