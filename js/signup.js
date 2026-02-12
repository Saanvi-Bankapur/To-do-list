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

function saveUsers(users) {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
}

function saveSignup() {
    const username = document.getElementById("username").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    if (!username || !email || !password) {
        alert("Please fill in username, email, and password.");
        return false;
    }

    const users = loadUsers();

    // Check if username or email already exists
    const userExists = users.some(
        user => user.username === username || user.email === email
    );

    if (userExists) {
        alert("Username or email already exists.");
        return false;
    }

    users.push({
        id: "user-" + Date.now(),
        username,
        email,
        password
    });

    saveUsers(users);

    alert("Sign up successful. You can now sign in.");
    window.location.href = "../html/signin_page.html";

    return false;
}
