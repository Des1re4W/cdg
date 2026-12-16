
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
                throw new Error(data?.message || "Login failed.");
            }

            // SAVE USER PROFILE
            sessionStorage.setItem(
                "currentProfile",
                JSON.stringify(data.profile)
            );
            // Clear previous admin token
            // Save admin session token
            sessionStorage.removeItem("adminToken");

            if (data.profile.role === true && data.admin_token) {
                sessionStorage.setItem("adminToken", data.admin_token);
            }

            // CLEAR OLD ADMIN TOKEN
            sessionStorage.removeItem("adminToken");

            // SAVE NEW ADMIN TOKEN
            if (data.profile.role === true && data.admin_token) {
                sessionStorage.setItem(
                    "adminToken",
                    data.admin_token
                );
            }
            // Save member session token
            sessionStorage.removeItem("memberToken");

            if (data.profile.role === false && data.member_token) {
                sessionStorage.setItem("memberToken", data.member_token);
            }

            // FORCE PASSWORD CHANGE IF DEFAULT PASSWORD IS USED
            if (password === "123") {
                sessionStorage.setItem("mustChangePassword", "true");
                window.location.replace("/change-password");
                return;
            }

            sessionStorage.removeItem("mustChangePassword");

            // RETURN TO THE ORIGINAL PAGE AFTER LOGIN
            const params = new URLSearchParams(window.location.search);
            const returnUrl = params.get("return");

            if (
                returnUrl &&
                returnUrl.startsWith("/") &&
                !returnUrl.startsWith("//")
            ) {
                window.location.replace(returnUrl);
            } else {
                window.location.replace("/index.html");
            }

        } catch (error) {
            message.textContent = error.message || "Login failed.";

            button.disabled = false;
            button.textContent = "SIGN IN";
        }
    });
}


// GET CURRENT USER
function getCurrentProfile() {
    try {
        return JSON.parse(
            sessionStorage.getItem("currentProfile")
        );
    } catch {
        return null;
    }
}


// REQUIRE LOGIN
async function requireAuth() {
    document.body.style.visibility = "hidden";

    const profile = getCurrentProfile();

    if (!profile) {
        window.location.replace("/login");
        return null;
    }

    if (sessionStorage.getItem("mustChangePassword") === "true") {
        window.location.replace("/change-password");
        return null;
    }

    window.currentProfile = profile;
    document.body.style.visibility = "visible";

    return profile;
}


// CHECK ADMIN
function isAdmin() {
    return window.currentProfile?.role === true;
}


// CHECK MEMBER
function isMember() {
    return window.currentProfile?.role === false;
}


// GET ADMIN SESSION CREDENTIALS
function getAdminCredentials() {
    const profile = getCurrentProfile();
    const token = sessionStorage.getItem("adminToken");

    if (!profile || profile.role !== true || !token) {
        return null;
    }

    return {
        p_admin_ign: profile.ign,
        p_admin_token: token
    };
}


// LOGOUT
function logout() {
    sessionStorage.removeItem("currentProfile");
    sessionStorage.removeItem("mustChangePassword");
    sessionStorage.removeItem("adminToken");
    sessionStorage.removeItem("memberToken");

    window.location.replace("/login");
}