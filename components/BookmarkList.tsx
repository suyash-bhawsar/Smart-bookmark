 'use client';

import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import BookmarkItem from './BookmarkItem';

interface Bookmark {
	id: string;
	title: string;
	url: string;
	created_at: string;
}

export default function BookmarkList({ userId }: { userId: string | undefined }) {
	const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');

	useEffect(() => {
		if (!userId) return;

		let subscribed = true;

		const fetchBookmarks = async () => {
			setLoading(true);
			const { data, error: fetchError } = await supabase
				.from('bookmarks')
				.select('*')
				.eq('user_id', userId)
				.order('created_at', { ascending: false });

			if (fetchError) {
				setError('Failed to load bookmarks');
				console.error(fetchError);
			} else if (subscribed) {
				setBookmarks((data as Bookmark[]) || []);
			}
			setLoading(false);
		};

		fetchBookmarks();

		const channel = supabase
			.channel('bookmarks-channel')
			.on(
				'postgres_changes',
				{
					event: '*',
					schema: 'public',
					table: 'bookmarks',
					filter: `user_id=eq.${userId}`,
				},
				(payload) => {
					const evt = (payload as any).eventType;
					if (evt === 'INSERT') {
						setBookmarks((prev) => [(payload as any).new as Bookmark, ...prev]);
					} else if (evt === 'DELETE') {
						setBookmarks((prev) => prev.filter((b) => b.id !== (payload as any).old.id));
					}
				}
			)
			.subscribe();

		return () => {
			subscribed = false;
			channel.unsubscribe();
		};
	}, [userId]);

	const handleDelete = async (id: string) => {
		const { error: deleteError } = await supabase.from('bookmarks').delete().eq('id', id).eq('user_id', userId);
		if (deleteError) console.error('Failed to delete bookmark:', deleteError);
	};

	if (loading) return <div className="text-center text-gray-500">Loading bookmarks...</div>;
	if (error) return <div className="text-center text-red-500">{error}</div>;
	if (bookmarks.length === 0)
		return (
			<div className="text-center text-gray-500 py-8">
				<p>No bookmarks yet. Add one to get started!</p>
			</div>
		);

	return (
		<div className="space-y-4">
			{bookmarks.map((bookmark) => (
				<BookmarkItem key={bookmark.id} bookmark={bookmark} onDelete={handleDelete} />
			))}
		</div>
	);
}

