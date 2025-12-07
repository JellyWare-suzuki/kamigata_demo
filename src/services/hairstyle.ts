import { supabase, HairRecord, HairImage } from '../lib/supabase';

export async function getHairRecordsByType(type: 'model' | 'me') {
  const { data, error } = await supabase
    .from('hair_records')
    .select('*')
    .eq('type', type)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data as HairRecord[];
}

export async function getHairRecordById(id: string) {
  const { data, error } = await supabase
    .from('hair_records')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  return data as HairRecord | null;
}

export async function getHairImagesByRecordId(recordId: string) {
  const { data, error } = await supabase
    .from('hair_images')
    .select('*')
    .eq('record_id', recordId)
    .order('position', { ascending: true });

  if (error) throw error;
  return data as HairImage[];
}

export async function createHairRecord(type: 'model' | 'me', memo: string = '') {
  const { data, error } = await supabase
    .from('hair_records')
    .insert({ type, memo })
    .select()
    .single();

  if (error) throw error;
  return data as HairRecord;
}

export async function updateHairRecordMemo(id: string, memo: string) {
  const { data, error } = await supabase
    .from('hair_records')
    .update({ memo, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data as HairRecord;
}

export async function deleteHairRecord(id: string) {
  const { error } = await supabase
    .from('hair_records')
    .delete()
    .eq('id', id);

  if (error) throw error;
}

export async function uploadImage(file: File) {
  const fileExt = file.name.split('.').pop();
  const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;
  const filePath = `${fileName}`;

  const { error: uploadError } = await supabase.storage
    .from('hairstyle-images')
    .upload(filePath, file);

  if (uploadError) throw uploadError;

  const { data } = supabase.storage
    .from('hairstyle-images')
    .getPublicUrl(filePath);

  return data.publicUrl;
}

export async function addHairImage(
  recordId: string,
  imageUrl: string,
  position: number
) {
  const { data, error } = await supabase
    .from('hair_images')
    .insert({
      record_id: recordId,
      image_url: imageUrl,
      position,
    })
    .select()
    .single();

  if (error) throw error;
  return data as HairImage;
}

export async function updateHairImage(
  id: string,
  imageUrl: string
) {
  const { data, error } = await supabase
    .from('hair_images')
    .update({ image_url: imageUrl })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data as HairImage;
}

export async function deleteHairImage(id: string, imageUrl: string) {
  const fileName = imageUrl.split('/').pop();
  if (fileName) {
    await supabase.storage
      .from('hairstyle-images')
      .remove([fileName]);
  }

  const { error } = await supabase
    .from('hair_images')
    .delete()
    .eq('id', id);

  if (error) throw error;
}
