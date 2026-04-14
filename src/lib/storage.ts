import { supabase } from '@/integrations/supabase/client';
import imageCompression from 'browser-image-compression';

const compressionOptions = {
  maxSizeMB: 0.5,
  maxWidthOrHeight: 1200,
  useWebWorker: true,
};

export async function compressImage(file: File): Promise<File> {
  try {
    return await imageCompression(file, compressionOptions);
  } catch {
    return file; // fallback to original
  }
}

export async function uploadProductImage(userId: string, file: File): Promise<string> {
  const compressed = await compressImage(file);
  const ext = file.name.split('.').pop() || 'jpg';
  const path = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

  const { error } = await supabase.storage
    .from('product-images')
    .upload(path, compressed, { contentType: compressed.type });

  if (error) throw error;

  const { data } = supabase.storage.from('product-images').getPublicUrl(path);
  return data.publicUrl;
}

export async function uploadProfilePhoto(userId: string, file: File): Promise<string> {
  const compressed = await compressImage(file);
  const ext = file.name.split('.').pop() || 'jpg';
  const path = `${userId}/avatar.${ext}`;

  const { error } = await supabase.storage
    .from('profile-photos')
    .upload(path, compressed, { contentType: compressed.type, upsert: true });

  if (error) throw error;

  const { data } = supabase.storage.from('profile-photos').getPublicUrl(path);
  return data.publicUrl;
}
