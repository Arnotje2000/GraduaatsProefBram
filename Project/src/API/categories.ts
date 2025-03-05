import { Category } from "@/types/database.types";
import { createClient } from "@/utils/supabase/server";

export async function getCategories(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('user_id', userId);

  if (error) {
    console.error('Error fetching categories:', error);
    return [];
  }

  return data;
}

export async function addCategory(category: Category) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('categories')
    .insert(category);

  if (error) {
    console.error('Error adding category:', error);
    return null;
  }

  return data;
}   