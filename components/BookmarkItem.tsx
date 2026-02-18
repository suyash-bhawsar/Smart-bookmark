'use client';

import { useState } from 'react';

interface Bookmark {
  id: string;
  title: string;
  url: string;
  created_at: string;
}

interface BookmarkItemProps {
  bookmark: Bookmark;
  onDelete: (id: string) => void;
}

export default function BookmarkItem({ bookmark, onDelete }: BookmarkItemProps) {
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this bookmark?')) {
      setDeleting(true);
      await onDelete(bookmark.id);
      setDeleting(false);
    }
  };

  const getHostname = (url: string) => {
    try {
      return new URL(url).hostname;
    } catch {
      return url;
    }
  };

  const formatDate = (dateString: string) => {
    try {
      let d = dateString;
      // If the timestamp doesn't include a timezone or 'Z', treat it as UTC
      // Examples without timezone: "2026-02-17 09:24:00" or "2026-02-17T09:24:00"
      if (!/[zZ]|[+\-]\d{2}:?\d{2}$/.test(d)) {
        d = d.replace(' ', 'T');
        if (!d.endsWith('Z')) d = d + 'Z';
      }

      const date = new Date(d);
      return new Intl.DateTimeFormat('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
        timeZone: 'Asia/Kolkata',
      }).format(date);
    } catch {
      return dateString;
    }
  };

  return (
    <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:shadow-md transition">
      <div className="flex-1 min-w-0">
        <a
          href={bookmark.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-lg font-semibold text-blue-600 hover:text-blue-800 break-words"
        >
          {bookmark.title}
        </a>
        <p className="text-sm text-gray-500 mt-1">{getHostname(bookmark.url)}</p>
        <p className="text-xs text-gray-400 mt-1">{formatDate(bookmark.created_at)}</p>
      </div>
      <button
        onClick={handleDelete}
        disabled={deleting}
        className="ml-4 bg-red-500 hover:bg-red-600 text-white px-3 py-2 rounded transition disabled:opacity-50 flex-shrink-0"
      >
        {deleting ? 'Deleting...' : 'Delete'}
      </button>
    </div>
  );
}
