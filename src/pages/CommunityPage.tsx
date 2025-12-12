/**
 * Community Page - Improved with Supabase
 * 
 * Forum-style community with real-time updates
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playPop } from '../services/soundService';
import {
    CommunityPost,
    CommunityComment,
    fetchPosts,
    createPost,
    fetchComments,
    addComment,
    getLikedPosts,
    toggleLocalLike,
    timeAgo,
    getCommunityUser,
    setCommunityUser,
} from '../services/communityService';

const categoryInfo = {
    question: { label: 'سؤال', emoji: '❓', color: 'bg-blue-500' },
    discussion: { label: 'نقاش', emoji: '💬', color: 'bg-green-500' },
    tip: { label: 'نصيحة', emoji: '💡', color: 'bg-yellow-500' },
    bug: { label: 'مشكلة', emoji: '🐛', color: 'bg-red-500' },
    suggestion: { label: 'اقتراح', emoji: '✨', color: 'bg-purple-500' },
};

// Default posts for first-time users
const defaultPosts: CommunityPost[] = [
    {
        id: 'default_1',
        author_id: 'system',
        author_name: 'مرحباً بكم',
        author_avatar: '👋',
        title: 'مرحباً في مجتمع الألعاب!',
        content: 'شاركوا تجاربكم وأسئلتكم واقتراحاتكم هنا. نحن سعداء بانضمامكم!',
        category: 'discussion',
        likes: 50,
        comments_count: 5,
        is_hot: true,
        is_pinned: true,
        created_at: new Date().toISOString(),
    },
    {
        id: 'default_2',
        author_id: 'system',
        author_name: 'أحمد',
        author_avatar: '🎮',
        title: 'نصائح للفوز في لعبة الجاسوس',
        content: 'إذا كنت الجاسوس، حاول أن تسأل أسئلة عامة في البداية. إذا كنت مواطناً، اسأل أسئلة محددة!',
        category: 'tip',
        likes: 25,
        comments_count: 8,
        is_hot: true,
        is_pinned: false,
        created_at: new Date(Date.now() - 3600000).toISOString(),
    },
    {
        id: 'default_3',
        author_id: 'system',
        author_name: 'سارة',
        author_avatar: '🎨',
        title: 'اقتراح: إضافة لعبة الشطرنج',
        content: 'أتمنى إضافة لعبة الشطرنج للعب مع الأصدقاء أونلاين. ما رأيكم؟',
        category: 'suggestion',
        likes: 35,
        comments_count: 12,
        is_hot: false,
        is_pinned: false,
        created_at: new Date(Date.now() - 7200000).toISOString(),
    },
];

const CommunityPage: React.FC = () => {
    const [posts, setPosts] = useState<CommunityPost[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());

    // New Post Modal
    const [showNewPost, setShowNewPost] = useState(false);
    const [newPost, setNewPost] = useState({
        title: '',
        content: '',
        category: 'discussion' as CommunityPost['category'],
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Post Detail Modal
    const [selectedPost, setSelectedPost] = useState<CommunityPost | null>(null);
    const [comments, setComments] = useState<CommunityComment[]>([]);
    const [newComment, setNewComment] = useState('');
    const [loadingComments, setLoadingComments] = useState(false);

    // User settings
    const [showSettings, setShowSettings] = useState(false);
    const [userName, setUserName] = useState('');
    const [userAvatar, setUserAvatar] = useState('👤');

    const avatarOptions = ['👤', '😀', '😎', '🤓', '🎮', '🕹️', '🎯', '🏆', '⭐', '🌟', '💫', '🔥'];

    // Load posts
    const loadPosts = useCallback(async () => {
        setLoading(true);
        try {
            const data = await fetchPosts();
            if (data.length > 0) {
                setPosts(data);
            } else {
                setPosts(defaultPosts);
            }
        } catch {
            setPosts(defaultPosts);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadPosts();
        setLikedPosts(getLikedPosts());

        const user = getCommunityUser();
        setUserName(user.name);
        setUserAvatar(user.avatar);
    }, [loadPosts]);

    // Filter posts
    const filteredPosts = selectedCategory === 'all'
        ? posts
        : selectedCategory === 'hot'
            ? posts.filter(p => p.is_hot)
            : posts.filter(p => p.category === selectedCategory);

    // Handle like
    const handleLike = (postId: string) => {
        playPop();
        const isLiked = toggleLocalLike(postId);
        setLikedPosts(getLikedPosts());

        // Update local post count
        setPosts(posts.map(p =>
            p.id === postId
                ? { ...p, likes: p.likes + (isLiked ? 1 : -1) }
                : p
        ));
    };

    // Create new post
    const handleCreatePost = async () => {
        if (!newPost.title.trim() || !newPost.content.trim()) return;

        setIsSubmitting(true);
        playClick();

        try {
            const created = await createPost(
                newPost.title.trim(),
                newPost.content.trim(),
                newPost.category
            );

            if (created) {
                setPosts([created, ...posts]);
                setShowNewPost(false);
                setNewPost({ title: '', content: '', category: 'discussion' });
                playPop();
            }
        } catch (err) {
            console.error('Failed to create post:', err);
        } finally {
            setIsSubmitting(false);
        }
    };

    // Open post detail
    const openPost = async (post: CommunityPost) => {
        playClick();
        setSelectedPost(post);
        setComments([]);
        setLoadingComments(true);

        try {
            const data = await fetchComments(post.id);
            setComments(data);
        } catch {
            // Show default comment
            setComments([{
                id: 'default',
                post_id: post.id,
                author_id: 'system',
                author_name: 'مستخدم',
                author_avatar: '😊',
                content: 'تعليق رائع! شكراً للمشاركة 👍',
                likes: 3,
                created_at: new Date().toISOString(),
            }]);
        } finally {
            setLoadingComments(false);
        }
    };

    // Add comment
    const handleAddComment = async () => {
        if (!newComment.trim() || !selectedPost) return;

        playClick();

        const user = getCommunityUser();
        const comment = await addComment(selectedPost.id, newComment.trim());

        if (comment) {
            setComments([...comments, comment]);
        } else {
            // Add locally
            setComments([...comments, {
                id: `local_${Date.now()}`,
                post_id: selectedPost.id,
                author_id: user.id,
                author_name: user.name,
                author_avatar: user.avatar,
                content: newComment.trim(),
                likes: 0,
                created_at: new Date().toISOString(),
            }]);
        }

        setNewComment('');
        playPop();
    };

    // Save user settings
    const saveUserSettings = () => {
        if (userName.trim()) {
            setCommunityUser(userName.trim(), userAvatar);
            setShowSettings(false);
            playPop();
        }
    };

    return (
        <div className="min-h-screen bg-background pb-24">
            <header className="sticky top-0 z-40 bg-card/95 backdrop-blur-sm border-b-4 border-border p-4">
                <div className="max-w-md mx-auto flex items-center justify-between">
                    <Link to="/" className="btn-icon" onClick={() => playClick()}>←</Link>
                    <h1 className="text-xl font-bold text-gradient">💬 المجتمع</h1>
                    <button
                        onClick={() => { playClick(); setShowSettings(true); }}
                        className="btn-icon text-xl"
                    >
                        {userAvatar}
                    </button>
                </div>
            </header>

            <main className="max-w-md mx-auto p-4">
                {/* Category Filter */}
                <div className="flex gap-2 overflow-x-auto pb-3 mb-4 hide-scrollbar">
                    <button
                        onClick={() => { playClick(); setSelectedCategory('all'); }}
                        className={`px-4 py-2 rounded-full whitespace-nowrap font-bold transition-all ${selectedCategory === 'all'
                                ? 'bg-primary text-white'
                                : 'bg-muted'
                            }`}
                    >
                        🎮 الكل
                    </button>
                    <button
                        onClick={() => { playClick(); setSelectedCategory('hot'); }}
                        className={`px-4 py-2 rounded-full whitespace-nowrap font-bold transition-all ${selectedCategory === 'hot'
                                ? 'bg-orange-500 text-white'
                                : 'bg-muted'
                            }`}
                    >
                        🔥 شائع
                    </button>
                    {Object.entries(categoryInfo).map(([key, info]) => (
                        <button
                            key={key}
                            onClick={() => { playClick(); setSelectedCategory(key); }}
                            className={`px-4 py-2 rounded-full whitespace-nowrap font-bold transition-all ${selectedCategory === key
                                    ? `${info.color} text-white`
                                    : 'bg-muted'
                                }`}
                        >
                            {info.emoji} {info.label}
                        </button>
                    ))}
                </div>

                {/* New Post Button */}
                <button
                    onClick={() => { playClick(); setShowNewPost(true); }}
                    className="w-full card-cartoon p-4 mb-4 flex items-center gap-3 hover:scale-[1.02] transition-transform"
                >
                    <span className="text-2xl">✏️</span>
                    <span className="text-muted-foreground">شارك شيئاً مع المجتمع...</span>
                </button>

                {/* Posts */}
                {loading ? (
                    <div className="text-center py-12">
                        <span className="text-4xl animate-bounce">⏳</span>
                        <p className="text-muted-foreground mt-2">جاري التحميل...</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {filteredPosts.map(post => (
                            <div
                                key={post.id}
                                className="card-cartoon p-4 cursor-pointer hover:scale-[1.01] transition-transform"
                                onClick={() => openPost(post)}
                            >
                                {/* Header */}
                                <div className="flex items-center gap-3 mb-3">
                                    <span className="text-3xl">{post.author_avatar}</span>
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className="font-bold">{post.author_name}</span>
                                            <span className={`text-xs text-white px-2 py-0.5 rounded-full ${categoryInfo[post.category].color}`}>
                                                {categoryInfo[post.category].emoji} {categoryInfo[post.category].label}
                                            </span>
                                            {post.is_hot && (
                                                <span className="text-xs bg-orange-500 text-white px-2 py-0.5 rounded-full">
                                                    🔥
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs text-muted-foreground">{timeAgo(post.created_at)}</p>
                                    </div>
                                </div>

                                {/* Content */}
                                <h3 className="font-bold text-lg mb-2">{post.title}</h3>
                                <p className="text-muted-foreground text-sm mb-4 line-clamp-2">{post.content}</p>

                                {/* Actions */}
                                <div className="flex items-center gap-4 pt-3 border-t border-border">
                                    <button
                                        onClick={(e) => { e.stopPropagation(); handleLike(post.id); }}
                                        className={`flex items-center gap-1 text-sm font-bold transition-colors ${likedPosts.has(post.id) ? 'text-red-500' : 'text-muted-foreground hover:text-red-500'
                                            }`}
                                    >
                                        <span>{likedPosts.has(post.id) ? '❤️' : '🤍'}</span>
                                        <span>{post.likes}</span>
                                    </button>
                                    <span className="flex items-center gap-1 text-sm text-muted-foreground">
                                        <span>💬</span>
                                        <span>{post.comments_count}</span>
                                    </span>
                                </div>
                            </div>
                        ))}

                        {filteredPosts.length === 0 && (
                            <div className="text-center py-12">
                                <span className="text-6xl block mb-4">📭</span>
                                <p className="text-muted-foreground">لا توجد منشورات</p>
                                <button
                                    onClick={() => setShowNewPost(true)}
                                    className="btn-primary mt-4"
                                >
                                    ✏️ أضف أول منشور
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </main>

            {/* New Post Modal */}
            {showNewPost && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
                    onClick={() => setShowNewPost(false)}
                >
                    <div
                        className="card-cartoon p-5 w-full max-w-md max-h-[85vh] overflow-y-auto animate-slide-up"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-bold">✏️ منشور جديد</h2>
                            <button
                                onClick={() => setShowNewPost(false)}
                                className="w-8 h-8 rounded-full bg-muted flex items-center justify-center"
                            >
                                ✕
                            </button>
                        </div>

                        {/* Category */}
                        <div className="mb-4">
                            <label className="block text-sm font-bold mb-2">الفئة</label>
                            <div className="flex flex-wrap gap-2">
                                {Object.entries(categoryInfo).map(([key, info]) => (
                                    <button
                                        key={key}
                                        onClick={() => setNewPost(p => ({ ...p, category: key as CommunityPost['category'] }))}
                                        className={`px-3 py-1.5 rounded-full text-sm font-bold transition-all ${newPost.category === key
                                                ? `${info.color} text-white`
                                                : 'bg-muted'
                                            }`}
                                    >
                                        {info.emoji} {info.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Title */}
                        <div className="mb-4">
                            <label className="block text-sm font-bold mb-2">العنوان</label>
                            <input
                                type="text"
                                value={newPost.title}
                                onChange={(e) => setNewPost(p => ({ ...p, title: e.target.value }))}
                                placeholder="عنوان المنشور..."
                                className="game-input"
                                maxLength={100}
                            />
                        </div>

                        {/* Content */}
                        <div className="mb-4">
                            <label className="block text-sm font-bold mb-2">المحتوى</label>
                            <textarea
                                value={newPost.content}
                                onChange={(e) => setNewPost(p => ({ ...p, content: e.target.value }))}
                                placeholder="اكتب محتوى المنشور..."
                                className="game-input min-h-[100px] resize-none"
                                maxLength={500}
                            />
                        </div>

                        <button
                            onClick={handleCreatePost}
                            disabled={!newPost.title.trim() || !newPost.content.trim() || isSubmitting}
                            className="btn-primary w-full py-3 disabled:opacity-50"
                        >
                            {isSubmitting ? '⏳ جاري النشر...' : '📤 نشر'}
                        </button>
                    </div>
                </div>
            )}

            {/* Post Detail Modal */}
            {selectedPost && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
                    onClick={() => setSelectedPost(null)}
                >
                    <div
                        className="card-cartoon p-5 w-full max-w-md max-h-[85vh] overflow-y-auto animate-slide-up"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between mb-4">
                            <span className={`text-sm text-white px-3 py-1 rounded-full ${categoryInfo[selectedPost.category].color}`}>
                                {categoryInfo[selectedPost.category].emoji} {categoryInfo[selectedPost.category].label}
                            </span>
                            <button
                                onClick={() => setSelectedPost(null)}
                                className="w-8 h-8 rounded-full bg-muted flex items-center justify-center"
                            >
                                ✕
                            </button>
                        </div>

                        {/* Author */}
                        <div className="flex items-center gap-3 mb-4">
                            <span className="text-3xl">{selectedPost.author_avatar}</span>
                            <div>
                                <p className="font-bold">{selectedPost.author_name}</p>
                                <p className="text-xs text-muted-foreground">{timeAgo(selectedPost.created_at)}</p>
                            </div>
                        </div>

                        {/* Content */}
                        <h2 className="text-lg font-bold mb-2">{selectedPost.title}</h2>
                        <p className="text-foreground text-sm mb-4">{selectedPost.content}</p>

                        {/* Stats */}
                        <div className="flex items-center gap-4 py-3 border-y border-border mb-4">
                            <button
                                onClick={() => handleLike(selectedPost.id)}
                                className={`flex items-center gap-1 font-bold ${likedPosts.has(selectedPost.id) ? 'text-red-500' : 'text-muted-foreground'
                                    }`}
                            >
                                <span className="text-lg">{likedPosts.has(selectedPost.id) ? '❤️' : '🤍'}</span>
                                <span>{selectedPost.likes}</span>
                            </button>
                            <span className="flex items-center gap-1 text-muted-foreground">
                                <span className="text-lg">💬</span>
                                <span>{comments.length} تعليق</span>
                            </span>
                        </div>

                        {/* Comments */}
                        <h3 className="font-bold mb-2 text-sm">التعليقات</h3>

                        {loadingComments ? (
                            <div className="text-center py-4">
                                <span className="animate-spin">⏳</span>
                            </div>
                        ) : (
                            <div className="space-y-2 mb-4">
                                {comments.map(comment => (
                                    <div key={comment.id} className="bg-muted/50 rounded-xl p-3">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="text-lg">{comment.author_avatar}</span>
                                            <span className="font-bold text-xs">{comment.author_name}</span>
                                            <span className="text-xs text-muted-foreground">{timeAgo(comment.created_at)}</span>
                                        </div>
                                        <p className="text-sm">{comment.content}</p>
                                    </div>
                                ))}

                                {comments.length === 0 && (
                                    <p className="text-center text-muted-foreground text-sm py-4">
                                        لا توجد تعليقات بعد
                                    </p>
                                )}
                            </div>
                        )}

                        {/* Add comment */}
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={newComment}
                                onChange={(e) => setNewComment(e.target.value)}
                                placeholder="اكتب تعليقاً..."
                                className="game-input flex-1 py-2"
                                onKeyDown={(e) => e.key === 'Enter' && handleAddComment()}
                            />
                            <button
                                onClick={handleAddComment}
                                disabled={!newComment.trim()}
                                className="btn-primary px-4 py-2 disabled:opacity-50"
                            >
                                📤
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* User Settings Modal */}
            {showSettings && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
                    onClick={() => setShowSettings(false)}
                >
                    <div
                        className="card-cartoon p-5 w-full max-w-sm animate-slide-up"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-bold">👤 ملفك الشخصي</h2>
                            <button
                                onClick={() => setShowSettings(false)}
                                className="w-8 h-8 rounded-full bg-muted flex items-center justify-center"
                            >
                                ✕
                            </button>
                        </div>

                        {/* Avatar */}
                        <div className="mb-4">
                            <label className="block text-sm font-bold mb-2">الصورة الرمزية</label>
                            <div className="flex flex-wrap gap-2">
                                {avatarOptions.map(avatar => (
                                    <button
                                        key={avatar}
                                        onClick={() => setUserAvatar(avatar)}
                                        className={`w-12 h-12 rounded-xl text-2xl flex items-center justify-center transition-all ${userAvatar === avatar
                                                ? 'bg-primary/20 border-2 border-primary'
                                                : 'bg-muted'
                                            }`}
                                    >
                                        {avatar}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Name */}
                        <div className="mb-4">
                            <label className="block text-sm font-bold mb-2">الاسم</label>
                            <input
                                type="text"
                                value={userName}
                                onChange={(e) => setUserName(e.target.value)}
                                placeholder="اسمك..."
                                className="game-input"
                                maxLength={20}
                            />
                        </div>

                        <button
                            onClick={saveUserSettings}
                            disabled={!userName.trim()}
                            className="btn-primary w-full py-3"
                        >
                            💾 حفظ
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CommunityPage;
