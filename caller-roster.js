// SHOW COMP MANAGEMENT ONLY FOR CALLERS
const callerActions = $("callerActions");

if (callerActions) {
    callerActions.hidden = currentUser?.is_caller !== true;
}
function getRosterCallerCredentials() {
    let profile;

    try {
        profile = JSON.parse(
            sessionStorage.getItem("currentProfile") || "null"
        );
    } catch {
        return null;
    }

    if (!profile || profile.is_caller !== true) {
        return null;
    }

    if (profile.role === true) {
        const token = sessionStorage.getItem("adminToken");

        if (!token) return null;

        return {
            profile,
            p_admin_token: token,
            p_member_token: null
        };
    }

    if (profile.role === false) {
        const token = sessionStorage.getItem("memberToken");

        if (!token) return null;

        return {
            profile,
            p_admin_token: null,
            p_member_token: token
        };
    }

    return null;
}

function closeCompositionSelectModal() {
    document.getElementById("compositionSelectModal")
        ?.classList.remove("is-open");
}

async function openCompositionSelectModal() {
    const modal = document.getElementById("compositionSelectModal");
    const list = document.getElementById("compositionSelectList");
    const feedback = document.getElementById("compositionSelectFeedback");

    modal.classList.add("is-open");
    list.textContent = "Loading your compositions...";
    feedback.textContent = "";

    const credentials = getRosterCallerCredentials();

    if (!credentials) {
        list.textContent = "Your caller session is invalid.";
        return;
    }

    try {
        const { data, error } = await supabaseClient.rpc(
            "composition_list",
            {
                p_ign: credentials.profile.ign,
                p_admin_token: credentials.p_admin_token,
                p_member_token: credentials.p_member_token
            }
        );

        if (error) throw error;

        if (!data?.success) {
            throw new Error(data?.message || "Failed to load compositions.");
        }

        const compositions = data.compositions || [];

        list.replaceChildren();

        if (!compositions.length) {
            list.textContent = "You haven't created any compositions yet.";
            return;
        }

        compositions.forEach(composition => {
            const item = document.createElement("div");
            item.className = "composition-choice";

            const info = document.createElement("div");

            const name = document.createElement("strong");
            name.textContent = composition.composition_name;

            const date = document.createElement("small");
            date.textContent = composition.updated_at
                ? `Updated ${new Date(composition.updated_at).toLocaleDateString()}`
                : "Saved composition";

            info.append(name, date);

            const selectButton = document.createElement("button");
            selectButton.type = "button";
            selectButton.className = "btn primary";
            selectButton.textContent = "SELECT";

            selectButton.addEventListener("click", () => {
                const selected = {
                    id: composition.id,
                    composition_name: composition.composition_name
                };

                sessionStorage.setItem(
                    "selectedComposition",
                    JSON.stringify(selected)
                );

                feedback.textContent =
                    `${composition.composition_name} selected.`;

                closeCompositionSelectModal();

                console.log("Selected composition:", selected);
            });

            item.append(info, selectButton);
            list.appendChild(item);
        });

    } catch (error) {
        console.error("Composition selection error:", error);
        list.textContent = error.message || "Could not load compositions.";
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const credentials = getRosterCallerCredentials();

    const callerActions = document.getElementById("callerActions");

    if (callerActions) {
        callerActions.hidden = currentUser?.is_caller !== true;
    }

    document.getElementById("compManagementBtn")
        ?.addEventListener("click", () => {
            window.location.href = "/caller.html";
        });

    document.getElementById("selectCompositionBtn")
        ?.addEventListener("click", openCompositionSelectModal);

    document.getElementById("closeCompositionSelect")
        ?.addEventListener("click", closeCompositionSelectModal);

    document.getElementById("cancelCompositionSelect")
        ?.addEventListener("click", closeCompositionSelectModal);

    document.getElementById("compositionSelectModal")
        ?.addEventListener("click", event => {
            if (event.target.id === "compositionSelectModal") {
                closeCompositionSelectModal();
            }
        });
});
