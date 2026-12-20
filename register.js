const API_URL = "http://localhost:3000/api";
const registerForm = document.getElementById("registerForm");
const registerMessage = document.getElementById("registerMessage");

registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  registerMessage.textContent = "Criando sua conta...";
  registerMessage.style.color = "#6b7e75";

  try {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password })
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Não foi possível criar sua conta.");
    }

    registerMessage.textContent = "Conta criada com sucesso! Redirecionando...";
    registerMessage.style.color = "#2d6a4f";
    registerForm.reset();
    setTimeout(() => window.location.replace("login.html"), 1200);
  } catch (error) {
    registerMessage.textContent = error.message === "Failed to fetch" ? "Não foi possível conectar ao servidor." : error.message;
    registerMessage.style.color = "#d9534f";
  }
});
