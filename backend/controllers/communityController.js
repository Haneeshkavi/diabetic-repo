const prisma = require('../utils/prisma');

async function getPosts(req, res) {
  try {
    const { cursor } = req.query; // React query parameter
    const limit = 10; // Load 10 posts at a time for smooth endless scrolling

    const queryOptions = {
      take: limit + 1, // Fetch one extra to determine if there is a next page cursor
      include: {
        user: { include: { profile: true } },
        votes: true,
        answers: {
          include: { 
            user: { include: { profile: true } }, 
            votes: true 
          }
        }
      },
      orderBy: { created_at: 'desc' },
    };

    if (cursor) {
      queryOptions.cursor = { id: cursor };
      queryOptions.skip = 1; // Skip the actual cursor row itself (already fetched previously)
    }

    const posts = await prisma.communityPosts.findMany(queryOptions);
    
    let nextCursor = null;
    if (posts.length > limit) {
      const nextItem = posts.pop(); // Remove the +1 item from the payload response
      nextCursor = nextItem.id;
    }
    
    // Calculate score for each post and answer
    const formattedPosts = posts.map(post => {
      const postScore = (post.votes || []).reduce((acc, vote) => acc + vote.value, 0);

      const answers = post.answers.map(ans => {
        const score = ans.votes.reduce((acc, vote) => acc + vote.value, 0);
        return { ...ans, score };
      }).sort((a, b) => b.score - a.score); // Sort answers by upvotes
      
      return { ...post, score: postScore, answers };
    });

    res.json({ posts: formattedPosts, nextCursor });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error fetching posts' });
  }
}

async function createPost(req, res) {
  try {
    const { title, content } = req.body;
    const post = await prisma.communityPosts.create({
      data: {
        title,
        content,
        user_id: req.user.userId
      }
    });
    res.json(post);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create post' });
  }
}

async function answerPost(req, res) {
  try {
    const { postId } = req.params;
    const { content } = req.body;

    const answer = await prisma.answers.create({
      data: {
        content,
        post_id: postId,
        user_id: req.user.userId
      }
    });

    res.json(answer);
  } catch (err) {
    res.status(500).json({ error: 'Failed to answer' });
  }
}

async function voteAnswer(req, res) {
  try {
    const { answerId } = req.params;
    const { value } = req.body; // 1, -1, or 0

    if (![0, 1, -1].includes(value)) return res.status(400).json({ error: 'Invalid vote value' });

    if (value === 0) {
      await prisma.votes.delete({
        where: {
          answer_id_user_id: { answer_id: answerId, user_id: req.user.userId }
        }
      });
      return res.json({ message: 'Vote removed' });
    }

    const vote = await prisma.votes.upsert({
      where: {
        answer_id_user_id: { answer_id: answerId, user_id: req.user.userId }
      },
      update: { value },
      create: { answer_id: answerId, user_id: req.user.userId, value }
    });

    res.json(vote);
  } catch (err) {
    res.status(500).json({ error: 'Failed to vote' });
  }
}

async function votePost(req, res) {
  try {
    const { postId } = req.params;
    const { value } = req.body; // 1, -1, or 0

    if (![0, 1, -1].includes(value)) return res.status(400).json({ error: 'Invalid vote value' });

    if (value === 0) {
      await prisma.postVotes.delete({
        where: {
          post_id_user_id: { post_id: postId, user_id: req.user.userId }
        }
      });
      return res.json({ message: 'Vote removed' });
    }

    const vote = await prisma.postVotes.upsert({
      where: {
        post_id_user_id: { post_id: postId, user_id: req.user.userId }
      },
      update: { value },
      create: { post_id: postId, user_id: req.user.userId, value }
    });

    res.json(vote);
  } catch (err) {
    res.status(500).json({ error: 'Failed to vote on post' });
  }
}

async function deletePost(req, res) {
  try {
    const { postId } = req.params;
    const post = await prisma.communityPosts.findUnique({ where: { id: postId } });
    if (!post) return res.status(404).json({ error: 'Post not found' });
    if (post.user_id !== req.user.userId) return res.status(403).json({ error: 'Unauthorized' });

    await prisma.communityPosts.delete({ where: { id: postId } });
    res.json({ message: 'Post deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete post' });
  }
}

module.exports = { getPosts, createPost, answerPost, voteAnswer, votePost, deletePost };
