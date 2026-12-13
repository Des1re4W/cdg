const profile = JSON.parse(
    sessionStorage.getItem("currentProfile") || "null"
);

if (
    !profile ||
    !profile.ign ||
    sessionStorage.getItem("mustChangePassword") !== "true"
) {
    window.location.replace("login.html");
}

const form = document.getElementById("changePasswordForm");

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const newPassword = document.getElementById("newPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    const button = document.getElementById("changeButton");
    const message = document.getElementById("changeMessage");

    message.textContent = "";

    if (newPassword.length < 8) {
        message.textContent = "Password must be at least 8 characters.";
        return;
    }

    if (newPassword === "123") {
        message.textContent = "You cannot use the default password.";
        return;
    }

    if (newPassword !== confirmPassword) {
        message.textContent = "Passwords do not match.";
        return;
    }

    button.disabled = true;
    button.textContent = "UPDATING...";

    try {
        const { data, error } = await supabaseClient.rpc(
            "change_default_password",
            {
                p_ign: profile.ign,
                p_new_password: newPassword
            }
        );

        if (error) throw error;

        if (!data?.success) {
            throw new Error(data?.message || "Password update failed.");
        }

        sessionStorage.removeItem("mustChangePassword");

        message.style.color = "#4ade80";
        message.textContent = "Password changed successfully! Redirecting...";

        setTimeout(() => {
            window.location.replace("index.html");
        }, 1200);

    } catch (error) {
        message.style.color = "#f87171";
        message.textContent = error.message;

        button.disabled = false;
        button.textContent = "UPDATE PASSWORD";
    }
});