const shared$ = id => document.getElementById(id);
let selectedSharedSlot = null;
let currentSharedActivity = null;

const sharedCurrentUser = JSON.parse(
    sessionStorage.getItem("currentProfile") || "null"
);
if (!sharedCurrentUser?.ign) {
    const returnUrl =
        window.location.pathname + window.location.search;

    window.location.replace(
        `login.html?return=${encodeURIComponent(returnUrl)}`
    );
}
function getShareCode() {
    return new URLSearchParams(window.location.search).get("code");
}

function escapeSharedHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function renderSharedParty(party) {
    const slots = party.slots || [];

    const myRegistration = (currentSharedActivity?.parties || [])
        .flatMap(p => p.slots || [])
        .find(slot =>
            String(slot.registration?.player_ign || "").toLowerCase() ===
            String(sharedCurrentUser?.ign || "").toLowerCase()
        );

    const rows = slots.map(slot => {
        const registration = slot.registration;
        let registrationText = "AVAILABLE";
        let registrationClass = "";

        if (registration?.registration_status === "APPROVED") {
            registrationText = registration.player_ign || "OCCUPIED";
            registrationClass = "shared-slot-occupied";
        } else if (registration?.registration_status === "PENDING") {
            registrationText = registration.player_ign || "PLAYER";
            registrationClass = "shared-slot-occupied";
        }

        const isMyRegistration =
            String(registration?.player_ign || "").toLowerCase() ===
            String(sharedCurrentUser?.ign || "").toLowerCase();

        let registrationHTML = "";

        if (registration) {
            registrationHTML = `
                <span class="${registrationClass}">
                    ${escapeSharedHTML(registrationText)}
                </span>
                ${isMyRegistration
                    ? `<span class="shared-my-slot">YOUR SLOT</span>`
                    : ""}
            `;
        } else if (currentSharedActivity?.status === "OPEN") {
            registrationHTML = myRegistration
                ? `<button type="button"
                        class="btn primary shared-transfer-btn"
                        onclick="openSharedTransfer(${Number(slot.id)})">
                        TRANSFER HERE
                   </button>`
                : `<button type="button"
                        class="btn primary shared-register-btn"
                        onclick="openSharedRegister(${Number(slot.id)})">
                        REGISTER
                   </button>`;
        } else {
            registrationHTML = `<span>REGISTRATION CLOSED</span>`;
        }

        return `
            <tr>
                <td>${escapeSharedHTML(slot.slot_number)}</td>
                <td>${escapeSharedHTML(slot.notes)}</td>
                <td>${escapeSharedHTML(slot.role)}</td>
                <td>${escapeSharedHTML(slot.weapon)}</td>
                <td>${escapeSharedHTML(slot.offhand)}</td>
                <td>${escapeSharedHTML(slot.head)}</td>
                <td>${escapeSharedHTML(slot.chest)}</td>
                <td>${escapeSharedHTML(slot.shoes)}</td>
                <td>${escapeSharedHTML(slot.cape)}</td>
                <td>${escapeSharedHTML(slot.food)}</td>
                <td>${escapeSharedHTML(slot.potion)}</td>
                <td>${registrationHTML}</td>
            </tr>
        `;
    }).join("");

    return `
        <div class="shared-party">
            <h2>${escapeSharedHTML(party.party_name)}</h2>

            <div class="shared-table-wrap">
                <table class="shared-table">
                    <thead>
                        <tr>
                            <th>SLOT</th>
                            <th>NOTES</th>
                            <th>ROLE</th>
                            <th>WEAPON</th>
                            <th>OFFHAND</th>
                            <th>HEAD</th>
                            <th>CHEST</th>
                            <th>SHOES</th>
                            <th>CAPE</th>
                            <th>FOOD</th>
                            <th>POTION</th>
                            <th>PLAYER</th>
                        </tr>
                    </thead>
                    <tbody>${rows}</tbody>
                </table>
            </div>
        </div>
    `;
}

function openSharedRegister(slotId) {
    if (
        currentSharedActivity?.parties?.some(party =>
            party.slots?.some(slot =>
                slot.registration?.player_ign?.toLowerCase() ===
                sharedCurrentUser?.ign?.toLowerCase()
            )
        )
    ) {
        alert("You are already registered in this composition.");
        return;
    }

    if (currentSharedActivity?.status !== "OPEN") {
        alert("This composition is no longer open.");
        return;
    }

    const slot = (currentSharedActivity.parties || [])
        .flatMap(party => party.slots || [])
        .find(slot => Number(slot.id) === Number(slotId));

    if (!slot || slot.registration) {
        alert("This slot is no longer available.");
        loadSharedActivity();
        return;
    }

    selectedSharedSlot = slot;

    shared$("modalTitle").textContent =
        `Register for Slot ${slot.slot_number}`;

    shared$("modalDescription").textContent =
        `${slot.role || "Unassigned"} — ${slot.weapon || "No weapon specified"}`;

    shared$("loggedInIGN").textContent = sharedCurrentUser.ign;
    shared$("modalFeedback").textContent = "";
    shared$("modalFeedback").className = "feedback";

    shared$("confirmRegister").disabled = false;
    shared$("confirmRegister").textContent = "Confirm Registration";

    shared$("registerModal").classList.add("show");
}

function closeSharedRegister() {
    shared$("registerModal").classList.remove("show");
    selectedSharedSlot = null;
}

async function submitSharedRegistration() {
    if (!selectedSharedSlot || !sharedCurrentUser?.ign) {
        return;
    }

    const button = shared$("confirmRegister");
    button.disabled = true;
    button.textContent = "Registering...";

    try {
        const isAdmin = sharedCurrentUser.role === true;

        const { data, error } = await supabaseClient.rpc(
            "activity_register_roster_slot",
            {
                p_member_token: isAdmin
                    ? null
                    : sessionStorage.getItem("memberToken"),

                p_admin_ign: isAdmin
                    ? sharedCurrentUser.ign
                    : null,

                p_admin_token: isAdmin
                    ? sessionStorage.getItem("adminToken")
                    : null,

                p_slot_id: selectedSharedSlot.id
            }
        );

        if (error) throw error;

        if (!data?.success) {
            throw new Error(
                data?.message || "Registration failed."
            );
        }

        shared$("modalFeedback").textContent =
            "Registration successful!";

        shared$("modalFeedback").className = "feedback success";

        closeSharedRegister();
        await loadSharedActivity()

    } catch (error) {
        console.error("Shared registration error:", error);

        shared$("modalFeedback").textContent =
            error.message || "Unable to register.";

        shared$("modalFeedback").className = "feedback error";

        button.disabled = false;
        button.textContent = "Confirm Registration";
    }
}


let selectedTransferSlot = null;

function openSharedTransfer(newSlotId) {
    if (currentSharedActivity?.status !== "OPEN") {
        alert("This composition is no longer open.");
        return;
    }

    const allSlots = (currentSharedActivity.parties || [])
        .flatMap(party =>
            (party.slots || []).map(slot => ({
                ...slot,
                party_name: party.party_name
            }))
        );

    const myRegistration = allSlots.find(slot =>
        String(slot.registration?.player_ign || "").toLowerCase() ===
        String(sharedCurrentUser?.ign || "").toLowerCase()
    );

    if (!myRegistration) {
        alert("You do not have a registration to transfer.");
        return;
    }

    if (Number(myRegistration.id) === Number(newSlotId)) {
        alert("You are already assigned to this slot.");
        return;
    }

    const targetSlot = allSlots.find(
        slot => Number(slot.id) === Number(newSlotId)
    );

    if (!targetSlot || targetSlot.registration) {
        alert("This slot is no longer available.");
        loadSharedActivity();
        return;
    }

    selectedTransferSlot = Number(newSlotId);

    shared$("transferFeedback").textContent =
        `Transfer your registration to ${targetSlot.party_name} — Slot ${targetSlot.slot_number} (${targetSlot.role || "Unassigned"})?`;

    shared$("transferFeedback").className = "feedback";

    shared$("confirmTransfer").disabled = false;
    shared$("confirmTransfer").textContent = "CONFIRM TRANSFER";

    shared$("transferModal").classList.add("show");
}


function closeSharedTransfer() {
    shared$("transferModal").classList.remove("show");
    selectedTransferSlot = null;
}

async function submitSharedTransfer() {
    const newSlotId = Number(selectedTransferSlot);

    if (!newSlotId) return;

    const button = shared$("confirmTransfer");
    button.disabled = true;
    button.textContent = "TRANSFERRING...";

    try {
        const isAdmin = sharedCurrentUser.role === true;

        const { data, error } = await supabaseClient.rpc(
            "activity_transfer_roster_slot",
            {
                p_member_token: isAdmin
                    ? null
                    : sessionStorage.getItem("memberToken"),

                p_admin_ign: isAdmin
                    ? sharedCurrentUser.ign
                    : null,

                p_admin_token: isAdmin
                    ? sessionStorage.getItem("adminToken")
                    : null,

                p_new_slot_id: newSlotId
            }
        );

        if (error) throw error;

        if (!data?.success) {
            throw new Error(
                data?.message || "Transfer failed."
            );
        }

        closeSharedTransfer();
        await loadSharedActivity();

        alert("Your registration has been transferred successfully!");

    } catch (error) {
        console.error("Transfer error:", error);

        shared$("transferFeedback").textContent =
            error.message || "Unable to transfer registration.";

        shared$("transferFeedback").className = "feedback error";

        button.disabled = false;
        button.textContent = "CONFIRM TRANSFER";
    }
}


async function loadSharedActivity() {
    const code = getShareCode();

    if (!code) {
        shared$("activityFeedback").textContent =
            "Share code is missing from this link.";
        return;
    }

    try {
        if (typeof supabaseClient === "undefined") {
            throw new Error("Supabase client is not initialized.");
        }

        const { data, error } = await supabaseClient.rpc(
            "composition_get_shared_activity",
            { p_share_code: code }
        );

        if (error) throw error;

        if (!data?.success) {
            throw new Error(data?.message || "Could not load activity.");
        }

        const activity = data.activity;
        const parties = data.parties || [];

        currentSharedActivity = {
            ...activity,
            parties
        };
        shared$("activityName").textContent =
            activity.activity_name;

        shared$("activityDescription").textContent =
            activity.description || "";

        shared$("activityMeta").textContent =
            `HOST: ${activity.host_ign} | STATUS: ${activity.status}`;

        shared$("sharedParty1").innerHTML =
            parties[0] ? renderSharedParty(parties[0]) : "";

        shared$("sharedParty2").innerHTML =
            parties[1] ? renderSharedParty(parties[1]) : "";

        shared$("sharedParties").hidden = false;

        shared$("activityFeedback").textContent =
            "Composition loaded successfully.";

    } catch (error) {
        console.error("Shared activity error:", error);

        shared$("activityFeedback").textContent =
            error.message || "Failed to load activity.";
    }
}

document.addEventListener("DOMContentLoaded", () => {
    // Transfer modal elements
    const cancelTransfer = shared$("cancelTransfer");
    const confirmTransfer = shared$("confirmTransfer");
    const transferModal = shared$("transferModal");

    if (cancelTransfer) {
        cancelTransfer.addEventListener("click", closeSharedTransfer);
    }

    if (confirmTransfer) {
        confirmTransfer.addEventListener("click", submitSharedTransfer);
    }

    if (transferModal) {
        transferModal.addEventListener("click", event => {
            if (event.target === transferModal) {
                closeSharedTransfer();
            }
        });
    } else {
        console.error("Missing HTML element: transferModal");
    }

    // Registration modal elements
    const cancelRegister = shared$("cancelRegister");
    const confirmRegister = shared$("confirmRegister");
    const registerModal = shared$("registerModal");

    if (cancelRegister) {
        cancelRegister.addEventListener("click", closeSharedRegister);
    }

    if (confirmRegister) {
        confirmRegister.addEventListener("click", submitSharedRegistration);
    }

    if (registerModal) {
        registerModal.addEventListener("click", event => {
            if (event.target === registerModal) {
                closeSharedRegister();
            }
        });
    } else {
        console.error("Missing HTML element: registerModal");
    }

    // Load activity even if a modal element is missing
    loadSharedActivity();
});


