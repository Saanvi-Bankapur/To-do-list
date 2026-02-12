const USERS_STORAGE_KEY = "users";

function loadUsers() {
    const stored = localStorage.getItem(USERS_STORAGE_KEY);
    if (!stored) return [];
    try {
        return JSON.parse(stored);
    } catch {
        return [];
    }
}

function checkSignin() {
    const usernameInput = document.getElementById("username").value.trim();
    const passwordInput = document.getElementById("password").value;

    const users = loadUsers();

    if (users.length === 0) {
        alert("No users found. Please sign up first.");
        return false;
    }

    const user = users.find(
        u =>
            (u.username === usernameInput || u.email === usernameInput) &&
            u.password === passwordInput
    );

    if (!user) {
        alert("Invalid username/email or password.");
        return false;
    }

    // Save logged-in user
    localStorage.setItem("currentUser", user.username);

    alert("Login successful!");
    window.location.href = "../html/home.html";

    return false;
}
