let editingBlogId = null;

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

  if (editingBlogId) {
    await fetch(`/api/blogs/${editingBlogId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, body, author }),
    });
    cancelEdit();
  } else {
    await fetch("/api/blogs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, body, author }),
    });
    clearForm();
  }

  loadBlogs();
}

function clearForm() {
  document.getElementById("title").value = "";
  document.getElementById("body").value = "";
  document.getElementById("author").value = "";
}

function cancelEdit() {
  editingBlogId = null;
  clearForm();
  document.getElementById("form-title").textContent = "Create New Blog";
  document.getElementById("submit-btn").textContent = "Publish";
  document.getElementById("cancel-btn").style.display = "none";
}

async function editBlog(id) {
  const res = await fetch(`/api/blogs/${id}`);
  const data = await res.json();

  if (!data.success) {
    alert("Failed to load blog");
    return;
  }

  const blog = data.data;
  editingBlogId = id;

  document.getElementById("title").value = blog.title;
  document.getElementById("body").value = blog.body;
  document.getElementById("author").value = blog.author || "";

  document.getElementById("form-title").textContent = "Edit Blog";
  document.getElementById("submit-btn").textContent = "Update";
  document.getElementById("cancel-btn").style.display = "inline-block";

  window.scrollTo({ top: 0, behavior: "smooth" });
}

async function deleteBlog(id) {
  if (!confirm("Delete this blog?")) return;

  await fetch(`/api/blogs/${id}`, { method: "DELETE" });
  loadBlogs();
}

window.onload = loadBlogs;
