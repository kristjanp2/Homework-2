
const REMOTE_ENDPOINT = "https://gist.githubusercontent.com/kristjanp2/f8c0a18aca197ffe0499d7391a4164c8/raw/fde7d1d7952efd77e14ec9e8c364a4a02ee114b8/gistfile1.txt"; 

document.addEventListener("DOMContentLoaded", () => {
  initDropdown();
  loadAndRenderPosts();
});

async function loadAndRenderPosts() {
  const container = document.querySelector(".posts");
  if (!container) return;
  try {
    let posts = [];
    if (REMOTE_ENDPOINT) {
      const res = await fetch(REMOTE_ENDPOINT, { cache: "no-store" });
      if (!res.ok) throw new Error(`Remote fetch failed: ${res.status}`);
      posts = await res.json();
    } else {
      const res = await fetch("posts.json", { cache: "no-store" });
      if (!res.ok) throw new Error(`Local fetch failed: ${res.status}`);
      posts = await res.json();
    }
    renderPosts(container, posts);
  } catch (err) {
    container.innerHTML = `<div class="error">Failed to load posts. ${String(err)}</div>`;
    console.error(err);
  }
}

function renderPosts(container, posts) {
  container.innerHTML = "";
  const sorted = [...posts].sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
  for (const post of sorted) {
    const el = document.createElement("div"); el.className = "post";

    const header = document.createElement("div"); header.className = "post-header";

    const authorWrap = document.createElement("div"); authorWrap.className = "author";
    const avatar = document.createElement("img"); avatar.className = "avatar";
    avatar.alt = post?.author?.name || "User";
    avatar.src = post?.author?.avatar || "kasutaja.png";
    const authorName = document.createElement("span"); authorName.className = "author-name";
    authorName.textContent = post?.author?.name || "User";
    authorWrap.appendChild(avatar); authorWrap.appendChild(authorName);

    const date = document.createElement("span"); date.className = "date";
    date.textContent = formatDate(post.createdAt);

    header.appendChild(authorWrap); header.appendChild(date);
    el.appendChild(header);

    const text = document.createElement("p"); text.className = "post-text";
    text.textContent = post.text || "";
    el.appendChild(text);

    if (post.image) {
      const img = document.createElement("img"); img.className = "post-image";
      img.alt = "Post image"; img.src = post.image; el.appendChild(img);
    }

    const like = document.createElement("button"); like.className = "like-btn";
    like.textContent = `${post.likes ?? 0} 👍`;
    like.addEventListener("click", () => {
      const n = parseInt(like.textContent, 10) || 0;
      like.textContent = `${n + 1} 👍`;
    });
    el.appendChild(like);

    container.appendChild(el);
  }
}

function formatDate(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleString(undefined, { year:"numeric", month:"short", day:"2-digit", hour:"2-digit", minute:"2-digit" });
  } catch { return iso; }
}


function initDropdown() {
  const btn = document.querySelector(".profile-icon");
  const menu = document.querySelector(".profile-menu");
  if (!btn || !menu) return;
  btn.addEventListener("click", (e) => { e.stopPropagation(); menu.classList.toggle("open"); });
  document.addEventListener("click", () => { menu.classList.remove("open"); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") menu.classList.remove("open"); });
}