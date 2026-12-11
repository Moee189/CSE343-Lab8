// Slides 8, 18, 19: three ways to read a file in Node.
const fs = require("fs");                 // callback + sync versions
const fsp = require("fs/promises");       // promise version (for async/await)

// 1) SYNCHRONOUS — blocks the whole program until the disk read finishes
console.log("[sync] 1. Starting to read file...");
const data = fs.readFileSync("example.txt", "utf8");
console.log("[sync] 2. File contents:", data.trim());
console.log("[sync] 3. Done!");

// 2) CALLBACK — Node hands the read to libuv and keeps going.
//    The arrow function runs LATER, when the event loop gets the result.
console.log("[callback] 1. Starting to read file...");
fs.readFile("example.txt", "utf8", (err, data) => {
  if (err) return console.log("Error:", err);
  console.log("[callback] 2. File contents:", data.trim());
});
console.log("[callback] 3. Done!");   // prints BEFORE step 2!

// 3) ASYNC/AWAIT — same non-blocking behavior, but reads top-to-bottom
async function run() {
  try {
    const data = await fsp.readFile("example.txt", "utf8");
    console.log("[async] File contents:", data.trim());
  } catch (err) {
    console.log("Error:", err);
  }
}
run();
