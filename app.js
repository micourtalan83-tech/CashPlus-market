
const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);

// CASHPLUS MARKET
document.addEventListener("DOMContentLoaded", () => {
  const app = document.body;

  app.innerHTML = `
    <header>
      <h1>CashPlus Market</h1>
      <p>Votre marché en ligne</p>
    </header>

    <main>
      <section id="auth">
        <h2>Bienvenue sur CashPlus Market</h2>

        <h3>Créer un compte</h3>
        <input id="fullname" placeholder="Nom complet">
        <input id="phone" placeholder="Téléphone">
        <input id="email" type="email" placeholder="Email">
        <input id="password" type="password" placeholder="Mot de passe">

        <button id="register">Inscription</button>

        <h3>Connexion</h3>
        <input id="loginEmail" type="email" placeholder="Email">
        <input id="loginPassword" type="password" placeholder="Mot de passe">
        <button id="login">Connexion</button>

        <p id="message"></p>
      </section>

      <section id="dashboard" hidden>
        <h2>Mon espace client</h2>
        <p id="userInfo"></p>
        <h3>Mes produits</h3>
        <div id="products">Chargement...</div>
        <button id="logout">Déconnexion</button>
      </section>
    </main>
  `;

  const message = document.getElementById("message");

  document.getElementById("register").onclick = async () => {
    const fullname = document.getElementById("fullname").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    if (!fullname || !phone || !email || !password) {
      message.textContent = "Remplissez tous les champs.";
      return;
    }

    const { data, error } = await supabaseClient.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullname, phone }
      }
    });

    if (error) {
      message.textContent = error.message;
      return;
    }

    message.textContent =
      "Compte créé. Vérifiez votre email si nécessaire.";
  };

  document.getElementById("login").onclick = async () => {
    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    const { data, error } =
      await supabaseClient.auth.signInWithPassword({
        email,
        password
      });

    if (error) {
      message.textContent = error.message;
      return;
    }

    await showDashboard(data.user);
  };

  async function showDashboard(user) {
    document.getElementById("auth").hidden = true;
    document.getElementById("dashboard").hidden = false;
    document.getElementById("userInfo").textContent =
      "Connecté : " + user.email;

    const { data, error } = await supabaseClient
      .from("product")
      .select("*")
      .limit(30);

    const products = document.getElementById("products");

    if (error) {
      products.textContent = "Impossible de charger les produits.";
      return;
    }

    products.innerHTML = "";

    if (!data || data.length === 0) {
      products.textContent = "Aucun produit disponible.";
      return;
    }

    data.forEach(product => {
      const item = document.createElement("article");
      const name = document.createElement("h4");
      name.textContent = product.name || "Produit";
      item.appendChild(name);
      products.appendChild(item);
    });
  }

  document.getElementById("logout").onclick = async () => {
    await supabaseClient.auth.signOut();
    location.reload();
  };
});

