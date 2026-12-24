let sharedRealtimeChannel = null;
let sharedRefreshTimer = null;
let sharedIsLoading = false;
let sharedRefreshQueued = false;
let sharedSubscribedActivityId = null;
let sharedSubscriptionPromise = null;
const shared$ = id => document.getElementById(id);
let selectedSharedSlot = null;
let currentSharedActivity = null;
let sharedGlobalRegistrationAvailable = false;
function isSharedActivityOpen() {
    return String(currentSharedActivity?.status || "")
        .trim()
        .toUpperCase() === "OPEN";
}
function isSharedRegistrationOpen() {
    return (
        isSharedActivityOpen() &&
        sharedGlobalRegistrationAvailable === true
    );
}
async function loadSharedGlobalAvailability() {
    const { data, error } = await supabaseClient.rpc(
        "get_registration_availability"
    );

    if (error) {
        console.error("GLOBAL AVAILABILITY ERROR:", error);
        sharedGlobalRegistrationAvailable = false;
        return;
    }

    sharedGlobalRegistrationAvailable = data === true;

    console.log(
        "SHARED GLOBAL REGISTRATION:",
        sharedGlobalRegistrationAvailable
    );
}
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
async function subscribeSharedActivity(activityId) {
    const normalizedId = Number(activityId);

    if (!normalizedId) {
        console.error("Invalid activity ID for Realtime.");
        return;
    }

    // Avoid creating duplicate subscriptions.
    if (
        sharedRealtimeChannel &&
        sharedSubscribedActivityId === normalizedId
    ) {
        console.log(
            "Already subscribed to activity:",
            normalizedId
        );
        return;
    }

    // Prevent simultaneous subscription attempts.
    if (sharedSubscriptionPromise) {
        await sharedSubscriptionPromise;
    }

    sharedSubscriptionPromise = (async () => {
        if (sharedRealtimeChannel) {
            console.log("Removing previous Realtime channel.");

            await supabaseClient.removeChannel(
                sharedRealtimeChannel
            );

            sharedRealtimeChannel = null;
            sharedSubscribedActivityId = null;
        }

        const channelName =
            `shared-activity-${normalizedId}-${Date.now()}`;

        console.log("Creating Realtime channel:", channelName);

        const channel = supabaseClient.channel(channelName);

        // ==========================================
        // GLOBAL REGISTRATION AVAILABILITY
        // ==========================================

        channel.on(
            "postgres_changes",
            {
                event: "UPDATE",
                schema: "public",
                table: "active"
            },
            async payload => {
                console.log(
                    "GLOBAL REGISTRATION EVENT RECEIVED:",
                    payload
                );

                await refreshSharedActivity();
            }
        );

        // ==========================================
        // ACTIVITY DETAILS
        // ==========================================

        channel.on(
            "postgres_changes",
            {
                event: "*",
                schema: "public",
                table: "activities",
                filter: `id=eq.${normalizedId}`
            },
            payload => {
                console.log("ACTIVITY EVENT:", payload);
                handleSharedRealtimeChange(payload);
            }
        );

        // ==========================================
        // PARTIES
        // ==========================================

        channel.on(
            "postgres_changes",
            {
                event: "*",
                schema: "public",
                table: "activity_parties",
                filter: `activity_id=eq.${normalizedId}`
            },
            payload => {
                console.log("PARTY EVENT:", payload);
                handleSharedRealtimeChange(payload);
            }
        );

        // ==========================================
        // ROSTER SLOTS
        // ==========================================

        channel.on(
            "postgres_changes",
            {
                event: "*",
                schema: "public",
                table: "activity_roster_slots",
                filter: `activity_id=eq.${normalizedId}`
            },
            payload => {
                console.log("ROSTER SLOT EVENT:", payload);
                handleSharedRealtimeChange(payload);
            }
        );

        // ==========================================
        // REGISTRATIONS
        // ==========================================

        channel.on(
            "postgres_changes",
            {
                event: "*",
                schema: "public",
                table: "activity_members"
            },
            payload => {
                console.log("MEMBER EVENT:", payload);
                handleSharedRealtimeChange(payload);
            }
        );

        sharedRealtimeChannel = channel;
        sharedSubscribedActivityId = normalizedId;

        channel.subscribe((status, err) => {
            console.log(
                "SHARED REALTIME STATUS:",
                status
            );

            if (err) {
                console.error(
                    "SHARED REALTIME ERROR:",
                    err
                );
            }

            if (status === "SUBSCRIBED") {
                console.log(
                    "REALTIME CONNECTED:",
                    normalizedId
                );
            }

            if (
                status === "CHANNEL_ERROR" ||
                status === "TIMED_OUT" ||
                status === "CLOSED"
            ) {
                console.error(
                    "REALTIME CONNECTION PROBLEM:",
                    status,
                    err || ""
                );
            }
        });
    })();

    try {
        await sharedSubscriptionPromise;
    } finally {
        sharedSubscriptionPromise = null;
    }
}
async function refreshSharedActivity() {
    if (sharedIsLoading) {
        sharedRefreshQueued = true;
        return;
    }

    sharedIsLoading = true;

    try {
        await loadSharedActivity(true);
    } finally {
        sharedIsLoading = false;

        if (sharedRefreshQueued) {
            sharedRefreshQueued = false;

            setTimeout(() => {
                refreshSharedActivity();
            }, 100);
        }
    }
}
function handleSharedRealtimeChange(payload) {
    console.log(
        "SHARED ACTIVITY DATABASE CHANGE:",
        payload
    );

    clearTimeout(sharedRefreshTimer);

    sharedRefreshTimer = setTimeout(() => {
        refreshSharedActivity();
    }, 300);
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

let cdgConfirmResolver = null;

function showCDGConfirm({
    title = "Confirm Action",
    message = "Are you sure you want to continue?",
    confirmText = "CONFIRM",
    cancelText = "GO BACK",
    icon = "!",
    danger = false
} = {}) {
    const modal = shared$("cdgConfirmModal");
    const accept = shared$("cdgConfirmAccept");
    const cancel = shared$("cdgConfirmCancel");

    if (!modal || !accept || !cancel) {
        return Promise.resolve(
            window.confirm(message)
        );
    }

    if (cdgConfirmResolver) {
        cdgConfirmResolver(false);
        cdgConfirmResolver = null;
    }

    shared$("cdgConfirmTitle").textContent = title;
    shared$("cdgConfirmMessage").textContent = message;
    shared$("cdgConfirmIcon").textContent = icon;

    accept.textContent = confirmText;
    cancel.textContent = cancelText;

    accept.style.background = danger
        ? "linear-gradient(135deg, #ef4444, #991b1b)"
        : "";

    accept.style.color = danger ? "#fff" : "";

    modal.classList.add("show");

    return new Promise(resolve => {
        cdgConfirmResolver = resolve;

        const finish = result => {
            if (!cdgConfirmResolver) return;

            const resolver = cdgConfirmResolver;
            cdgConfirmResolver = null;

            modal.classList.remove("show");

            accept.disabled = false;
            cancel.disabled = false;

            accept.onclick = null;
            cancel.onclick = null;

            resolver(result);
        };

        accept.onclick = () => finish(true);
        cancel.onclick = () => finish(false);

        modal.onclick = event => {
            if (event.target === modal) {
                finish(false);
            }
        };
    });
}

function showCDGToast(message, type = "success") {
    const container = shared$("cdgToastContainer");
    if (!container) return;

    const icons = {
        success: "✓",
        error: "!",
        warning: "!",
        info: "i"
    };

    const toast = document.createElement("div");
    toast.className = `cdg-toast ${type}`;

    const icon = document.createElement("span");
    icon.className = "cdg-toast-icon";
    icon.textContent = icons[type] || "i";

    const text = document.createElement("span");
    text.textContent = message;

    toast.append(icon, text);
    container.appendChild(toast);

    requestAnimationFrame(() => {
        toast.classList.add("show");
    });

    setTimeout(() => {
        toast.classList.remove("show");

        setTimeout(() => toast.remove(), 300);
    }, 3500);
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
                    ? `
                <span class="shared-my-slot">YOUR SLOT</span>
                <button
                    type="button"
                    class="btn shared-cancel-btn"
                    onclick="cancelSharedRegistration(${Number(registration.id)})">
                    CANCEL
                </button>
            `
                    : ""}
    `;
        } else if (isSharedRegistrationOpen()) {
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
            registrationHTML = `
        <span class="shared-registration-closed">
            REGISTRATION CLOSED
        </span>
    `;
        }

        const slotStatus = registration
            ? "REGISTERED"
            : isSharedRegistrationOpen()
                ? "AVAILABLE"
                : "CLOSED";

        return `
            <tr data-slot-status="${slotStatus}">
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
function filterSharedSlots() {
    const filter = shared$("sharedSlotFilter")?.value || "ALL";
    const selectedRole = shared$("sharedRoleFilter")?.value || "ALL";

    const searchTerm = (
        shared$("sharedActivitySearch")?.value || ""
    ).trim().toLowerCase();

    document.querySelectorAll(
        ".shared-table tbody tr[data-slot-status]"
    ).forEach(row => {

        const status = row.dataset.slotStatus;

        // ROLE is the third table column
        const rowRole = (row.cells[2]?.textContent || "")
            .trim()
            .toLowerCase();

        const normalizedSelectedRole = selectedRole
            .trim()
            .toLowerCase();

        const rowText = row.textContent.toLowerCase();

        const matchesStatus =
            filter === "ALL" || status === filter;

        const matchesRole =
            selectedRole === "ALL" ||
            rowRole === normalizedSelectedRole;

        const matchesSearch =
            !searchTerm || rowText.includes(searchTerm);

        row.hidden = !(
            matchesStatus &&
            matchesRole &&
            matchesSearch
        );
    });
}
function populateSharedRoleFilter() {
    const roleFilter = shared$("sharedRoleFilter");

    if (!roleFilter) {
        console.error("sharedRoleFilter element not found.");
        return;
    }

    const currentValue = roleFilter.value || "ALL";

    const roles = [
        ...new Set(
            (currentSharedActivity?.parties || [])
                .flatMap(party => party.slots || [])
                .map(slot => String(slot.role || "").trim())
                .filter(role => role !== "")
        )
    ].sort((a, b) => a.localeCompare(b));

    roleFilter.innerHTML = `
        <option value="ALL">ALL ROLES</option>
        ${roles.map(role => `
            <option value="${escapeSharedHTML(role)}">
                ${escapeSharedHTML(role.toUpperCase())}
            </option>
        `).join("")}
    `;

    // Restore selection after realtime refresh
    roleFilter.value = roles.some(
        role => role.toLowerCase() === currentValue.toLowerCase()
    )
        ? roles.find(
            role => role.toLowerCase() === currentValue.toLowerCase()
        )
        : "ALL";

    console.log("Available shared roles:", roles);
}
function openSharedRegister(slotId) {
    if (!isSharedRegistrationOpen()) {
        showCDGToast(
            "Registration is currently closed for this activity.",
            "warning"
        );
        return;
    }

    const alreadyRegistered = (
        currentSharedActivity?.parties || []
    ).some(party =>
        (party.slots || []).some(slot =>
            String(slot.registration?.player_ign || "").toLowerCase() ===
            String(sharedCurrentUser?.ign || "").toLowerCase()
        )
    );

    if (alreadyRegistered) {
        showCDGToast(
            "You are already registered in this composition.",
            "warning"
        );
        return;
    }

    const slot = (currentSharedActivity?.parties || [])
        .flatMap(party => party.slots || [])
        .find(slot => Number(slot.id) === Number(slotId));

    if (!slot || slot.registration) {
        showCDGToast(
            "This slot is no longer available.",
            "error"
        );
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

async function cancelSharedRegistration(memberId) {
    if (!memberId || !Number.isFinite(Number(memberId))) {
        showCDGToast("Invalid registration ID.", "error");
        return;
    }

    const confirmed = await showCDGConfirm({
        title: "Cancel Registration?",
        message: "Are you sure you want to leave this composition? Your slot will become available to other players.",
        confirmText: "CANCEL REGISTRATION",
        cancelText: "KEEP MY SLOT",
        icon: "!",
        danger: true
    });

    if (!confirmed) return;

    try {
        const isAdmin = sharedCurrentUser.role === true;

        const { data, error } = await supabaseClient.rpc(
            "activity_cancel_registration",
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

                p_member_id: Number(memberId)
            }
        );

        if (error) throw error;

        if (!data?.success) {
            throw new Error(
                data?.message || "Unable to cancel registration."
            );
        }

        showCDGToast(
            "Your registration has been cancelled successfully.",
            "success"
        );

        await loadSharedActivity();

    } catch (error) {
        console.error("Cancel registration error:", error);

        showCDGToast(
            error.message || "Failed to cancel registration.",
            "error"
        );
    }
}

function closeSharedRegister() {
    shared$("registerModal").classList.remove("show");
    selectedSharedSlot = null;
}

async function submitSharedRegistration() {
    if (!selectedSharedSlot || !sharedCurrentUser?.ign) {
        return;
    }

    if (!isSharedRegistrationOpen()) {
        showCDGToast(
            "Registration is closed. You cannot register for this activity.",
            "warning"
        );

        closeSharedRegister();
        await loadSharedActivity();
        return;
    }

    const button = shared$("confirmRegister");
    button.disabled = true;
    button.textContent = "REGISTERING...";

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

        closeSharedRegister();

        showCDGToast(
            "Registration successful!",
            "success"
        );

        await loadSharedActivity();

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
    if (!isSharedRegistrationOpen()) {
        showCDGToast(
            "Transfers are currently disabled because registration is closed.",
            "warning"
        );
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
    if (!isSharedRegistrationOpen()) {
        showCDGToast(
            "Registration is closed. Transfers are disabled.",
            "warning"
        );

        closeSharedTransfer();
        await loadSharedActivity();
        return;
    }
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

async function loadSharedActivity(isRealtimeRefresh = false) {
    filterSharedSlots();
    await loadSharedGlobalAvailability();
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

            status: String(activity?.status || "")
                .trim()
                .toUpperCase(),

            registration_status: String(
                activity?.registration_status || ""
            ).trim().toUpperCase(),

            parties
        };
        console.log("ACTIVITY ID:", activity.id);
        console.log("ACTIVITY STATUS:", activity.status);
        console.log("REGISTRATION STATUS FROM RPC:", activity.registration_status);
        console.log("NORMALIZED REGISTRATION STATUS:", currentSharedActivity.registration_status);
        console.log("IS ACTIVITY OPEN:", isSharedActivityOpen());
        console.log("IS REGISTRATION OPEN:", isSharedRegistrationOpen());
        console.log("Shared activity status:", currentSharedActivity.status);
        console.log("FULL ACTIVITY RESPONSE:", data.activity);
        console.log("STATUS CHECK:", isSharedActivityOpen());
        // Subscribe only once per activity.
        if (
            !sharedRealtimeChannel ||
            sharedSubscribedActivityId !== Number(activity.id)
        ) {
            await subscribeSharedActivity(activity.id);
        }

        shared$("activityName").textContent =
            activity.activity_name;

        shared$("activityDescription").textContent =
            activity.description || "";

        shared$("activityMeta").textContent =
            `HOST: ${activity.host_ign} | ` +
            `ACTIVITY: ${activity.status} | ` +
            `REGISTRATION: ${currentSharedActivity.registration_status}`;

        // Display scheduled date and time
        renderActivitySchedule(activity);

        shared$("sharedParty1").innerHTML =
            parties[0] ? renderSharedParty(parties[0]) : "";

        shared$("sharedParty2").innerHTML =
            parties[1] ? renderSharedParty(parties[1]) : "";

        shared$("sharedParties").hidden = false;

        // Refresh available roles and reapply all filters
        populateSharedRoleFilter();
        filterSharedSlots();

        shared$("activityFeedback").textContent =
            isRealtimeRefresh
                ? "Live updates synchronized."
                : "Composition loaded successfully.";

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

    // Slot filter
    const sharedSlotFilter = shared$("sharedSlotFilter");

    if (sharedSlotFilter) {
        sharedSlotFilter.addEventListener(
            "change",
            filterSharedSlots
        );
    } else {
        console.error("Slot filter dropdown is missing from HTML.");
    }

    // Role filter
    const sharedRoleFilter = shared$("sharedRoleFilter");

    if (sharedRoleFilter) {
        sharedRoleFilter.addEventListener(
            "change",
            filterSharedSlots
        );
    } else {
        console.error("Role filter dropdown is missing from HTML.");
    }

    // Search input
    const sharedSearch = shared$("sharedActivitySearch");
    const clearSharedSearch = shared$("clearSharedSearch");

    if (sharedSearch) {
        sharedSearch.addEventListener("input", filterSharedSlots);
    }

    // Clear search
    if (clearSharedSearch) {
        clearSharedSearch.addEventListener("click", () => {
            if (!sharedSearch) return;

            sharedSearch.value = "";
            sharedSearch.focus();

            filterSharedSlots();
        });
    }

    loadSharedActivity();
});

function renderActivitySchedule(activity) {
    const schedule = document.getElementById("activitySchedule");
    const dateElement = document.getElementById("activityScheduleDate");
    const timeElement = document.getElementById("activityScheduleTime");

    if (!schedule || !dateElement || !timeElement) return;

    if (!activity?.scheduled_at) {
        schedule.hidden = true;
        return;
    }

    const scheduledDate = new Date(activity.scheduled_at);

    if (Number.isNaN(scheduledDate.getTime())) {
        schedule.hidden = true;
        return;
    }

    dateElement.textContent = scheduledDate.toLocaleDateString("en-US", {
        timeZone: "UTC",
        month: "long",
        day: "numeric",
        year: "numeric"
    });

    timeElement.textContent = scheduledDate.toLocaleTimeString("en-US", {
        timeZone: "UTC",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23"
    }) + " UTC";

    schedule.hidden = false;
}
