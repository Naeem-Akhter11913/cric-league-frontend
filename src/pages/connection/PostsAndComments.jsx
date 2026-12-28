import React, { useState } from 'react';

const INITIAL_POSTS = [
  {
    id: 'post-101',
    author: 'Cricket Live Broadcasts',
    timestamp: '2 hours ago',
    caption: 'Match day under the lights! What an incredible opening over #CricketLive #MatchDay',
    image: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=900&q=80',
    likes: 1240,
    shares: 210,
    comments: [
      {
        id: 'c-1',
        user: 'Rahul Sharma',
        text: 'What a stunning shot! That cover drive was pure class.',
        time: '12m ago',
        reply: 'Absolutely! In top form tonight.',
      },
      {
        id: 'c-2',
        user: 'Sarah Jenkins',
        text: 'Who won the toss? Missed the opening minutes!',
        time: '24m ago',
        reply: null,
      },
    ],
  },
  {
    id: 'post-102',
    author: 'Cricket Live Broadcasts',
    timestamp: '5 hours ago',
    caption: 'Massive wicket! The skipper strikes again right when the team needed it.',
    image: 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=900&q=80',
    likes: 843,
    shares: 89,
    comments: [
      {
        id: 'c-3',
        user: 'Amit Patel',
        text: 'Is the livestream starting soon? Looking forward to the player stats!',
        time: '35m ago',
        reply: null,
      },
    ],
  },
];

export default function PostsAndComments({ activePageName = 'Cricket Live Broadcasts' }) {
  const [posts, setPosts] = useState(INITIAL_POSTS);
  const [searchQuery, setSearchQuery] = useState('');

  // Composer state
  const [caption, setCaption] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);

  // Slide-over comment drawer state
  const [selectedPostId, setSelectedPostId] = useState(null);
  const [replyDrafts, setReplyDrafts] = useState({});

  const selectedPost = posts.find((p) => p.id === selectedPostId) || null;

  const filteredPosts = posts.filter((post) =>
    post.caption.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedImage(URL.createObjectURL(file));
  };

  const handlePublishPost = (e) => {
    e.preventDefault();
    if (!caption.trim() && !selectedImage) return;

    const newPost = {
      id: `post-${Date.now()}`,
      author: activePageName,
      timestamp: 'Just now',
      caption: caption.trim(),
      image: selectedImage,
      likes: 0,
      shares: 0,
      comments: [],
    };

    setPosts([newPost, ...posts]);
    setCaption('');
    setSelectedImage(null);
  };

  const handleDeletePost = (postId) => {
    setPosts((prev) => prev.filter((p) => p.id !== postId));
    if (selectedPostId === postId) setSelectedPostId(null);
  };

  const handleSendReply = (postId, commentId) => {
    const text = (replyDrafts[commentId] || '').trim();
    if (!text) return;

    setPosts((prev) =>
      prev.map((post) =>
        post.id !== postId
          ? post
          : {
              ...post,
              comments: post.comments.map((comment) =>
                comment.id !== commentId ? comment : { ...comment, reply: text }
              ),
            }
      )
    );
    setReplyDrafts((prev) => ({ ...prev, [commentId]: '' }));
  };

  const handleDeleteComment = (postId, commentId) => {
    setPosts((prev) =>
      prev.map((post) =>
        post.id !== postId
          ? post
          : {
              ...post,
              comments: post.comments.filter((c) => c.id !== commentId),
            }
      )
    );
  };

  return (
    <div className="space-y-6">
      {/* Photo Post Composer */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Create New Photo Post</h2>
          <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-600/20">
            Posting as {activePageName}
          </span>
        </div>

        <form onSubmit={handlePublishPost} className="mt-4 space-y-4">
          <textarea
            rows={3}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Write a caption for your match update or photo..."
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />

          {selectedImage && (
            <div className="relative inline-block overflow-hidden rounded-lg border border-slate-200">
              <img
                src={selectedImage}
                alt="Post preview"
                className="max-h-48 w-auto object-cover"
              />
              <button
                type="button"
                onClick={() => setSelectedImage(null)}
                className="absolute right-2 top-2 rounded-full bg-slate-900/75 px-2.5 py-1 text-xs font-medium text-white hover:bg-slate-900"
              >
                Remove
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
              <svg
                className="h-4 w-4 text-slate-500"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="1.8"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Z"
                />
              </svg>
              Upload Photo
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="sr-only"
              />
            </label>

            <button
              type="submit"
              disabled={!caption.trim() && !selectedImage}
              className="rounded-lg bg-[#1877F2] px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#166FE5] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Publish to Facebook
            </button>
          </div>
        </form>
      </section>

      {/* Search & Filter Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="text-sm font-semibold text-slate-900">
          Published Posts ({filteredPosts.length})
        </h3>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search posts by caption..."
          className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 sm:w-72"
        />
      </div>

      {/* Posts Card Grid */}
      {filteredPosts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          No posts match your search.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {filteredPosts.map((post) => (
            <article
              key={post.id}
              className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
            >
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{post.author}</p>
                    <p className="text-xs text-slate-500">{post.timestamp}</p>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                    Published
                  </span>
                </div>
                <p className="mt-3 text-sm text-slate-700">{post.caption}</p>
              </div>

              {post.image && (
                <div className="aspect-video w-full overflow-hidden bg-slate-100">
                  <img
                    src={post.image}
                    alt={post.caption}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}

              <div className="mt-auto border-t border-slate-100 p-4">
                <div className="mb-3 flex items-center gap-4 text-xs text-slate-500">
                  <span>{post.likes} Likes</span>
                  <span>{post.comments.length} Comments</span>
                  <span>{post.shares} Shares</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedPostId(post.id)}
                    className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    View Comments ({post.comments.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeletePost(post.id)}
                    className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                  >
                    Delete Post
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Slide-over Comments Drawer */}
      {selectedPost && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={() => setSelectedPostId(null)}
          />
          <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Comments ({selectedPost.comments.length})
                </h3>
                <p className="truncate text-xs text-slate-500 max-w-[260px]">
                  {selectedPost.caption}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPostId(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              {selectedPost.comments.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-500">
                  No comments on this post yet.
                </p>
              ) : (
                selectedPost.comments.map((comment) => (
                  <div
                    key={comment.id}
                    className="rounded-lg border border-slate-200 bg-slate-50 p-3.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-slate-900">
                        {comment.user}
                      </span>
                      <span className="text-xs text-slate-400">{comment.time}</span>
                    </div>
                    <p className="mt-1 text-sm text-slate-700">{comment.text}</p>

                    {comment.reply && (
                      <div className="mt-2.5 rounded-md border-l-2 border-blue-500 bg-white px-3 py-2 text-xs text-slate-700">
                        <span className="font-semibold text-blue-700">
                          {activePageName}:{' '}
                        </span>
                        {comment.reply}
                      </div>
                    )}

                    <div className="mt-3 flex gap-2">
                      <input
                        type="text"
                        value={replyDrafts[comment.id] || ''}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({
                            ...prev,
                            [comment.id]: e.target.value,
                          }))
                        }
                        placeholder="Reply as Page..."
                        className="flex-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-blue-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleSendReply(selectedPost.id, comment.id)}
                        className="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                      >
                        Reply
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteComment(selectedPost.id, comment.id)}
                        className="rounded-md border border-red-200 bg-white px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}