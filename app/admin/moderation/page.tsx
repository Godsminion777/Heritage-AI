'use client'

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import AdminDashboard from '../page';

export default function ModerationPage() {
  return <AdminDashboard />;
}
