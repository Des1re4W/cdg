
"use strict";

// ==========================================
// USER SESSION
// ==========================================

const currentUser = JSON.parse(
    sessionStorage.getItem("currentProfile") || "null"
);

if (!currentUser?.ign) {
    window.location.replace("login.html");
}

let roster = [];
let activeCalls = [];
let selectedActivity = null;

let activeParty = "1";
let selectedPlayer = null;
let pendingRemoval = null;
let transferring = false;
let pendingTransferTarget = null;
const $ = id => document.getElementById(id);

// ==========================================
// CDG PROFESSIONAL NOTIFICATIONS
// ==========================================

function showToast(message, type = "info", duration = 3500) {
    let container = document.querySelector(".cdg-toast-container");

    if (!container) {
        container = document.createElement("div");
        container.className = "cdg-toast-container";
        document.body.appendChild(container);
    }

    const settings = {
        success: { icon: "✓", title: "Success" },
        error: { icon: "!", title: "Error" },
        warning: { icon: "!", title: "Attention" },
        info: { icon: "i", title: "Notification" }
    };

    const config = settings[type] || settings.info;

    const toast = document.createElement("div");
    toast.className = `cdg-toast ${type}`;

    const icon = document.createElement("div");
    icon.className = "cdg-toast-icon";
    icon.textContent = config.icon;

    const content = document.createElement("div");
    content.className = "cdg-toast-content";

    const title = document.createElement("div");
    title.className = "cdg-toast-title";
    title.textContent = config.title;

    const text = document.createElement("div");
    text.className = "cdg-toast-message";
    text.textContent = message;

    const close = document.createElement("button");
    close.className = "cdg-toast-close";
    close.type = "button";
    close.textContent = "×";

    content.append(title, text);
    toast.append(icon, content, close);
    container.appendChild(toast);

    let timeout;

    function removeToast() {
        clearTimeout(timeout);
        if (!toast.isConnected) return;

        toast.classList.add("removing");
        setTimeout(() => toast.remove(), 250);
    }

    close.addEventListener("click", removeToast);

    if (duration > 0) {
        timeout = setTimeout(removeToast, duration);
    }

    return toast;
}

function showCDGConfirm({
    title = "Confirm Action",
    message = "Are you sure you want to continue?",
    confirmText = "CONFIRM",
    cancelText = "CANCEL",
    danger = false
} = {}) {
    return new Promise(resolve => {
        const overlay = document.createElement("div");
        overlay.className = "cdg-confirm-overlay";

        const box = document.createElement("div");
        box.className = "cdg-confirm-box";

        const icon = document.createElement("div");
        icon.className = "cdg-confirm-icon";
        icon.textContent = danger ? "!" : "?";

        const heading = document.createElement("div");
        heading.className = "cdg-confirm-title";
        heading.textContent = title;

        const description = document.createElement("div");
        description.className = "cdg-confirm-message";
        description.textContent = message;

        const actions = document.createElement("div");
        actions.className = "cdg-confirm-actions";

        const cancel = document.createElement("button");
        cancel.className = "cdg-confirm-btn cdg-confirm-cancel";
        cancel.type = "button";
        cancel.textContent = cancelText;

        const accept = document.createElement("button");
        accept.className =
            `cdg-confirm-btn cdg-confirm-accept${danger ? " danger" : ""}`;
        accept.type = "button";
        accept.textContent = confirmText;

        actions.append(cancel, accept);
        box.append(icon, heading, description, actions);
        overlay.appendChild(box);
        document.body.appendChild(overlay);

        let finished = false;

        function finish(result) {
            if (finished) return;
            finished = true;

            document.removeEventListener("keydown", onKeyDown);
            overlay.remove();
            resolve(result);
        }

        function onKeyDown(event) {
            if (event.key === "Escape") finish(false);
            if (event.key === "Enter") finish(true);
        }

        cancel.addEventListener("click", () => finish(false));
        accept.addEventListener("click", () => finish(true));

        overlay.addEventListener("click", event => {
            if (event.target === overlay) finish(false);
        });

        document.addEventListener("keydown", onKeyDown);
        accept.focus();
    });
}
const esc = value =>
    String(value ?? "").replace(/[&<>"']/g, c => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[c]));

// ==========================================
// ACTIVE CALLED COMPOSITIONS
// ==========================================
async function loadActiveCalls() {
    const callerFilter = $("callerFilter");
    const info = $("calledCompositionInfo");

    console.log("========== LOAD ACTIVE CALLS ==========");

    if (!callerFilter) {
        console.error(
            "MISSING HTML ELEMENT: #callerFilter"
        );
        return;
    }

    try {
        console.log("Calling composition_list_active_calls...");

        const { data, error } = await supabaseClient.rpc(
            "composition_list_active_calls"
        );

        console.log("RPC DATA:", data);
        console.log("RPC ERROR:", error);

        if (error) throw error;

        if (!data?.success) {
            throw new Error(
                data?.message || "RPC did not return success."
            );
        }

        activeCalls = Array.isArray(data.activities)
            ? data.activities
            : [];

        activeCalls = activeCalls.filter(activity =>
            activity &&
            (activity.id ?? activity.activity_id) != null &&
            activity.host_ign
        );

        console.log(
            "VALID ACTIVE COMPOSITIONS:",
            activeCalls.length,
            activeCalls
        );

        const previousId = String(
            selectedActivity?.id ??
            selectedActivity?.activity_id ??
            callerFilter.value ??
            ""
        );

        callerFilter.innerHTML = "";

        if (activeCalls.length === 0) {
            callerFilter.innerHTML =
                '<option value="">No active compositions</option>';

            selectedActivity = null;
            roster = [];

            if (info) {
                info.textContent =
                    "No active composition has been called yet.";
            }

            populateRoles();
            render();

            return;
        }

        activeCalls.forEach(activity => {
            const id = String(
                activity.id ?? activity.activity_id
            );

            const option = document.createElement("option");

            option.value = id;
            option.textContent =
                `${activity.host_ign} — ${activity.activity_name || "Untitled Composition"} (#${id})`;

            callerFilter.appendChild(option);
        });

        const exists = activeCalls.some(activity =>
            String(activity.id ?? activity.activity_id) === previousId
        );

        callerFilter.value = exists
            ? previousId
            : String(
                activeCalls[0].id ??
                activeCalls[0].activity_id
            );

        console.log(
            "DROPDOWN SELECTED ID:",
            callerFilter.value
        );

        displaySelectedCallerComposition();

        console.log("COMPOSITION DISPLAY FINISHED.");

    } catch (error) {
        console.error(
            "ACTIVE COMPOSITION LOADING ERROR:",
            error
        );

        if (info) {
            info.textContent =
                `Failed to load called compositions: ${error.message}`;
        }

        showToast(
            error.message || "Unable to load compositions.",
            "error"
        );
    }
}


// ==========================================
// DISPLAY SELECTED CALLER
// ==========================================
function displaySelectedCallerComposition() {
    const callerFilter = $("callerFilter");
    const info = $("calledCompositionInfo");

    if (!callerFilter) {
        console.error("MISSING #callerFilter");
        return;
    }

    const selectedId = String(callerFilter.value || "");

    selectedActivity = activeCalls.find(activity =>
        String(activity.id ?? activity.activity_id) === selectedId
    ) || null;

    console.log("DISPLAY SELECTED ID:", selectedId);
    console.log("MATCHED ACTIVITY:", selectedActivity);

    if (!selectedActivity) {
        roster = [];

        if (info) {
            info.textContent =
                "This composition is no longer available.";
        }

        populateRoles();
        render();
        return;
    }

    const parties = Array.isArray(selectedActivity.parties)
        ? selectedActivity.parties
        : [];

    roster = [];

    parties.forEach((party, partyIndex) => {
        const slots = Array.isArray(party.slots)
            ? party.slots
            : [];

        slots.forEach(slot => {
            const registration = slot.registration;

            roster.push({
                id: slot.id,
                registrationId: registration?.id || null,

                party: partyIndex + 1,
                slot: Number(slot.slot_number),

                notes: slot.notes || "",
                role: slot.role || "",
                weapon: slot.weapon || "",

                ign: registration?.player_ign || "",
                registrationStatus:
                    registration?.registration_status || "",

                offhand: slot.offhand || "",
                head: slot.head || "",
                chest: slot.chest || "",
                boots: slot.shoes || "",
                cape: slot.cape || "",
                food: slot.food || "",
                potion: slot.potion || "",

                online: false
            });
        });
    });

    console.log("PARTIES FOUND:", parties.length);
    console.log("SLOTS FOUND:", roster.length);
    console.log("FINAL ROSTER:", roster);

    if (info) {
        info.textContent =
            `${selectedActivity.activity_name || "Untitled Composition"} | ` +
            `Called by ${selectedActivity.host_ign} | ` +
            `${roster.length} slots | ` +
            `ACTIVITY: ${selectedActivity.status} | ` +
            `REGISTRATION: ${selectedActivity.registration_status || "UNKNOWN"}`;
    }

    populateRoles();
    render();
}

// Register caller filter listener ONCE.
$("callerFilter")?.addEventListener("change", () => {
    displaySelectedCallerComposition();
});

// ==========================================
// REGISTRATION AVAILABILITY
// ==========================================

let registrationAvailable = false;


function readAvailability(data) {
    if (typeof data === "boolean") {
        return data;
    }

    if (
        data &&
        typeof data === "object" &&
        typeof data.availability === "boolean"
    ) {
        return data.availability;
    }

    throw new Error(
        "Unexpected availability response: " +
        JSON.stringify(data)
    );
}

async function loadAvailability() {
    try {
        const { data, error } = await supabaseClient.rpc(
            "get_registration_availability"
        );

        if (error) throw error;

        // SQL function RETURNS boolean
        if (typeof data !== "boolean") {
            throw new Error(
                "Invalid availability response: " + JSON.stringify(data)
            );
        }

        registrationAvailable = data;

        console.log("REGISTRATION AVAILABILITY:", registrationAvailable);

        updateAvailabilityUI();

    } catch (error) {
        console.error("AVAILABILITY LOADING ERROR:", error);

        showToast(
            error.message || "Unable to load registration availability.",
            "error"
        );
    }
}

function updateAvailabilityUI() {
    const control = $("availabilityControl");
    const button = $("availabilityButton");
    const status = $("availabilityStatus");

    if (!control || !button || !status) return;

    if (currentUser?.role === true) {

        control.style.display = "block";

        button.textContent = registrationAvailable
            ? "CLOSE REGISTRATION"
            : "OPEN REGISTRATION";

        button.classList.toggle(
            "is-open",
            registrationAvailable
        );

        button.classList.toggle(
            "is-closed",
            !registrationAvailable
        );

    } else {
        control.style.display = "none";
    }

    status.textContent = registrationAvailable
        ? "REGISTRATION OPEN"
        : "REGISTRATION CLOSED";

    render();
}

async function toggleAvailability() {
    if (currentUser?.role !== true) return;

    const button = $("availabilityButton");

    if (!button || button.disabled) return;

    const newAvailability = !registrationAvailable;

    button.disabled = true;
    button.textContent = "UPDATING...";

    try {
        const { data, error } = await supabaseClient.rpc(
            "admin_set_availability",
            {
                p_admin_ign: currentUser.ign,
                p_availability: newAvailability
            }
        );

        if (error) throw error;

        console.log("SET AVAILABILITY RESPONSE:", data);

        if (!data || data.success !== true) {
            throw new Error(
                data?.message || "Unable to update registration."
            );
        }

        // SQL function RETURNS jsonb
        registrationAvailable = data.availability === true;

        updateAvailabilityUI();

        showToast(
            registrationAvailable
                ? "Registration is now open."
                : "Registration is now closed.",
            "success"
        );

    } catch (error) {
        console.error("AVAILABILITY UPDATE ERROR:", error);

        showToast(
            error.message || "Unable to update registration.",
            "error"
        );

        // Reload the actual database value after a failed update.
        await loadAvailability();

    } finally {
        button.disabled = false;
        updateAvailabilityUI();
    }
}


$("availabilityButton")?.addEventListener(
    "click",
    toggleAvailability
);

// ==========================================
// STATISTICS
// ==========================================

function updateStats() {
    const filled = roster.filter(
        player => player.ign.trim()
    ).length;

    if ($("totalSlots")) {
        $("totalSlots").textContent = roster.length;
    }

    if ($("filledSlots")) {
        $("filledSlots").textContent = filled;
    }

    if ($("openSlots")) {
        $("openSlots").textContent =
            roster.length - filled;
    }
}

// ==========================================
// ROLE FILTER
// ==========================================

function populateRoles() {
    const roleFilter = $("roleFilter");

    if (!roleFilter) return;

    const previousValue = roleFilter.value;

    const roles = [
        ...new Set(
            roster
                .map(player => player.role)
                .filter(Boolean)
        )
    ].sort();

    roleFilter.innerHTML =
        '<option value="">All roles</option>' +
        roles.map(role =>
            `<option value="${esc(role)}">${esc(role)}</option>`
        ).join("");

    if (roles.includes(previousValue)) {
        roleFilter.value = previousValue;
    }
}

// ==========================================
// ROSTER RENDERING
// ==========================================
function render() {
    const rosterElement = $("roster");
    const sectionTitle = $("sectionTitle");
    const sectionSubtitle = $("sectionSubtitle");

    console.log("RENDER DEBUG:", {
        selectedActivityId:
            selectedActivity?.id ?? selectedActivity?.activity_id,
        selectedActivity: selectedActivity?.activity_name,
        rosterLength: roster.length,
        rosterElementFound: !!rosterElement,
        sectionTitleFound: !!sectionTitle,
        sectionSubtitleFound: !!sectionSubtitle
    });

    if (!rosterElement) {
        console.error(
            "ROSTER ELEMENT NOT FOUND. Check your HTML for id='roster'."
        );
        return;
    }

    if (!selectedActivity || roster.length === 0) {
        if (sectionTitle) {
            sectionTitle.textContent = "NO ACTIVE COMPOSITION";
        }

        if (sectionSubtitle) {
            sectionSubtitle.textContent =
                "Waiting for a caller to set a composition.";
        }

        rosterElement.innerHTML = `
            <div class="empty">
                NO COMPOSITION HAS BEEN CALLED YET.
            </div>
        `;

        updateStats();
        return;
    }

    const searchValue =
        ($("search")?.value || "").toLowerCase();

    const roleValue =
        $("roleFilter")?.value || "";

    const status = $("statusFilter")?.value || "";

    const filtered = roster.filter(player => {
        const partyMatch =
            activeParty === "all" ||
            String(player.party) === activeParty;

        const searchMatch =
            !searchValue ||
            player.ign.toLowerCase().includes(searchValue) ||
            player.weapon.toLowerCase().includes(searchValue) ||
            player.role.toLowerCase().includes(searchValue);

        const roleMatch =
            !roleValue || player.role === roleValue;

        const statusMatch =
            !status ||
            (status === "filled" && !!player.ign.trim()) ||
            (status === "open" && !player.ign.trim());

        return (
            partyMatch &&
            searchMatch &&
            roleMatch &&
            statusMatch
        );
    });

    if (sectionTitle) {
        sectionTitle.textContent =
            activeParty === "all"
                ? "ALL PLAYERS"
                : `PARTY ${activeParty}`;
    }

    if (sectionSubtitle) {
        sectionSubtitle.textContent =
            `${selectedActivity.activity_name || "Untitled Composition"} · ${filtered.length} slots`;
    }

    rosterElement.innerHTML = filtered.length
        ? filtered.map(player => cardHTML(player)).join("")
        : `<div class="empty">NO PLAYERS FOUND.</div>`;

    updateStats();
}

// ==========================================
// CURRENT USER REGISTRATION
// ==========================================

function getMyRegistration() {
    const myIgn = currentUser.ign.trim().toLowerCase();

    return roster.find(player =>
        player.ign.trim().toLowerCase() === myIgn
    );
}

// ==========================================
// ROSTER CARD HTML
// ==========================================

function cardHTML(player) {

    const filled = !!player.ign.trim();

    const myRegistration = getMyRegistration();

    const compactView = [
        "filled",
        "available"
    ].includes($("statusFilter")?.value);

    const isMyRegistration =
        filled &&
        player.ign.trim().toLowerCase() ===
        currentUser.ign.trim().toLowerCase();

    const details = [
        ["OFF-HAND", player.offhand],
        ["HEAD", player.head],
        ["CHEST", player.chest],
        ["BOOTS", player.boots],
        ["CAPE", player.cape],
        ["FOOD", player.food],
        ["POTION", player.potion]
    ];

    return `
<article class="slot ${filled ? "filled" : "open"}">

    <div class="slot-top">

        <div class="slot-title">

            <div class="number">
                ${String(player.slot).padStart(2, "0")}
            </div>

            <div>

                ${!compactView ? `
                    <div class="role">
                        PARTY ${player.party} · ${esc(player.role)}
                    </div>
                ` : ""}

                <div class="weapon">
                    ${esc(player.weapon || "Weapon not specified")}
                </div>

                ${filled
            ? `<div class="player">♟ ${esc(player.ign)}</div>`
            : `<div class="empty-player">Available</div>`
        }

            </div>

        </div>

        <span class="slot-state ${filled ? "filled" : "open"}">
            ${filled ? "Registered" : "Available"}
        </span>

    </div>

    ${!compactView ? `

        <div class="details">

            ${details.map(([key, value]) => `
                <div class="detail">
                    <b>${key}</b>
                    <span>${esc(value || "—")}</span>
                </div>
            `).join("")}

        </div>

        ${player.notes
                ? `<div class="note">✦ ${esc(player.notes)}</div>`
                : ""
            }

    ` : ""}

    
${!filled ? `
    <div class="slot-actions">
        <button
            class="btn primary"
            ${transferring || !registrationAvailable ? "disabled" : ""}
            onclick="${myRegistration
                ? `transferTo(${player.party}, ${player.slot})`
                : `openRegister(${player.party}, ${player.slot})`
            }">
            ${myRegistration
                ? "TRANSFER HERE"
                : registrationAvailable
                    ? "REGISTER"
                    : "REGISTRATION CLOSED"
            }
        </button>
    </div>
` : `
    <div class="slot-actions">
        ${isMyRegistration ? `
    <button
        class="btn remove-btn"
        ${!registrationAvailable ? "disabled" : ""}
        onclick="cancelMyRegistration()">
        ${registrationAvailable
                ? "CANCEL REGISTRATION"
                : "REGISTRATION CLOSED"
            }
    </button>
` : ""}

        ${currentUser?.role === true ? `
            <button
                class="btn remove-btn"
                onclick="adminRemoveRegistration(
                    ${player.party},
                    ${player.slot}
                )">
                REMOVE REGISTRATION
            </button>
        ` : ""}
    </div>
`}
</article>`;

}

// ==========================================
// REGISTRATION MODAL
// ==========================================

function openRegister(party, slot) {

    if (!registrationAvailable) return;

    selectedPlayer = roster.find(player =>
        player.party === party &&
        player.slot === slot
    );

    if (!selectedPlayer || selectedPlayer.ign.trim()) return;

    $("modalTitle").textContent =
        `Party ${party} · Slot ${slot}`;

    $("modalDescription").textContent =
        `${selectedPlayer.role} — ${selectedPlayer.weapon}`;

    $("loggedInIGN").textContent = selectedPlayer.weapon || "Weapon not specified";

    $("modalFeedback").textContent = "";
    $("modalFeedback").className = "feedback";

    $("confirmRegister").disabled = false;

    $("confirmRegister").textContent =
        "Confirm Registration";

    $("registerModal").classList.add("show");
}

function closeRegister() {
    $("registerModal")?.classList.remove("show");
    selectedPlayer = null;
}

function setFeedback(message, type = "") {
    $("modalFeedback").textContent = message;
    $("modalFeedback").className =
        `feedback ${type}`;
}

// ==========================================
// SUBMIT REGISTRATION
// ==========================================

async function submitIGN() {

    if (!selectedPlayer || !currentUser?.ign) return;

    const btn = $("confirmRegister");

    if (btn.disabled) return;

    btn.disabled = true;
    btn.textContent = "Registering...";

    try {

        const isAdmin = currentUser.role === true;

        const { data, error } = await supabaseClient.rpc(
            "activity_register_roster_slot",
            {
                p_member_token: isAdmin
                    ? null
                    : sessionStorage.getItem("memberToken"),

                p_admin_ign: isAdmin
                    ? currentUser.ign
                    : null,

                p_admin_token: isAdmin
                    ? sessionStorage.getItem("adminToken")
                    : null,

                p_slot_id: selectedPlayer.id
            }
        );

        if (error) throw error;

        if (!data?.success) {
            throw new Error(
                data?.message || "Registration failed."
            );
        }

        closeRegister();

        await loadRoster();

    } catch (error) {

        console.error(
            "ACTIVITY REGISTRATION ERROR:",
            error
        );

        setFeedback(
            error.message || "Unable to register.",
            "error"
        );

        btn.disabled = false;
        btn.textContent = "Confirm Registration";
    }
}

// ==========================================
// ADMIN REMOVE REGISTRATION
// ==========================================
function adminRemoveRegistration(party, slot) {

    if (currentUser?.role !== true) return;

    const player = roster.find(item =>
        item.party === party &&
        item.slot === slot
    );

    if (!player || !player.ign.trim()) return;

    if (!player.registrationId) {
        showToast(
            "Registration ID not found. Please refresh the roster.",
            "warning"
        );
        return;
    }

    pendingRemoval = player;

    $("removePlayerIGN").textContent = player.ign;
    $("removePlayerWeapon").textContent = player.weapon || "—";

    $("removeAdminPassword").value = "";
    $("removeFeedback").textContent = "";

    $("confirmRemove").disabled = false;
    $("confirmRemove").textContent = "CONFIRM REMOVAL";

    $("removeModal").classList.add("show");
}
async function cancelMyRegistration() {
    if (!currentUser?.ign) return;

    const registration = getMyRegistration();

    if (!registration?.registrationId) {
        showToast(
            "Your registration could not be found. Please refresh.",
            "warning"
        );
        return;
    }

    const confirmed = await showCDGConfirm({
        title: "Cancel Registration",
        message: "Are you sure you want to cancel your registration?",
        confirmText: "YES, CANCEL",
        danger: true
    });

    if (!confirmed) return;

    try {
        const isAdmin = currentUser.role === true;

        const { data, error } = await supabaseClient.rpc(
            "activity_cancel_registration",
            {
                p_member_token: isAdmin
                    ? null
                    : sessionStorage.getItem("memberToken"),

                p_admin_ign: isAdmin
                    ? currentUser.ign
                    : null,

                p_admin_token: isAdmin
                    ? sessionStorage.getItem("adminToken")
                    : null,

                p_member_id: registration.registrationId
            }
        );

        if (error) throw error;

        if (!data?.success) {
            throw new Error(
                data?.message || "Unable to cancel registration."
            );
        }

        showToast(
            "Your registration was cancelled successfully.",
            "success"
        );

        await loadRoster();

    } catch (error) {
        console.error("CANCEL REGISTRATION ERROR:", error);

        showToast(
            error.message || "Unable to cancel registration.",
            "error"
        );
    }
}
function closeRemoveModal() {

    $("removeModal").classList.remove("show");

    $("removeAdminPassword").value = "";

    pendingRemoval = null;
}
async function confirmAdminRemoval() {

    if (!pendingRemoval) return;
    if (currentUser?.role !== true) return;

    const btn = $("confirmRemove");

    if (btn.disabled) return;

    const isRemoveAll = pendingRemoval === "ALL";

    btn.disabled = true;
    btn.textContent = isRemoveAll
        ? "REMOVING ALL..."
        : "REMOVING...";

    try {

        // ======================================
        // REMOVE ALL REGISTRATIONS
        // ======================================

        if (isRemoveAll) {

            // Get the activity ID safely
            const activityId =
                selectedActivity?.id ??
                selectedActivity?.activity_id;

            console.log("REMOVE ALL DEBUG:", {
                selectedActivity,
                activityId,
                activityKeys: selectedActivity
                    ? Object.keys(selectedActivity)
                    : []
            });

            if (!activityId) {
                throw new Error(
                    "Activity ID is missing. Please refresh the composition."
                );
            }

            const { data, error } = await supabaseClient.rpc(
                "activity_remove_all_members",
                {
                    p_admin_ign: currentUser.ign,
                    p_admin_token: sessionStorage.getItem("adminToken"),
                    p_activity_id: Number(activityId)
                }
            );

            if (error) throw error;

            if (!data?.success) {
                throw new Error(
                    data?.message || "Unable to remove all registrations."
                );
            }

            await loadRoster();

            showToast(
                `${data.removed_count ?? "All"} registrations removed successfully.`,
                "success"
            );

        } else {

            // ======================================
            // REMOVE SINGLE REGISTRATION
            // ======================================

            const registrationId = pendingRemoval.registrationId;

            if (!registrationId) {
                throw new Error("Registration ID is missing.");
            }

            const { data, error } = await supabaseClient.rpc(
                "activity_remove_member",
                {
                    p_admin_ign: currentUser.ign,
                    p_admin_token: sessionStorage.getItem("adminToken"),
                    p_member_id: registrationId
                }
            );

            if (error) throw error;

            if (!data?.success) {
                throw new Error(
                    data?.message || "Unable to remove registration."
                );
            }

            await loadRoster();

            showToast(
                `${pendingRemoval.ign} removed successfully.`,
                "success"
            );
        }

        closeRemoveModal();

    } catch (error) {

        console.error("ADMIN REMOVAL ERROR:", error);

        showToast(
            error.message || "Unable to remove registration.",
            "error"
        );

        btn.disabled = false;
        btn.textContent = isRemoveAll
            ? "REMOVE ALL"
            : "CONFIRM REMOVAL";
    }
}

function adminRemoveAllRegistrations() {

    if (currentUser?.role !== true) {
        showToast("Admin access only!", "error");
        return;
    }

    pendingRemoval = "ALL";

    $("removePlayerIGN").textContent =
        "ALL REGISTERED PLAYERS";

    $("removePlayerWeapon").textContent =
        "ALL ROSTER SLOTS";

    $("removeAdminPassword").value = "";

    $("removeFeedback").textContent =
        "This action will clear every player's registration.";

    $("confirmRemove").disabled = false;

    $("confirmRemove").textContent = "REMOVE ALL";

    $("removeModal").classList.add("show");
}

// ==========================================
// LOAD ROSTER
// ==========================================

async function loadRoster() {
    await loadActiveCalls();
}

// ==========================================
// PARTY TABS
// ==========================================

document.querySelectorAll(".tab").forEach(button => {

    button.addEventListener("click", () => {

        document.querySelectorAll(".tab").forEach(tab => {
            tab.classList.toggle(
                "active",
                tab === button
            );
        });

        activeParty = button.dataset.party;

        render();
    });

});

// ==========================================
// TRANSFER REGISTRATION
// ==========================================


// ==========================================
// TRANSFER REGISTRATION — CONFIRMATION MODAL
// ==========================================

function transferTo(party, slot) {

    if (transferring) return;

    if (!registrationAvailable) {
        showToast(
            "Transfers are currently disabled because registration is closed.",
            "warning"
        );
        return;
    }

    const currentRegistration = getMyRegistration();

    if (!currentRegistration) {
        showToast(
            "You don't have an existing registration.",
            "warning"
        );
        return;
    }

    const target = roster.find(player =>
        player.party === Number(party) &&
        player.slot === Number(slot)
    );

    if (!target || target.ign.trim()) {
        showToast(
            "This roster slot is no longer available.",
            "warning"
        );
        loadRoster();
        return;
    }

    if (!target.id) {
        showToast("Invalid destination slot.", "error");
        return;
    }

    if (target.id === currentRegistration.id) {
        showToast("You are already in this slot.", "info");
        return;
    }

    // Store destination until confirmation.
    pendingTransferTarget = target;

    // Populate current position.
    $("transferCurrentParty").textContent =
        `PARTY ${currentRegistration.party}`;

    $("transferCurrentRole").textContent =
        currentRegistration.role || "UNASSIGNED";

    $("transferCurrentWeapon").textContent =
        currentRegistration.weapon || "No weapon specified";

    // Populate destination position.
    $("transferNewParty").textContent =
        `PARTY ${target.party}`;

    $("transferNewRole").textContent =
        target.role || "UNASSIGNED";

    $("transferNewWeapon").textContent =
        target.weapon || "No weapon specified";

    // Reset confirmation button.
    const confirmButton = $("confirmTransfer");

    if (confirmButton) {
        confirmButton.disabled = false;
        confirmButton.textContent = "CONFIRM TRANSFER";
    }

    // Show modal.
    $("transferModal")?.classList.add("show");
}

function closeTransferModal() {

    if (transferring) return;

    $("transferModal")?.classList.remove("show");

    pendingTransferTarget = null;
}

// ==========================================
// CONFIRM TRANSFER
// ==========================================

async function confirmTransfer() {

    if (transferring || !pendingTransferTarget) return;

    if (!registrationAvailable) {
        showToast(
            "Registration is currently closed. Transfer cancelled.",
            "warning"
        );

        closeTransferModal();
        return;
    }

    const target = pendingTransferTarget;
    const currentRegistration = getMyRegistration();

    if (!currentRegistration) {
        showToast(
            "Your current registration could not be found.",
            "error"
        );

        closeTransferModal();
        await loadRoster();
        return;
    }

    const confirmButton = $("confirmTransfer");

    transferring = true;

    if (confirmButton) {
        confirmButton.disabled = true;
        confirmButton.textContent = "TRANSFERRING...";
    }

    render();

    try {

        const isAdmin = currentUser.role === true;

        const { data, error } = await supabaseClient.rpc(
            "transfer_roster_registration",
            {
                p_member_token: isAdmin
                    ? null
                    : sessionStorage.getItem("memberToken"),

                p_admin_ign: isAdmin
                    ? currentUser.ign
                    : null,

                p_admin_token: isAdmin
                    ? sessionStorage.getItem("adminToken")
                    : null,

                p_target_slot_id: target.id
            }
        );

        if (error) throw error;

        if (!data?.success) {
            throw new Error(
                data?.message || "Transfer failed."
            );
        }

        $("transferModal")?.classList.remove("show");
        pendingTransferTarget = null;

        showToast(
            `Successfully transferred to Party ${target.party}, Slot ${target.slot}.`,
            "success"
        );

        await loadRoster();

    } catch (error) {

        console.error("TRANSFER ERROR:", error);

        showToast(
            error.message || "Unable to transfer registration.",
            "error"
        );

        await loadRoster();

    } finally {

        transferring = false;

        if (confirmButton) {
            confirmButton.disabled = false;
            confirmButton.textContent = "CONFIRM TRANSFER";
        }

        render();
    }
}


// ==========================================
// MODAL AND FILTER EVENT LISTENERS
// ==========================================

$("closeTransfer")?.addEventListener(
    "click",
    closeTransferModal
);

$("cancelTransfer")?.addEventListener(
    "click",
    closeTransferModal
);

$("confirmTransfer")?.addEventListener(
    "click",
    confirmTransfer
);

$("transferModal")?.addEventListener("click", event => {
    if (event.target === $("transferModal")) {
        closeTransferModal();
    }
});

// Close transfer modal using Escape key
document.addEventListener("keydown", event => {
    if (
        event.key === "Escape" &&
        $("transferModal")?.classList.contains("show")
    ) {
        closeTransferModal();
    }
});
$("roleFilter")?.addEventListener(
    "change",
    render
);

$("statusFilter")?.addEventListener(
    "change",
    render
);

$("search")?.addEventListener(
    "input",
    render
);

$("cancelRegister")?.addEventListener(
    "click",
    closeRegister
);

$("confirmRegister")?.addEventListener(
    "click",
    submitIGN
);

$("cancelRemove")?.addEventListener(
    "click",
    closeRemoveModal
);

$("confirmRemove")?.addEventListener(
    "click",
    confirmAdminRemoval
);

$("registerModal")?.addEventListener("click", event => {

    if (event.target === $("registerModal")) {
        closeRegister();
    }

});

$("removeModal")?.addEventListener("click", event => {

    if (event.target === $("removeModal")) {
        closeRemoveModal();
    }

});
// end modal and filter event listeners
// ==========================================
// ADMIN / CALLER BUTTON VISIBILITY
// ==========================================

// Remove All button — ADMIN ONLY
const removeAllButton = $("removeAllRegistrationsButton");

if (removeAllButton) {
    removeAllButton.style.display =
        currentUser?.role === true ? "" : "none";
}

// Comp Management — CALLERS ONLY
// ==========================================
// COMP MANAGEMENT — CALLERS ONLY
// ==========================================

const callerActions = $("callerActions");
const compManagementBtn = $("compManagementBtn");

const isCaller = currentUser?.is_caller === true;

if (callerActions) {
    callerActions.hidden = !isCaller;

    callerActions.style.setProperty(
        "display",
        isCaller ? "flex" : "none",
        "important"
    );
}

if (compManagementBtn) {
    compManagementBtn.disabled = !isCaller;

    compManagementBtn.addEventListener("click", () => {
        if (!isCaller) return;

        window.location.href = "caller.html";
    });
}

console.log("CALLER PERMISSION CHECK:", {
    ign: currentUser?.ign,
    is_caller: currentUser?.is_caller,
    visible: isCaller,
    buttonFound: !!compManagementBtn
});

// ==========================================
// ACTIVITIES COUNTER
// ==========================================

async function updateActivitiesCount() {

    const countElement = $("activitiesCount");

    const activitiesButton = $("activitiesPageBtn");

    if (!countElement || !activitiesButton) return;

    try {

        const { count, error } = await supabaseClient
            .from("activities")
            .select("id", {
                count: "exact",
                head: true
            })
            .neq("activity_type", "COMPOSITION");

        if (error) throw error;

        const total = count || 0;

        countElement.textContent =
            total > 99 ? "99+" : total;

        activitiesButton.classList.toggle(
            "has-activities",
            total > 0
        );

    } catch (error) {

        console.error(
            "ACTIVITY COUNT ERROR:",
            error
        );

        countElement.textContent = "";

        activitiesButton.classList.remove(
            "has-activities"
        );
    }
}

// ==========================================
// SUPABASE REALTIME
// ==========================================

let cdgRealtimeChannel = null;
let realtimeRefreshTimer = null;
let realtimeCountTimer = null;

function scheduleRealtimeRefresh() {

    clearTimeout(realtimeRefreshTimer);

    realtimeRefreshTimer = setTimeout(async () => {

        if (document.hidden) return;

        console.log(
            "REALTIME: Refreshing called composition..."
        );

        await loadRoster();

    }, 250);
}

function scheduleActivityCountRefresh() {

    clearTimeout(realtimeCountTimer);

    realtimeCountTimer = setTimeout(() => {

        if (!document.hidden) {
            updateActivitiesCount();
        }

    }, 250);
}

function startCDGRealtime() {

    if (cdgRealtimeChannel) {
        supabaseClient.removeChannel(
            cdgRealtimeChannel
        );

        cdgRealtimeChannel = null;
    }

    cdgRealtimeChannel = supabaseClient
        .channel("cdg-live-updates")

        // Activities
        .on(
            "postgres_changes",
            {
                event: "*",
                schema: "public",
                table: "activities"
            },
            payload => {

                console.log(
                    "REALTIME ACTIVITIES:",
                    payload.eventType
                );

                scheduleActivityCountRefresh();
                scheduleRealtimeRefresh();
            }
        )

        // Activity parties
        .on(
            "postgres_changes",
            {
                event: "*",
                schema: "public",
                table: "activity_parties"
            },
            payload => {

                console.log(
                    "REALTIME PARTIES:",
                    payload.eventType
                );

                scheduleRealtimeRefresh();
            }
        )

        // Roster slots
        .on(
            "postgres_changes",
            {
                event: "*",
                schema: "public",
                table: "activity_roster_slots"
            },
            payload => {

                console.log(
                    "REALTIME ROSTER SLOTS:",
                    payload.eventType
                );

                scheduleRealtimeRefresh();
            }
        )

        // Registrations
        .on(
            "postgres_changes",
            {
                event: "*",
                schema: "public",
                table: "activity_members"
            },
            payload => {

                console.log(
                    "REALTIME MEMBERS:",
                    payload.eventType
                );

                scheduleRealtimeRefresh();
            }
        )

        .subscribe(status => {

            console.log(
                "CDG REALTIME STATUS:",
                status
            );

            if (status === "SUBSCRIBED") {

                console.log(
                    "CDG REALTIME CONNECTED"
                );

            } else if (
                status === "CHANNEL_ERROR" ||
                status === "TIMED_OUT" ||
                status === "CLOSED"
            ) {

                console.error(
                    "CDG REALTIME CONNECTION ISSUE:",
                    status
                );

            }

        });
}

// ==========================================
// FALLBACK WHEN RETURNING TO PAGE
// ==========================================

document.addEventListener(
    "visibilitychange",
    () => {

        if (!document.hidden) {
            loadRoster();
            loadAvailability();
            updateActivitiesCount();
        }

    }
);

window.addEventListener("focus", () => {

    loadRoster();
    updateActivitiesCount();

});

// ==========================================
// INITIALIZE PAGE
// ==========================================

async function initializeCDGPage() {

    console.log("INITIALIZING CDG ROSTER...");

    populateRoles();

    // Initial data
    await Promise.all([
        loadRoster(),
        loadAvailability(),
        updateActivitiesCount()
    ]);

    // One Realtime channel only
    startCDGRealtime();

    console.log("CDG PAGE INITIALIZED");
}
// ==========================================
// PROFILE MANAGEMENT
// ==========================================

// ==========================================
// PROFILE MANAGEMENT
// ==========================================

function openProfile() {

    const modal = $("profileModal");

    if (!modal) {
        console.error("PROFILE MODAL NOT FOUND");
        return;
    }

    const registration = getMyRegistration();

    $("profileIGN").textContent = currentUser.ign;

    $("profileRole").textContent =
        currentUser.role === true ? "ADMIN" : "MEMBER";

    $("profileRegisteredAs").textContent =
        registration
            ? registration.weapon || registration.role || "Not specified"
            : "Not registered";

    modal.classList.add("show");
}

function closeProfile() {
    $("profileModal")?.classList.remove("show");
}

$("openProfile")?.addEventListener("click", openProfile);

$("closeProfile")?.addEventListener("click", closeProfile);

$("profileDone")?.addEventListener("click", closeProfile);

$("profileModal")?.addEventListener("click", event => {
    if (event.target === $("profileModal")) {
        closeProfile();
    }
});

// ==========================================
// CHANGE PASSWORD MODAL
// ==========================================

const changePasswordModal =
    document.getElementById("changePasswordModal");

const changePasswordForm =
    document.getElementById("changePasswordForm");

const changePasswordFeedback =
    document.getElementById("changePasswordFeedback");

const saveNewPassword =
    document.getElementById("saveNewPassword");

function openChangePasswordModal() {
    document.getElementById("profileModal")
        ?.classList.remove("show");

    changePasswordForm?.reset();

    changePasswordFeedback.textContent = "";
    changePasswordFeedback.className = "feedback";

    changePasswordModal?.classList.add("show");
}

function closeChangePasswordModal() {
    changePasswordModal?.classList.remove("show");
    changePasswordForm?.reset();
}

document.getElementById("changePasswordBtn")
    ?.addEventListener("click", openChangePasswordModal);

document.getElementById("closeChangePassword")
    ?.addEventListener("click", closeChangePasswordModal);

document.getElementById("cancelChangePassword")
    ?.addEventListener("click", closeChangePasswordModal);

changePasswordModal?.addEventListener("click", event => {
    if (event.target === changePasswordModal) {
        closeChangePasswordModal();
    }
});

// ==========================================
// SUBMIT PASSWORD CHANGE
// ==========================================

changePasswordForm?.addEventListener("submit", async event => {
    event.preventDefault();

    const currentPassword =
        document.getElementById("currentPassword").value;

    const newPassword =
        document.getElementById("newPassword").value;

    const confirmPassword =
        document.getElementById("confirmNewPassword").value;

    const profile = JSON.parse(
        sessionStorage.getItem("currentProfile") || "null"
    );

    if (!profile?.ign) {
        changePasswordFeedback.textContent =
            "Your session has expired. Please log in again.";

        changePasswordFeedback.className = "feedback error";
        return;
    }

    if (newPassword.length < 8) {
        changePasswordFeedback.textContent =
            "Password must contain at least 8 characters.";

        changePasswordFeedback.className = "feedback error";
        return;
    }

    if (newPassword !== confirmPassword) {
        changePasswordFeedback.textContent =
            "New passwords do not match.";

        changePasswordFeedback.className = "feedback error";
        return;
    }

    if (currentPassword === newPassword) {
        changePasswordFeedback.textContent =
            "New password must be different from your current password.";

        changePasswordFeedback.className = "feedback error";
        return;
    }

    saveNewPassword.disabled = true;
    saveNewPassword.textContent = "UPDATING...";

    changePasswordFeedback.textContent = "";

    try {
        const { data, error } = await supabaseClient.rpc(
            "change_own_password",
            {
                p_ign: profile.ign,
                p_current_password: currentPassword,
                p_new_password: newPassword
            }
        );

        if (error) throw error;

        if (!data?.success) {
            throw new Error(
                data?.message || "Unable to update password."
            );
        }

        changePasswordFeedback.textContent =
            "Password updated successfully!";

        changePasswordFeedback.className =
            "feedback success";

        changePasswordForm.reset();

        // Clear the forced password-change flag, if present.
        sessionStorage.removeItem("mustChangePassword");

        saveNewPassword.textContent = "UPDATED";

        setTimeout(() => {
            closeChangePasswordModal();

            saveNewPassword.disabled = false;
            saveNewPassword.textContent = "UPDATE PASSWORD";
        }, 1200);

    } catch (error) {
        console.error("Change password error:", error);

        changePasswordFeedback.textContent =
            error.message || "Failed to update password.";

        changePasswordFeedback.className =
            "feedback error";

        saveNewPassword.disabled = false;
        saveNewPassword.textContent = "UPDATE PASSWORD";
    }
});

function closeProfile() {
    $("profileModal")?.classList.remove("show");
}

$("openProfile")?.addEventListener(
    "click",
    openProfile
);

$("closeProfile")?.addEventListener(
    "click",
    closeProfile
);

$("profileDone")?.addEventListener(
    "click",
    closeProfile
);

$("profileModal")?.addEventListener(
    "click",
    event => {
        if (event.target === $("profileModal")) {
            closeProfile();
        }
    }
);


initializeCDGPage();
