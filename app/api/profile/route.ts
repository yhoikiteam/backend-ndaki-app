import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/src/lib/supabase-admin';

/**
 * Ambil user dari Bearer Token
 */
async function getUserFromRequest(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');

    if (!authHeader?.startsWith('Bearer ')) {
      return null;
    }

    const token = authHeader.split(' ')[1];

    const {
      data: { user },
      error,
    } = await supabaseAdmin.auth.getUser(token);

    if (error || !user) {
      return null;
    }

    return user;
  } catch {
    return null;
  }
}

/**
 * GET PROFILE
 */
export async function GET(request: NextRequest) {
  try {
    const user = await getUserFromRequest(request);

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const userId = user.id;

    const [
      userResult,
      statsResult,
      emergencyResult,
      certificateResult,
    ] = await Promise.all([
      supabaseAdmin
        .from('users')
        .select(
          `
          id,
          username,
          full_name,
          avatar_url,
          phone,
          address
        `
        )
        .eq('id', userId)
        .single(),

      supabaseAdmin
        .from('user_hiking_stats')
        .select(
          `
          tektok_count,
          total_trips,
          total_elevation_m,
          camp_count,
          total_distance_km,
          total_hours
        `
        )
        .eq('user_id', userId)
        .single(),

      supabaseAdmin
        .from('emergency_contacts')
        .select(
          `
          id,
          name,
          relationship,
          phone
        `
        )
        .eq('user_id', userId),

      supabaseAdmin
        .from('digital_certificates')
        .select(
          `
          id,
          certificate_code,
          issued_at,
          mountains (
            mountain_name
          )
        `
        )
        .eq('user_id', userId),
    ]);

    if (userResult.error || !userResult.data) {
      return NextResponse.json(
        {
          error: 'User profile tidak ditemukan',
        },
        {
          status: 404,
        }
      );
    }

    const userData = userResult.data;
    const statsData = statsResult.data;
    const emergencyData = emergencyResult.data || [];
    const certificatesData = certificateResult.data || [];

    return NextResponse.json(
      {
        profile: {
          username: userData.username,
          fullName: userData.full_name,
          email: user.email ?? '',
          phone: userData.phone ?? '',
          address: userData.address ?? '',
          avatarUrl: userData.avatar_url,
        },

        stats: {
          tektokCount: statsData?.tektok_count ?? 0,
          totalTrips: statsData?.total_trips ?? 0,
          totalElevation:
            statsData?.total_elevation_m ?? 0,
          campCount: statsData?.camp_count ?? 0,
          totalDistance: Number(
            statsData?.total_distance_km ?? 0
          ),
          totalHours: statsData?.total_hours ?? 0,
        },

        emergencyContacts: emergencyData.map(
          (contact) => ({
            id: contact.id,
            name: contact.name,
            relation: contact.relationship,
            phone: contact.phone,
          })
        ),

        certificates: certificatesData.map(
          (cert: any) => ({
            id: cert.id,
            mountain:
              cert.mountains?.mountain_name ??
              'Gunung Tidak Diketahui',

            date: new Date(
              cert.issued_at
            ).toLocaleDateString('id-ID', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            }),

            code: cert.certificate_code,
          })
        ),
      },
      {
        status: 200,
      }
    );
  } catch (error: any) {
    return NextResponse.json(
      {
        error: 'Internal Server Error',
        details: error.message,
      },
      {
        status: 500,
      }
    );
  }
}

/**
 * UPDATE PROFILE
 */
export async function PUT(request: NextRequest) {
  try {
    const user = await getUserFromRequest(request);

    if (!user) {
      return NextResponse.json(
        {
          error: 'Unauthorized',
        },
        {
          status: 401,
        }
      );
    }

    const body = await request.json();

    const {
      fullName,
      phone,
      address,
    } = body;

    if (!fullName) {
      return NextResponse.json(
        {
          error: 'Nama lengkap wajib diisi',
        },
        {
          status: 400,
        }
      );
    }

    const { data, error } = await supabaseAdmin
      .from('users')
      .update({
        full_name: fullName,
        phone,
        address,
      })
      .eq('id', user.id)
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        {
          error: 'Gagal update profil',
          details: error.message,
        },
        {
          status: 400,
        }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Profil berhasil diperbarui',

        updatedData: {
          fullName: data.full_name,
          phone: data.phone,
          address: data.address,
        },
      },
      {
        status: 200,
      }
    );
  } catch (error: any) {
    return NextResponse.json(
      {
        error: 'Internal Server Error',
        details: error.message,
      },
      {
        status: 500,
      }
    );
  }
}