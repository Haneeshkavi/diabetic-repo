const express = require('express');
const authenticateToken = require('../middleware/auth');
const { getPosts, createPost, answerPost, voteAnswer, votePost, deletePost } = require('../controllers/communityController');

const router = express.Router();

router.get('/posts', authenticateToken, getPosts);
router.post('/posts', authenticateToken, createPost);
router.post('/posts/:postId/answers', authenticateToken, answerPost);
router.post('/posts/:postId/vote', authenticateToken, votePost);
router.post('/answers/:answerId/vote', authenticateToken, voteAnswer);
router.delete('/posts/:postId', authenticateToken, deletePost);

module.exports = router;
