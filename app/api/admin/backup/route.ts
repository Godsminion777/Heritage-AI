import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/middleware/admin';
import { backupDatabase } from '@/lib/backup';

// POST /api/admin/backup - Trigger manual backup (admin only)
export async function POST(request: NextRequest) {
  try {
    const auth = await requireAdmin(request);
    if (auth instanceof NextResponse) {
      return auth;
    }

    const backupPath = await backupDatabase();

    return NextResponse.json({
      success: true,
      message: 'Backup created successfully',
      path: backupPath,
    });
  } catch (error: any) {
    console.error('Backup error:', error);
    return NextResponse.json(
      { error: error.message || 'Backup failed' },
      { status: 500 }
    );
  }
}
