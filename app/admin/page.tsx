'use client'

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

interface Story {
  id: string;
  title: string;
  author: string;
  culture: string;
  status: string;
  createdAt: string;
  user: {
    name: string;
    email: string;
  };
}

export default function AdminDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [pendingStories, setPendingStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/');
      return;
    }

    if (status === 'authenticated') {
      const userRole = (session?.user as any)?.role;
      if (userRole !== 'ADMIN' && userRole !== 'MODERATOR') {
        router.push('/');
        return;
      }

      fetchPendingStories();
    }
  }, [status, session, router]);

  const fetchPendingStories = async () => {
    try {
      const response = await fetch('/api/admin/stories/pending');
      if (response.ok) {
        const data = await response.json();
        setPendingStories(data);
      }
    } catch (error) {
      console.error('Error fetching pending stories:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (storyId: string) => {
    try {
      const response = await fetch(`/api/admin/stories/${storyId}/approve`, {
        method: 'POST',
      });
      if (response.ok) {
        fetchPendingStories();
      }
    } catch (error) {
      console.error('Error approving story:', error);
    }
  };

  const handleReject = async (storyId: string, reason: string) => {
    try {
      const response = await fetch(`/api/admin/stories/${storyId}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason }),
      });
      if (response.ok) {
        fetchPendingStories();
      }
    } catch (error) {
      console.error('Error rejecting story:', error);
    }
  };

  if (status === 'loading' || loading) {
    return <div className="p-20 text-center font-bold">Loading...</div>;
  }

  return (
    <div className="p-10 space-y-8">
      <div>
        <h1 className="text-5xl font-black text-slate-900 dark:text-white">Admin Dashboard</h1>
        <p className="text-slate-600 dark:text-slate-400 text-lg font-medium mt-2">
          Moderate and manage community content
        </p>
      </div>

      <div className="space-y-6">
        <h2 className="text-3xl font-black text-slate-800 dark:text-white">Pending Stories</h2>
        
        {pendingStories.length === 0 ? (
          <div className="p-20 border-4 border-dashed rounded-[50px] text-center">
            <p className="text-xl font-black text-slate-400">No pending stories</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {pendingStories.map((story) => (
              <div
                key={story.id}
                className="p-8 bg-white dark:bg-slate-900 rounded-[40px] border border-slate-200 dark:border-slate-800 shadow-sm"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-2xl font-black text-slate-900 dark:text-white">{story.title}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                      by {story.author} • {story.culture}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">
                      Submitted by {story.user.name || story.user.email}
                    </p>
                  </div>
                  <span className="px-4 py-2 bg-amber-100 dark:bg-amber-900/20 text-amber-700 dark:text-amber-500 rounded-full text-xs font-black uppercase">
                    {story.status}
                  </span>
                </div>
                
                <div className="flex gap-4 mt-6">
                  <button
                    onClick={() => handleApprove(story.id)}
                    className="px-6 py-3 bg-green-600 text-white font-black rounded-xl hover:bg-green-700 transition-all"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => {
                      const reason = prompt('Rejection reason:');
                      if (reason) {
                        handleReject(story.id, reason);
                      }
                    }}
                    className="px-6 py-3 bg-red-600 text-white font-black rounded-xl hover:bg-red-700 transition-all"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
