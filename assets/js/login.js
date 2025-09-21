 // login.js — تسجيل دخول مستخدم
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("loginForm");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const email = form.querySelector('input[name="email"]').value.trim();
    const password = form.querySelector('input[name="password"]').value.trim();

    let users = JSON.parse(localStorage.getItem("users")) || [];

    const user = users.find(u => u.email === email && u.password === password);

    if (!user) {
      alert("البريد أو كلمة المرور غير صحيحة");
      return;
    }

    localStorage.setItem("currentUser", JSON.stringify(user));
    alert(`مرحبًا ${user.name}!`);
    window.location.href = "index.html";
  });
});
