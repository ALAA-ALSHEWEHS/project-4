// register.js — تسجيل مستخدم جديد
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("registerForm");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = form.querySelector('input[name="name"]').value.trim();
    const email = form.querySelector('input[name="email"]').value.trim();
    const password = form.querySelector('input[name="password"]').value.trim();

    if (!name || !email || !password) {
      alert("الرجاء إدخال جميع البيانات");
      return;
    }

    let users = JSON.parse(localStorage.getItem("users")) || [];

    if (users.find(u => u.email === email)) {
      alert("هذا البريد مسجل بالفعل!");
      return;
    }

    users.push({ name, email, password });
    localStorage.setItem("users", JSON.stringify(users));

    alert("تم إنشاء الحساب بنجاح! الرجاء تسجيل الدخول");
    window.location.href = "login.html";
  });
});
