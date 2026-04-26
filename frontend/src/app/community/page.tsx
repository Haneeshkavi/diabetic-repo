"use client";
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import apiClient from '@/services/apiClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MessageSquare, ArrowLeft, ArrowBigUp, ArrowBigDown, Trash2, Send } from 'lucide-react';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';

export default function Community() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [newPost, setNewPost] = useState('');
  const [expandedPostIds, setExpandedPostIds] = useState<string[]>([]);
  const [newAnswers, setNewAnswers] = useState<Record<string, string>>({});

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ['posts'],
    queryFn: async () => {
      const res = await apiClient.get('/community/posts');
      return res.data?.posts || [];
    },
  });

  const createPostMutation = useMutation({
    mutationFn: (content: string) => apiClient.post('/community/posts', { title: 'Q', content }),
    onSuccess: () => {
      setNewPost('');
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    }
  });

  const voteMutation = useMutation({
    mutationFn: ({ postId, value }: { postId: string, value: number }) => apiClient.post(`/community/posts/${postId}/vote`, { value }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['posts'] })
  });

  const deletePostMutation = useMutation({
    mutationFn: (postId: string) => apiClient.delete(`/community/posts/${postId}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['posts'] })
  });

  const answerMutation = useMutation({
    mutationFn: ({ postId, content }: { postId: string, content: string }) => apiClient.post(`/community/posts/${postId}/answers`, { content }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['posts'] })
  });

  const answerVoteMutation = useMutation({
    mutationFn: ({ answerId, value }: { answerId: string, value: number }) => apiClient.post(`/community/answers/${answerId}/vote`, { value }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['posts'] })
  });

  const toggleComments = (postId: string) => {
    setExpandedPostIds(prev => prev.includes(postId) ? prev.filter(id => id !== postId) : [...prev, postId]);
  };

  return (
    <div className="min-h-screen bg-[#000000] text-white flex flex-col font-sans">
      {/* Top Navigation */}
      <header className="flex items-center px-6 py-4 border-b border-white/5 bg-black/50 backdrop-blur-md sticky top-0 z-40">
        <Link href="/dashboard" className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors">
          <ArrowLeft size={20} />
          <span className="font-medium text-sm">Back</span>
        </Link>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto p-4 md:py-10">
        <div className="bg-[#0a0a0a] border border-white/5 rounded-xl overflow-hidden shadow-2xl">
          <div className="p-6 pb-4 border-b border-white/5">
            <h1 className="text-xl font-bold mb-1 text-white">Community Q&A</h1>
            <p className="text-zinc-400 text-sm mb-6">Ask questions, share advice, and upvote the best responses.</p>
            
            <form onSubmit={e => { e.preventDefault(); if (newPost.trim()) createPostMutation.mutate(newPost); }} className="flex gap-3">
               <input 
                 value={newPost}
                 onChange={e => setNewPost(e.target.value)}
                 placeholder="Ask the community a question..."
                 className="flex-1 bg-zinc-900 border border-white/10 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-blue-500 transition-colors"
               />
               <button 
                 type="submit" 
                 disabled={createPostMutation.isPending || !newPost.trim()}
                 className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-lg font-medium text-sm transition-colors disabled:opacity-50"
               >
                 Post
               </button>
            </form>
          </div>

          <div className="flex flex-col">
            {isLoading ? (
               <div className="p-8 text-center text-zinc-500 text-sm">Loading feed...</div>
            ) : posts.length === 0 ? (
               <div className="p-12 text-center text-zinc-500 text-sm">Be the first to ask a question!</div>
            ) : (
              posts.map((post: any, index: number) => {
                const userVote = post.votes?.find((v:any) => v.user_id === user?.id)?.value || 0;
                
                return (
                  <div key={post.id} className={`p-6 ${index !== posts.length - 1 ? 'border-b border-white/5' : ''}`}>
                    <div className="flex gap-4">
                      {/* Voting Column */}
                      <div className="flex flex-col items-center gap-1">
                         <button onClick={() => voteMutation.mutate({ postId: post.id, value: userVote === 1 ? 0 : 1 })} className={`${userVote === 1 ? 'text-blue-500' : 'text-zinc-500 hover:text-zinc-300'} transition-colors`}>
                           <ArrowBigUp size={24} fill={userVote === 1 ? 'currentColor' : 'none'} />
                         </button>
                         <span className="font-bold text-sm">{post.score || 0}</span>
                         <button onClick={() => voteMutation.mutate({ postId: post.id, value: userVote === -1 ? 0 : -1 })} className={`${userVote === -1 ? 'text-red-500' : 'text-zinc-500 hover:text-zinc-300'} transition-colors`}>
                           <ArrowBigDown size={24} fill={userVote === -1 ? 'currentColor' : 'none'} />
                         </button>
                      </div>

                      {/* Content Column */}
                      <div className="flex-1 mt-1">
                        <div className="text-[13px] text-zinc-500 mb-2 font-medium flex justify-between items-center">
                          <span>Posted by <span className="text-zinc-300">{post.user?.profile?.name || post.user?.email?.split('@')[0] || 'Unknown'}</span> • {formatDistanceToNow(new Date(post.created_at))} ago</span>
                          {post.user_id === user?.id && (
                            <button onClick={() => deletePostMutation.mutate(post.id)} className="text-zinc-500 hover:text-red-400 transition-colors p-1" title="Delete post">
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                        <h2 className="text-[15px] font-medium leading-relaxed mb-4 text-zinc-100">
                          {post.content}
                        </h2>
                        
                        <div className="flex items-center gap-6 text-[13px] text-zinc-400 font-medium">
                          <button onClick={() => toggleComments(post.id)} className={`flex items-center gap-1.5 transition-colors px-3 py-1.5 rounded-lg ${expandedPostIds.includes(post.id) ? 'bg-white/10 text-white' : 'bg-white/5 hover:text-white'}`}>
                            <MessageSquare size={16} />
                            <span>{post.answers?.length || 0} Comments</span>
                          </button>
                        </div>

                        {/* Comments Section */}
                        {expandedPostIds.includes(post.id) && (
                          <div className="mt-4 pl-4 border-l-2 border-white/10 flex flex-col gap-4">
                            {post.answers?.map((ans: any) => {
                              const ansVote = ans.votes?.find((v:any) => v.user_id === user?.id)?.value || 0;
                              return (
                                <div key={ans.id} className="flex gap-3">
                                  <div className="flex flex-col items-center gap-1 pt-1">
                                    <button onClick={() => answerVoteMutation.mutate({ answerId: ans.id, value: ansVote === 1 ? 0 : 1 })} className={`${ansVote === 1 ? 'text-blue-500' : 'text-zinc-500 hover:text-zinc-300'} transition-colors`}>
                                      <ArrowBigUp size={16} fill={ansVote === 1 ? 'currentColor' : 'none'} />
                                    </button>
                                    <span className="font-bold text-xs">{ans.score || 0}</span>
                                    <button onClick={() => answerVoteMutation.mutate({ answerId: ans.id, value: ansVote === -1 ? 0 : -1 })} className={`${ansVote === -1 ? 'text-red-500' : 'text-zinc-500 hover:text-zinc-300'} transition-colors`}>
                                      <ArrowBigDown size={16} fill={ansVote === -1 ? 'currentColor' : 'none'} />
                                    </button>
                                  </div>
                                  <div className="flex-1 bg-zinc-900/50 p-3 rounded-lg border border-white/5">
                                    <div className="text-[12px] text-zinc-500 mb-1 font-medium">
                                      <span className="text-zinc-300">{ans.user?.email?.split('@')[0] || 'Unknown'}</span> • {formatDistanceToNow(new Date(ans.created_at))} ago
                                    </div>
                                    <div className="text-[14px] text-zinc-200">
                                      {ans.content}
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                            
                            {/* Add Comment Input */}
                            <form onSubmit={e => {
                              e.preventDefault();
                              const content = newAnswers[post.id];
                              if (content?.trim()) {
                                answerMutation.mutate({ postId: post.id, content });
                                setNewAnswers(prev => ({ ...prev, [post.id]: '' }));
                              }
                            }} className="flex gap-2 mt-2">
                              <input 
                                value={newAnswers[post.id] || ''}
                                onChange={e => setNewAnswers(prev => ({ ...prev, [post.id]: e.target.value }))}
                                placeholder="Write a comment..."
                                className="flex-1 bg-zinc-900 border border-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500 transition-colors"
                              />
                              <button 
                                type="submit"
                                disabled={answerMutation.isPending || !newAnswers[post.id]?.trim()}
                                className="bg-white/10 hover:bg-white/20 text-white p-2 rounded-lg transition-colors disabled:opacity-50"
                              >
                                <Send size={18} />
                              </button>
                            </form>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
