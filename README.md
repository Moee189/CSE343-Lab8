# CSE343 Lab 8: Node.js + Express mini-twitter API

📄 **API Documentation: [API.md](API.md)** lists every endpoint with its request body, responses and status codes.

## Files
| File | What it is |
|---|---|
| `fs_examples.js` | Slides 8, 18 and 19: reading a file with **sync**, **callback** and **async/await** |
| `example.txt` | The file those examples read |
| `API.md` | **API documentation** for all 7 endpoints |
| `server.js` | **The lab task**: all 7 mini-twitter endpoints in Express |
| `test.sh` | Calls every endpoint with `curl` so you can check it works |
| `package.json` | Project info and dependencies (made by `npm init -y`) |
| `node_modules/` | Express itself (made by `npm install express`) |

## How to run (VS Code terminal: Ctrl+`)
```bash
npm install          # only if node_modules is missing
node fs_examples.js  # part 1: sync vs async
node server.js       # part 2: the server (leave this running)
```
Then open a **second** terminal and run:
```bash
./test.sh
```
Press `Ctrl+C` in the first terminal to stop the server.

---

## Part 1: `fs_examples.js` output, explained
```
[sync] 1 → 2 → 3            readFileSync blocks, so everything prints in order
[callback] 1. Starting...
[callback] 3. Done!         ← printed BEFORE 2!
[callback] 2. File contents
```
**Why is 3 before 2?** `fs.readFile` gives the disk read to **libuv** (Node's
background I/O threads) and returns at once. The main thread carries on and prints
"3. Done!". When the read finishes, the **event loop** runs your callback, which prints "2".
That is how Node handles many things at once with one JavaScript thread.

`async/await` behaves the same way (it does not block), but it reads like normal
top-to-bottom code and avoids "callback hell".

---

## Part 2: `server.js` line by line

### Setup
```js
const express = require("express");  // load the Express library
const app = express();               // create the server object
app.use(express.json());             // MIDDLEWARE: runs before every route and
                                     // turns the JSON body text into req.body
```

### Storage (plain arrays, as the lab asks)
```js
const posts = [];      // { id, title, content }
const comments = [];   // { id, postId, content }  ← postId links a comment to its post
let nextPostId = 1;    // counters so every new item gets a unique id
```
The data is lost when the server restarts. A real database fixes that later.

### `findPost(id)` helper
```js
return posts.find((p) => p.id === Number(id));
```
- `req.params.id` is always a **string** (`"1"`), while our ids are numbers (`1`).
  `===` would say `"1" !== 1`, so we convert with `Number()`.
- `.find()` returns the first match, or `undefined` if there is none.

### The 7 endpoints
| Route | What it does | Key lines |
|---|---|---|
| `GET /posts` | List all posts | `res.json(posts)` turns the array into JSON |
| `GET /posts/:id` | One post | `:id` → `req.params.id`; returns **404** if not found |
| `POST /posts` | Create | Reads `req.body`, gives it an id, `push`es it, returns **201 Created** |
| `PUT /posts/:id` | Update | Changes only the fields that were sent (`title` and/or `content`) |
| `DELETE /posts/:id` | Delete | `findIndex` + `splice(index, 1)`, also deletes that post's comments, returns **204** |
| `GET /posts/:id/comments` | List comments | `comments.filter(c => c.postId === post.id)` |
| `POST /posts/:id/comments` | Add comment | New comment with `postId: post.id`, returns **201** |

### Patterns used in every handler
- `(req, res) => {...}`: **req** is the incoming request (params, body); **res** is how you reply.
- `return res.status(404).json(...)`: the `return` **stops** the function so we
  don't try to send a second response (Express would throw
  *"Cannot set headers after they are sent"*).
- **Status codes:** 200 OK · 201 Created · 204 No Content · 400 Bad Request (missing fields) · 404 Not Found.

### Why does DELETE loop backwards?
```js
for (let i = comments.length - 1; i >= 0; i--) { ... splice(i, 1) }
```
`splice` shifts the later items left. If you go forwards, you skip the item that
slides into the spot you just removed. Going backwards avoids that.

### Start listening
```js
app.listen(3000, () => console.log("Server running on http://localhost:3000"));
```
Tells Node to wait for HTTP requests on port 3000. The callback runs once the server is ready.

---

## Testing with Postman instead of curl
- `GET http://localhost:3000/posts`
- `POST http://localhost:3000/posts` → Body → raw → JSON: `{"title":"Hi","content":"Hello"}`
- `PUT http://localhost:3000/posts/1` → `{"title":"Edited"}`
- `DELETE http://localhost:3000/posts/1`
- `POST http://localhost:3000/posts/1/comments` → `{"content":"Nice!"}`
- `GET http://localhost:3000/posts/1/comments`
