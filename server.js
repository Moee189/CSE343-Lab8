// CSE343 Lab 8 — mini-twitter REST API with Express.
// Storage is plain JavaScript arrays (data is lost when the server restarts).
const express = require("express");
const app = express();
app.use(express.json()); // middleware: parses JSON request bodies into req.body

// ---------- "Database" ----------
const posts = [];     // each post:    { id, title, content }
const comments = [];  // each comment: { id, postId, content }
let nextPostId = 1;
let nextCommentId = 1;

// Helper: find a post by the :id in the URL. req.params values are STRINGS,
// so we convert with Number() before comparing to our numeric ids.
function findPost(id) {
  return posts.find((p) => p.id === Number(id));
}

// ---------- POSTS ----------

// GET /posts -> list every post
app.get("/posts", (req, res) => {
  res.json(posts);
});

// GET /posts/:id -> one post, or 404 if it doesn't exist
app.get("/posts/:id", (req, res) => {
  const post = findPost(req.params.id);
  if (!post) return res.status(404).json({ error: "Post not found" });
  res.json(post);
});

// POST /posts -> create a post from {"title": "...", "content": "..."}
app.post("/posts", (req, res) => {
  const { title, content } = req.body;
  if (!title || !content) {
    return res.status(400).json({ error: "title and content are required" });
  }
  const post = { id: nextPostId++, title, content };
  console.log(`Adding this new post ${JSON.stringify(post)}`);
  posts.push(post);
  res.status(201).json(post); // 201 Created + return the new post (with its id)
});

// PUT /posts/:id -> update an existing post
app.put("/posts/:id", (req, res) => {
  const post = findPost(req.params.id);
  if (!post) return res.status(404).json({ error: "Post not found" });

  // Only overwrite the fields the client actually sent
  const { title, content } = req.body;
  if (title === undefined && content === undefined) {
    return res.status(400).json({ error: "send title and/or content" });
  }
  if (title !== undefined) post.title = title;
  if (content !== undefined) post.content = content;
  res.json(post); // 200 OK + the updated post
});

// DELETE /posts/:id -> remove the post AND its comments
app.delete("/posts/:id", (req, res) => {
  const index = posts.findIndex((p) => p.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ error: "Post not found" });

  posts.splice(index, 1); // remove 1 element at that position
  // Remove this post's comments too (loop backwards so splice doesn't skip items)
  for (let i = comments.length - 1; i >= 0; i--) {
    if (comments[i].postId === Number(req.params.id)) comments.splice(i, 1);
  }
  res.status(204).end(); // 204 No Content: success, nothing to send back
});

// ---------- COMMENTS ----------

// GET /posts/:id/comments -> all comments belonging to that post
app.get("/posts/:id/comments", (req, res) => {
  const post = findPost(req.params.id);
  if (!post) return res.status(404).json({ error: "Post not found" });
  res.json(comments.filter((c) => c.postId === post.id));
});

// POST /posts/:id/comments -> add a comment {"content": "..."} to that post
app.post("/posts/:id/comments", (req, res) => {
  const post = findPost(req.params.id);
  if (!post) return res.status(404).json({ error: "Post not found" });
  if (!req.body.content) {
    return res.status(400).json({ error: "content is required" });
  }
  const comment = { id: nextCommentId++, postId: post.id, content: req.body.content };
  comments.push(comment);
  res.status(201).json(comment);
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
