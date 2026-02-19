const params = new URLSearchParams(location.search);
const postId = Number(params.get("id"));
let posts = JSON.parse(localStorage.getItem("posts") || "[]");
const post = posts.find(p => p.id === postId);

if (!post) {
  alert("글을 찾을 수 없습니다.");
  location.href = "board.html";
}

// 로그인/로그아웃 버튼
const logoutBtn = document.getElementById("logoutBtn");
const role = localStorage.getItem("role");
if (logoutBtn) {
  if (role) logoutBtn.style.display = "block";
  logoutBtn.onclick = () => {
    localStorage.removeItem("role");
    location.href = "index.html";
  };
}

// 게시글 내용
document.getElementById("postTitle").textContent = post.title;
document.getElementById("postContent").textContent = post.content;
document.getElementById("postDate").textContent = new Date(post.date).toLocaleString();

const postImageEl = document.getElementById("postImage");
if (post.image) {
  postImageEl.src = post.image;
  postImageEl.onclick = () => location.href = `post.html?id=${post.id}`;
} else {
  postImageEl.style.display = "none";
}

// 댓글
const commentList = document.getElementById("commentList");
const addCommentBtn = document.getElementById("addComment");
const commentName = document.getElementById("commentName");
const commentText = document.getElementById("commentText");

function renderComments() {
  commentList.innerHTML = "";
  if (!post.comments) post.comments = [];

  post.comments.forEach((c, i) => {
    const div = document.createElement("div");
    div.className = "comment-row";
    div.innerHTML = `<strong>${c.name}</strong>: ${c.text} <span>${new Date(c.date).toLocaleString()}</span>`;

    // 모든 사용자 삭제 가능
    const delBtn = document.createElement("button");
    delBtn.textContent = "삭제";
    delBtn.onclick = () => {
      if (confirm("댓글을 삭제하시겠습니까?")) {
        post.comments.splice(i, 1);
        savePosts();
        renderComments();
      }
    };
    div.appendChild(delBtn);

    commentList.appendChild(div);
  });
}

function savePosts() {
  localStorage.setItem("posts", JSON.stringify(posts));
}

addCommentBtn.onclick = () => {
  if (!commentName.value || !commentText.value) return;
  post.comments.push({
    name: commentName.value,
    text: commentText.value,
    date: new Date()
  });
  commentName.value = "";
  commentText.value = "";
  savePosts();
  renderComments();
};

renderComments();
