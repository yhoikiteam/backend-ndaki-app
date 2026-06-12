import { NextResponse } from 'next/server';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { createClient } from '@supabase/supabase-js'; // Pastikan sudah install library ini

// 1. Inisialisasi S3 Client untuk R2
const s3Client = new S3Client({
  region: 'auto',
  endpoint: process.env.R2_ENDPOINT || '',
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || '',
  },
});

// 2. Inisialisasi Supabase Client (Gunakan Service Role jika bypass RLS, atau Anon Key jika pakai headers)
// Disarankan pakai Service Role di sisi server agar aman saat update data user
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY || '' 
);

const BUCKET_NAME = process.env.R2_BUCKET_NAME || 'ndaki-app-storage';
const PUBLIC_DOMAIN = 'https://data.ndaki.site'; 

export async function POST(request: Request) {
  try {
    // 3. Ambil Token JWT Supabase dari Header Authorization
    const authHeader = request.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    const token = authHeader.split(' ')[1];

    // Get User ID dari Supabase Auth berdasarkan token yang dikirim client
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(token);
    
    if (authError || !user) {
      return NextResponse.json({ success: false, error: 'Sesi tidak valid atau kedaluwarsa.' }, { status: 401 });
    }

    const userId = user.id; // UUID dari auth.users yang sinkron dengan public.users.id

    // 4. Parsing Form Data (File Gambar)
    const formData = await request.formData();
    const file = formData.get('avatar') as File | null;

    if (!file) {
      return NextResponse.json({ success: false, error: 'Tidak ada berkas.' }, { status: 400 });
    }

    // Konversi ke Buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const fileExt = file.name.split('.').pop() || 'jpg';
    
    // Path: ndaki-app-data/profile_image/[userId]/avatar_[timestamp].[ext]
    const destinationKey = `ndaki-app-data/profile_image/${userId}/avatar_${Date.now()}.${fileExt}`;

    // 5. Upload Berkas ke Cloudflare R2
    await s3Client.send(
      new PutObjectCommand({
        Bucket: BUCKET_NAME,
        Key: destinationKey,
        Body: buffer,
        ContentType: file.type,
      })
    );

    const finalAvatarUrl = `${PUBLIC_DOMAIN}/${destinationKey}`;

    // 6. UPDATE ke Tabel public.users
    const { error: dbError } = await supabaseAdmin
      .from('users')
      .update({ avatar_url: finalAvatarUrl })
      .eq('id', userId); // Mencocokkan UUID user

    if (dbError) {
      console.error('Database Update Error:', dbError);
      return NextResponse.json(
        { success: false, error: 'Gagal memperbarui foto profil di database.' },
        { status: 500 }
      );
    }

    // 7. Response Sukses
    return NextResponse.json({
      success: true,
      message: 'Foto profil berhasil diperbarui.',
      avatarUrl: finalAvatarUrl,
    });

  } catch (error: any) {
    console.error('Server Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Server error.' },
      { status: 500 }
    );
  }
}