#!/bin/bash
# Calls every endpoint once. Start the server first:  node server.js
URL=http://localhost:3000
H="Content-Type: application/json"

echo "== POST /posts";            curl -s -X POST $URL/posts -H "$H" -d '{"title":"Hello","content":"My first post"}'; echo
echo "== POST /posts";            curl -s -X POST $URL/posts -H "$H" -d '{"title":"Second","content":"Another post"}'; echo
echo "== GET /posts";             curl -s $URL/posts; echo
echo "== GET /posts/1";           curl -s $URL/posts/1; echo
echo "== PUT /posts/1";           curl -s -X PUT $URL/posts/1 -H "$H" -d '{"title":"Hello (edited)"}'; echo
echo "== POST /posts/1/comments"; curl -s -X POST $URL/posts/1/comments -H "$H" -d '{"content":"Nice post!"}'; echo
echo "== GET /posts/1/comments";  curl -s $URL/posts/1/comments; echo
echo "== DELETE /posts/2";        curl -s -o /dev/null -w "status %{http_code}" -X DELETE $URL/posts/2; echo
echo "== GET /posts/2 (404)";     curl -s $URL/posts/2; echo
