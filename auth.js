const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const ign = document.getElementById("ign").value.trim();
        const password = document.getElementById("password").value;

        const button = document.getElementById("loginButton");
        const message = document.getElementById("loginMessage");

        button.disabled = true;
        button.textContent = "AUTHENTICATING...";
        message.textContent = "";

        try {
            const { data, error } = await supabaseClient.rpc(
                "login_with_ign",
                {
                    p_ign: ign,
                    p_password: password
                }
            );

            if (error) throw error;

            if (!data || !data.success) {
                throw new Error(
                    data?.message || "Login failed."
                );
            }

            sessionStorage.setItem(
                "currentProfile",
                JSON.stringify(data.profile)
            );

            window.location.href = "index.html";

        } catch (error) {
            message.textContent =
                error.message || "Login failed.";

            button.disabled = false;
            button.textContent = "SIGN IN";
        }
    });
}


// Get current user
function getCurrentProfile() {
    try {
        return JSON.parse(
            sessionStorage.getItem("currentProfile")
        );
    } catch {
        return null;
    }
}


// Require login
async function requireAuth() {
    document.body.style.visibility = "hidden";

    const profile = getCurrentProfile();

    if (!profile) {
        window.location.replace("login.html");
        return null;
    }

    window.currentProfile = profile;
    document.body.style.visibility = "visible";

    return profile;
}


// Check admin
function isAdmin() {
    return window.currentProfile?.role === true;
}


// Check member
function isMember() {
    return window.currentProfile?.role === false;
}


// Logout
function logout() {
    sessionStorage.removeItem("currentProfile");
    window.location.replace("login.html");
}
