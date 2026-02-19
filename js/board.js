const logoutBtn = document.getElementById("logoutBtn");
const role = localStorage.getItem("role");

if (logoutBtn) {
  if (role) logoutBtn.style.display = "block";
  logoutBtn.onclick = () => {
    localStorage.removeItem("role");
    location.href = "index.html";
  };
}

document.addEventListener("DOMContentLoaded", () => {
  const postForm = document.getElementById("postForm");
  const postsContainer = document.getElementById("postsContainer");
  const sortOrderSelect = document.getElementById("sortOrder");
  const searchInput = document.getElementById("searchInput");
  const noResultsDiv = document.getElementById("noResultsMessage");

  if (role !== "admin" && postForm) postForm.style.display = "none";

  let posts = JSON.parse(localStorage.getItem("posts") || "[]");

  function saveAndRender() {
    localStorage.setItem("posts", JSON.stringify(posts));
    renderPosts();
  }

  function renderPosts() {
    postsContainer.innerHTML = "";
    const query = searchInput.value.trim().toLowerCase();

    let filteredPosts = [...posts];
    if (query) {
      filteredPosts = filteredPosts.filter(post =>
        post.title.toLowerCase().includes(query) ||
        post.content.toLowerCase().includes(query) ||
        (post.tags && post.tags.some(t => t.toLowerCase().includes(query)))
      );
    }

    noResultsDiv.style.display = filteredPosts.length === 0 ? "block" : "none";

    const sortedPosts = filteredPosts.sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return sortOrderSelect.value === "new"
        ? new Date(b.date) - new Date(a.date)
        : new Date(a.date) - new Date(b.date);
    });

    sortedPosts.forEach((post, index) => {
      const card = document.createElement("div");
      card.className = "post-card";

      const titleEl = document.createElement("h3");
      titleEl.textContent = post.title;
      titleEl.style.cursor = "pointer";
      titleEl.onclick = () => location.href = `post.html?id=${post.id}`;
      card.appendChild(titleEl);

      const contentEl = document.createElement("p");
      contentEl.className = "post-preview";
      const maxLength = 120;
      if (post.content.length > maxLength) {
        contentEl.textContent = post.content.slice(0, maxLength) + "... ";
        const moreLink = document.createElement("a");
        moreLink.textContent = "더보기";
        moreLink.href = `post.html?id=${post.id}`;
        contentEl.appendChild(moreLink);
      } else {
        contentEl.textContent = post.content;
      }
      card.appendChild(contentEl);

      const dateEl = document.createElement("span");
      dateEl.className = "post-date";
      dateEl.textContent = new Date(post.date).toLocaleString();
      card.appendChild(dateEl);

      if (post.image) {
        const imgEl = document.createElement("img");
        imgEl.src = post.image;
        imgEl.style.cursor = "pointer";
        imgEl.onclick = () => location.href = `post.html?id=${post.id}`;
        card.appendChild(imgEl);
      }

      if (role === "admin") {
        const adminBar = document.createElement("div");
        adminBar.className = "admin-bar";

        const pinBtn = document.createElement("button");
        pinBtn.textContent = post.pinned ? "📌 고정해제" : "📌 고정";
        pinBtn.onclick = () => {
          post.pinned = !post.pinned;
          saveAndRender();
        };

        const editBtn = document.createElement("button");
        editBtn.textContent = "✏ 수정";
        editBtn.onclick = () => openEditModal(index);

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "🗑 삭제";
        deleteBtn.onclick = () => deletePost(index);

        adminBar.appendChild(pinBtn);
        adminBar.appendChild(editBtn);
        adminBar.appendChild(deleteBtn);

        card.appendChild(adminBar);
      }

      if (post.tags && post.tags.length > 0) {
        const tagContainer = document.createElement("div");
        tagContainer.className = "tag-container";

        post.tags.forEach(tag => {
          const tagEl = document.createElement("span");
          tagEl.className = "tag";
          tagEl.textContent = tag;
          tagEl.style.cursor = "pointer";
          tagEl.onclick = () => {
            searchInput.value = tag;
            renderPosts();
          };
          tagContainer.appendChild(tagEl);
        });

        card.appendChild(tagContainer);
      }

      if (!post.comments) post.comments = [];
      const commentBox = document.createElement("div");
      commentBox.className = "comment-box";

      const nameInput = document.createElement("input");
      nameInput.placeholder = "이름";
      const textInput = document.createElement("input");
      textInput.placeholder = "댓글을 입력하세요";
      const addBtn = document.createElement("button");
      addBtn.textContent = "등록";

      addBtn.onclick = () => {
        if (!nameInput.value || !textInput.value) return;
        post.comments.push({
          name: nameInput.value,
          text: textInput.value,
          date: new Date()
        });
        saveAndRender();
      };

      commentBox.appendChild(nameInput);
      commentBox.appendChild(textInput);
      commentBox.appendChild(addBtn);
      card.appendChild(commentBox);

      const commentList = document.createElement("div");
      commentList.className = "comment-list";
      post.comments.forEach((c, i) => {
        const row = document.createElement("div");
        row.className = "comment-row";
        row.innerHTML = `<strong>${c.name}</strong>: ${c.text} <span>${new Date(c.date).toLocaleString()}</span>`;

        const del = document.createElement("button");
        del.textContent = "삭제";
        del.onclick = () => {
          if (confirm("댓글을 삭제하시겠습니까?")) {
            post.comments.splice(i, 1);
            saveAndRender();
          }
        };
        row.appendChild(del);

        commentList.appendChild(row);
      });
      card.appendChild(commentList);

      postsContainer.appendChild(card);
    });
  }

  if (postForm) {
    postForm.addEventListener("submit", e => {
      e.preventDefault();
      const title = postTitle.value.trim();
      const content = postContent.value.trim();
      const image = postImage.files[0];
      const tagsInput = document.getElementById("postTags").value;

      if (!title || !content) return;
      const tags = tagsInput ? tagsInput.split(",").map(t => t.trim()).filter(t => t) : [];

      if (image) {
        const reader = new FileReader();
        reader.onload = () => addPost(title, content, reader.result, tags);
        reader.readAsDataURL(image);
      } else {
        addPost(title, content, null, tags);
      }
      postForm.reset();
    });
  }

  function addPost(title, content, image, tags) {
    const id = Date.now();
    posts.push({ id, title, content, image, date: new Date(), comments: [], pinned: false, tags });
    saveAndRender();
  }

  function deletePost(i) {
    if (confirm("삭제할까요?")) {
      posts.splice(i, 1);
      saveAndRender();
    }
  }

  // ------------------- 수정 모달 적용 -------------------
  let editingIndex = null;

  function openEditModal(index) {
    editingIndex = index;
    document.getElementById("editTitle").value = posts[index].title;
    document.getElementById("editContent").value = posts[index].content;
    document.getElementById("editModal").style.display = "flex";
  }
  window.openEditModal = openEditModal;

  const cancelBtn = document.getElementById("cancelEdit");
  if (cancelBtn) cancelBtn.onclick = () => {
    document.getElementById("editModal").style.display = "none";
  };

  const saveBtn = document.getElementById("saveEdit");
  if (saveBtn) saveBtn.onclick = () => {
    if (editingIndex === null) return;
    posts[editingIndex].title = document.getElementById("editTitle").value;
    posts[editingIndex].content = document.getElementById("editContent").value;
    renderPosts();
    document.getElementById("editModal").style.display = "none";
  };
  // -------------------------------------------------------

  sortOrderSelect.addEventListener("change", renderPosts);
  if (searchInput) searchInput.addEventListener("input", renderPosts);

  renderPosts();
});
