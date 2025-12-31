export async function upgradeToPro(userId: string) {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .update({ subscription_status: 'pro' })
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;

    return { success: true, profile: data };
  } catch (error: any) {
    console.error('Upgrade error:', error);
    return { success: false, error: error.message };
  }
}
