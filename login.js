const API_URL = "http://localhost:3000/api";
const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  loginMessage.textContent = "Verificando seus dados...";
  loginMessage.style.color = "#6b7e75";

  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Email ou senha incorretos.");
    }

    localStorage.setItem("moovinToken", data.token);
    localStorage.setItem("moovinUser", JSON.stringify(data.user));
    loginMessage.textContent = "Login realizado! Redirecionando...";
    loginMessage.style.color = "#2d6a4f";
    setTimeout(() => window.location.replace("index.html"), 800);
  } catch (error) {
    loginMessage.textContent = error.message === "Failed to fetch" ? "Não foi possível conectar ao servidor." : error.message;
    loginMessage.style.color = "#d9534f";
  }
});
