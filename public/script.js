async function loadBlogs() {
  const res = await fetch("/api/blogs");
  const data = await res.json();
  const container = document.getElementById("blogs");

  if (!data.data || data.data.length === 0) {
    container.innerHTML = "<p>No blogs yet. Create one ✨</p>";
    return;
  }

  container.innerHTML = data.data
    .map(
      (blog) => `
    <div class="blog">
      <h3>${blog.title}</h3>
      <p>${blog.body}</p>
      <small>
        By ${blog.author || "Anonymous"} • 
        ${new Date(blog.createdAt).toLocaleString()}
      </small>

      <div class="blog-actions">
        <button class="edit" onclick="editBlog('${blog._id}')">Edit</button>
        <button class="delete" onclick="deleteBlog('${blog._id}')">Delete</button>
      </div>
    </div>
  `,
    )
    .join("");
}

async function createBlog() {
  const title = document.getElementById("title").value.trim();
  const body = document.getElementById("body").value.trim();
  const author = document.getElementById("author").value.trim();

  if (!title || !body) {
    alert("Title and content are required");
    return;
  }

  await fetch("/api/blogs", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, body, author }),
  });

  document.getElementById("title").value = "";
  document.getElementById("body").value = "";
  document.getElementById("author").value = "";

  loadBlogs();
}

async function editBlog(id) {
  const title = prompt("New title:");
  const body = prompt("New content:");

  if (!title || !body) return;

  await fetch(`/api/blogs/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, body }),
  });

  loadBlogs();
}

async function deleteBlog(id) {
  if (!confirm("Delete this blog?")) return;

  await fetch(`/api/blogs/${id}`, { method: "DELETE" });
  loadBlogs();
}

window.onload = loadBlogs;
