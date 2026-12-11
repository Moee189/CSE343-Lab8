# Mini-Twitter REST API: Documentation

CSE343 Web Development, Lab 8. Built with Node.js + Express.

| | |
|---|---|
| **Base URL** | `http://localhost:3000` |
| **Format** | JSON in, JSON out (send `Content-Type: application/json` on POST/PUT) |
| **Storage** | In-memory JavaScript arrays. All data is lost when the server restarts |
| **Auth** | None |

## Data models

### Post
| Field | Type | Notes |
|---|---|---|
| `id` | number | Set by the server, starts at 1 |
| `title` | string | Required when creating |
| `content` | string | Required when creating |

### Comment
| Field | Type | Notes |
|---|---|---|
| `id` | number | Set by the server, starts at 1 |
| `postId` | number | The post this comment belongs to |
| `content` | string | Required |

### Error
Every error response has this shape:
```json
{ "error": "Post not found" }
```

## Endpoints summary

| Method | Path | Description | Success |
|---|---|---|---|
| GET | `/posts` | List all posts | 200 |
| GET | `/posts/:id` | Get one post | 200 |
| POST | `/posts` | Create a post | 201 |
| PUT | `/posts/:id` | Update a post | 200 |
| DELETE | `/posts/:id` | Delete a post and its comments | 204 |
| GET | `/posts/:id/comments` | List a post's comments | 200 |
| POST | `/posts/:id/comments` | Add a comment to a post | 201 |

---

## Posts

### GET /posts
Returns every post (an empty array if there are none).

**Response `200 OK`**
```json
[
  { "id": 1, "title": "Hello", "content": "My first post" },
  { "id": 2, "title": "Second", "content": "Another post" }
]
```

### GET /posts/:id
Returns one post.

| Path param | Type | Description |
|---|---|---|
| `id` | number | The post's id |

**Response `200 OK`**
```json
{ "id": 1, "title": "Hello", "content": "My first post" }
```
**Errors:** `404` `{"error":"Post not found"}`

### POST /posts
Creates a post.

**Request body**
```json
{ "title": "Hello", "content": "My first post" }
```
**Response `201 Created`**: the new post, including its id
```json
{ "id": 1, "title": "Hello", "content": "My first post" }
```
**Errors:** `400` `{"error":"title and content are required"}`

### PUT /posts/:id
Updates a post. Send `title`, `content` or both. A field you leave out keeps its old value.

**Request body**
```json
{ "title": "Hello (edited)" }
```
**Response `200 OK`**: the updated post
```json
{ "id": 1, "title": "Hello (edited)", "content": "My first post" }
```
**Errors:** `404` `{"error":"Post not found"}` · `400` `{"error":"send title and/or content"}`

### DELETE /posts/:id
Deletes a post **and all of its comments**.

**Response `204 No Content`**: empty body.
**Errors:** `404` `{"error":"Post not found"}`

---

## Comments

### GET /posts/:id/comments
Returns all comments on a post.

**Response `200 OK`**
```json
[ { "id": 1, "postId": 1, "content": "Nice post!" } ]
```
**Errors:** `404` `{"error":"Post not found"}`

### POST /posts/:id/comments
Adds a comment to a post.

**Request body**
```json
{ "content": "Nice post!" }
```
**Response `201 Created`**
```json
{ "id": 1, "postId": 1, "content": "Nice post!" }
```
**Errors:** `404` `{"error":"Post not found"}` · `400` `{"error":"content is required"}`

---

## Status codes used
| Code | Meaning |
|---|---|
| 200 OK | Request succeeded, data returned |
| 201 Created | New post/comment created, returned in the body |
| 204 No Content | Delete succeeded, nothing to return |
| 400 Bad Request | A required field is missing from the body |
| 404 Not Found | No post with that id |

## Try it with curl
```bash
curl -X POST http://localhost:3000/posts -H "Content-Type: application/json" -d '{"title":"Hello","content":"My first post"}'
curl http://localhost:3000/posts
curl -X PUT http://localhost:3000/posts/1 -H "Content-Type: application/json" -d '{"title":"Hello (edited)"}'
curl -X POST http://localhost:3000/posts/1/comments -H "Content-Type: application/json" -d '{"content":"Nice post!"}'
curl http://localhost:3000/posts/1/comments
curl -X DELETE http://localhost:3000/posts/1
```
Or run `./test.sh`, which calls every endpoint once.
