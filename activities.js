let activities = [];
let parties = [];
let rosterSlots = [];
let activityMembers = [];
let currentFilter = "ALL";
let activityRealtimeChannel = null;
let activityRefreshTimer = null;
let editingActivityId = null;
let editDraftParties = [];
const $ = id => document.getElementById(id);
const timeInput = document.getElementById("newActivityTime");
const datePicker = $("newActivityDatePicker");
const dateDisplay = $("newActivityDateDisplay");
const editDatePicker = $("editActivityDatePicker");
const editDateDisplay = $("editActivityDateDisplay");

if (editDatePicker && editDateDisplay) {
    editDatePicker.addEventListener("change", () => {
        if (!editDatePicker.value) {
            editDateDisplay.value = "";
            return;
        }

        const [year, month, day] = editDatePicker.value.split("-");
        editDateDisplay.value = `${month}/${day}/${String(year).slice(-2)}`;
    });
}

if (datePicker && dateDisplay) {
    datePicker.addEventListener("change", () => {
        if (!datePicker.value) {
            dateDisplay.value = "";
            return;
        }

        const [year, month, day] = datePicker.value.split("-");
        dateDisplay.value = `${month}/${day}/${year.slice(-2)}`;
    });
}
if (timeInput) {
    timeInput.addEventListener("input", () => {
        let value = timeInput.value.replace(/\D/g, "").slice(0, 4);

        if (value.length >= 3) {
            value = value.slice(0, 2) + ":" + value.slice(2);
        }

        timeInput.value = value;
    });
}
const editTimeInput = $("editActivityTime");

if (editTimeInput) {
    editTimeInput.addEventListener("input", () => {
        let value = editTimeInput.value.replace(/\D/g, "").slice(0, 4);

        if (value.length >= 3) {
            value = value.slice(0, 2) + ":" + value.slice(2);
        }

        editTimeInput.value = value;
    });
}
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function getProfile() {
    try {
        return JSON.parse(
            sessionStorage.getItem("currentProfile") || "null"
        );
    } catch {
        return null;
    }
}

function getAdminCredentials() {
    const profile = getProfile();
    const token = sessionStorage.getItem("adminToken");

    if (!profile || profile.role !== true || !token) {
        return null;
    }

    return {
        p_admin_ign: profile.ign,
        p_admin_token: token
    };
}

function showToast(message) {
    const toast = $("toast");

    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

function openModal(id) {
    const modal = $(id);
    if (modal) modal.style.display = "flex";
}

function closeModal(id) {
    const modal = $(id);
    if (modal) modal.style.display = "none";
}

function isHost() {
    return getProfile()?.role === true;
}


/* =========================================
   INITIALIZE PAGE
========================================= */

document.addEventListener("DOMContentLoaded", async () => {

    const profile = getProfile();

    if (!profile) {
        window.location.replace("/login");
        return;
    }
    if (sessionStorage.getItem("mustChangePassword") === "true") {
        window.location.replace("/change-password");
        return;
    }

    if (typeof supabaseClient === "undefined") {
        showToast("Supabase client not found.");
        console.error("supabaseClient is not defined.");
        return;
    }

    $("userBadge").textContent =
        `${profile.ign} | ${profile.role === true ? "HOST" : "MEMBER"}`;

    // Hide host-only controls from members
    document.querySelectorAll(".host-only").forEach(element => {
        element.style.display = isHost() ? "" : "none";
    });

    setupTabs();
    setupModals();
    setupButtons();

    await loadActivities();
    subscribeToActivityUpdates();
});


/* =========================================
   ACTIVITY TYPE FILTERS
========================================= */

function setupTabs() {
    document.querySelectorAll(".activity-tab").forEach(tab => {
        tab.addEventListener("click", () => {

            document.querySelectorAll(".activity-tab").forEach(item => {
                item.classList.remove("active");
            });

            tab.classList.add("active");

            currentFilter = tab.dataset.type;

            renderActivities();
        });
    });

    // ACTIVITY SEARCH
    const searchInput = $("activitySearch");
    const clearButton = $("clearActivitySearch");

    searchInput?.addEventListener("input", () => {
        renderActivities();
    });

    clearButton?.addEventListener("click", () => {
        if (!searchInput) return;

        searchInput.value = "";
        searchInput.focus();

        renderActivities();
    });
}


/* =========================================
   MODALS
========================================= */

function setupModals() {

    $("createActivityBtn")?.addEventListener("click", () => {
        openModal("createActivityModal");
    });

    document.querySelectorAll("[data-close]").forEach(button => {
        button.addEventListener("click", () => {
            closeModal(button.dataset.close);
        });
    });

    // Close modal when clicking outside its box
    document.querySelectorAll(".activity-modal").forEach(modal => {
        modal.addEventListener("click", event => {
            if (event.target === modal) {
                modal.style.display = "none";
            }
        });
    });
}

function setupButtons() {
    $("saveActivityBtn")?.addEventListener("click", createActivity);
    $("saveEditedActivityBtn")?.addEventListener(
        "click",
        saveEditedActivity
    );
    $("activityList")?.addEventListener("click", async event => {

        // REMOVE ACTIVITY
        const deleteButton = event.target.closest("[data-delete-activity]");

        if (deleteButton) {
            await removeHostedActivity(
                deleteButton.dataset.deleteActivity,
                deleteButton.dataset.activityName
            );
            return;
        }
        // TRANSFER REGISTRATION
        const transferButton = event.target.closest(
            "[data-transfer-registration]"
        );

        if (transferButton) {
            await openRegistrationTransfer(
                transferButton.dataset.transferRegistration,
                transferButton.dataset.transferActivity,
                transferButton.dataset.transferSlot
            );
            return;
        }
        // REMOVE PLAYER / CANCEL REGISTRATION  
        const removeRegistrationButton = event.target.closest(
            "[data-remove-registration]"
        );

        if (removeRegistrationButton) {
            await removeRosterRegistration(
                removeRegistrationButton.dataset.removeRegistration
            );
            return;
        }

        // REGISTER FOR SLOT
        const registerButton = event.target.closest("[data-register-slot]");

        if (registerButton) {
            registerButton.disabled = true;
            registerButton.textContent = "REGISTERING...";

            await registerRosterSlot(
                registerButton.dataset.registerSlot
            );

            return;
        }
        // EDIT ACTIVITY
        const editButton = event.target.closest("[data-edit-activity]");

        if (editButton) {
            await openActivityEditor(editButton.dataset.editActivity);
            return;
        }
    });
}



/* =========================================
   LOAD ACTIVITIES AND PARTIES
========================================= */

async function loadActivities() {
    const list = $("activityList");

    if (!list) return;

    list.innerHTML = `
        <div class="loading">Loading activities...</div>
    `;

    try {
        // Load activities, excluding compositions.
        const { data: activityData, error: activityError } =
            await supabaseClient
                .from("activities")
                .select("*")
                .neq("activity_type", "COMPOSITION")
                .order("created_at", { ascending: false });

        if (activityError) throw activityError;

        // Load parties.
        const { data: partyData, error: partyError } =
            await supabaseClient
                .from("activity_parties")
                .select("*")
                .order("created_at", { ascending: true });

        if (partyError) throw partyError;

        // Load roster slots.
        const { data: rosterData, error: rosterError } =
            await supabaseClient
                .from("activity_roster_slots")
                .select("*")
                .order("slot_number", { ascending: true });

        if (rosterError) throw rosterError;

        // Load registrations.
        const { data: memberData, error: memberError } =
            await supabaseClient
                .from("activity_members")
                .select("*")
                .order("joined_at", { ascending: true });

        if (memberError) throw memberError;

        activities = activityData || [];
        parties = partyData || [];
        rosterSlots = rosterData || [];
        activityMembers = memberData || [];

        updateStatistics();
        renderActivities();

    } catch (error) {
        console.error("Activity loading error:", error);

        list.innerHTML = `
            <div class="loading">
                Unable to load activities.<br>
                ${escapeHTML(error.message)}
            </div>
        `;
    }
}

function subscribeToActivityUpdates() {

    if (activityRealtimeChannel) {
        supabaseClient.removeChannel(activityRealtimeChannel);
    }

    const tables = [
        "activities",
        "activity_parties",
        "activity_roster_slots",
        "activity_members"
    ];

    activityRealtimeChannel = supabaseClient.channel(
        "cdg-activity-live-updates"
    );

    tables.forEach(table => {
        activityRealtimeChannel.on(
            "postgres_changes",
            {
                event: "*",
                schema: "public",
                table: table
            },
            payload => {
                console.log("RAW REALTIME EVENT:", table, payload);
                handleActivityRealtimeChange(table, payload);
            }
        );
    });

    activityRealtimeChannel.subscribe(status => {
        console.log("CDG Realtime:", status);
    });
}


async function handleActivityRealtimeChange(table, payload) {
    const eventType = payload.eventType;

    const collections = {
        activities: activities,
        activity_parties: parties,
        activity_roster_slots: rosterSlots,
        activity_members: activityMembers
    };

    const collection = collections[table];

    if (!collection) return;

    const record = eventType === "DELETE"
        ? payload.old
        : payload.new;
    // Never display shared compositions on the Activities page.
    if (
        table === "activities" &&
        eventType !== "DELETE" &&
        record?.activity_type === "COMPOSITION"
    ) {
        const existingIndex = activities.findIndex(
            item => String(item.id) === String(record.id)
        );

        if (existingIndex !== -1) {
            activities.splice(existingIndex, 1);
        }

        updateStatistics();
        renderActivities();
        return;
    }
    const recordId = record?.id;

    if (recordId == null) {
        console.warn("Realtime event has no ID:", table, payload);
        return;
    }

    const index = collection.findIndex(
        item => String(item.id) === String(recordId)
    );

    if (eventType === "DELETE") {
        if (index !== -1) {
            collection.splice(index, 1);
        }

        // Remove related local records when an activity is deleted.
        if (table === "activities") {
            parties = parties.filter(
                item => String(item.activity_id) !== String(recordId)
            );

            rosterSlots = rosterSlots.filter(
                item => String(item.activity_id) !== String(recordId)
            );

            activityMembers = activityMembers.filter(
                item => String(item.activity_id) !== String(recordId)
            );
        }

        // Remove related roster slots when a party is deleted.
        if (table === "activity_parties") {
            rosterSlots = rosterSlots.filter(
                item => String(item.party_id) !== String(recordId)
            );
        }
    } else {
        if (index === -1) {
            collection.push(record);
        } else {
            collection[index] = record;
        }
    }

    updateStatistics();
    renderActivities();

    console.log("Realtime received:", table, eventType, recordId);
}


/* =========================================
   STATISTICS
========================================= */

function updateStatistics() {

    $("totalActivities").textContent = activities.length;
    $("totalParties").textContent = parties.length;

    $("totalPlayers").textContent = "—";
}


function renderRosterSlot(slot) {
    const profile = getProfile();
    const currentIgn = String(profile?.ign || "").toLowerCase();

    const activeStatuses = ["PENDING", "APPROVED"];

    // Find the player registered in THIS slot.
    const registration = activityMembers.find(member =>
        String(member.slot_id) === String(slot.id) &&
        activeStatuses.includes(
            String(member.registration_status).toUpperCase()
        )
    );

    // Find the player's registration in THIS activity only.
    const myRegistration = activityMembers.find(member =>
        String(member.activity_id) === String(slot.activity_id) &&
        String(member.player_ign).toLowerCase() === currentIgn &&
        activeStatuses.includes(
            String(member.registration_status).toUpperCase()
        )
    );

    const activity = activities.find(item =>
        String(item.id) === String(slot.activity_id)
    );

    const isHost = profile?.role === true;
    const isMember = profile?.role === false;

    const isMyRegistration = registration &&
        String(registration.player_ign || "").trim().toLowerCase() ===
        currentIgn.trim();

    const isMyHostedActivity = activity &&
        String(activity.host_ign).toLowerCase() === currentIgn;

    const status = registration ? "REGISTERED" : "AVAILABLE";

    let actionHTML = "";

    if (registration) {

        // Your current slot: allow cancellation, but don't show transfer here.
        if (isMyRegistration) {
            actionHTML = `
            <button
                type="button"
                class="reject-roster-btn"
                data-remove-registration="${escapeHTML(registration.id)}">
                CANCEL REGISTRATION
            </button>
        `;
        }

        // Host can remove another player's registration in their own activity.
        else if (isHost && isMyHostedActivity) {
            actionHTML = `
            <button
                type="button"
                class="reject-roster-btn"
                data-remove-registration="${escapeHTML(registration.id)}">
                REMOVE
            </button>
        `;
        }

    } else if (myRegistration) {

        // Other available roles: transfer your existing registration here.
        actionHTML = `
        <button
            type="button"
            class="transfer-slot-btn"
            data-transfer-registration="${escapeHTML(myRegistration.id)}"
            data-transfer-activity="${escapeHTML(slot.activity_id)}"
            data-transfer-slot="${escapeHTML(slot.id)}">

            <span class="transfer-slot-icon">↗</span>
            <span>TRANSFER HERE</span>
        </button>
    `;

    } else if (isMember || isHost) {

        actionHTML = `
        <button
            type="button"
            class="register-roster-btn"
            data-register-slot="${escapeHTML(slot.id)}">
            REGISTER
        </button>
    `;
    }

    return `
        <div class="roster-slot">
            <div class="roster-slot-header">
                <strong>SLOT ${escapeHTML(slot.slot_number)}</strong>
                <span class="roster-role">
                    ${escapeHTML(slot.role || "UNASSIGNED")}
                </span>
            </div>

            <p class="roster-notes">
                ${escapeHTML(slot.notes || "")}
            </p>

            <div class="roster-equipment">
                <div>
                    <span>WEAPON</span>
                    <strong>${escapeHTML(slot.weapon || "—")}</strong>
                </div>
                <div>
                    <span>OFFHAND</span>
                    <strong>${escapeHTML(slot.offhand || "—")}</strong>
                </div>
                <div>
                    <span>HEAD</span>
                    <strong>${escapeHTML(slot.head || "—")}</strong>
                </div>
                <div>
                    <span>CHEST</span>
                    <strong>${escapeHTML(slot.chest || "—")}</strong>
                </div>
                <div>
                    <span>SHOES</span>
                    <strong>${escapeHTML(slot.shoes || "—")}</strong>
                </div>
            </div>

            <div class="roster-registration">
                <strong>PLAYER:</strong>

                <span class="registered-player-ign">
                    ${registration
            ? escapeHTML(registration.player_ign)
            : "No registered player"}
                </span>

                <span class="registration-status ${status.toLowerCase()}">
                    ${status}
                </span>

                ${actionHTML}
            </div>
        </div>
    `;
}



function renderActivities() {

    const list = $("activityList");

    // First filter by activity type
    let filtered = currentFilter === "ALL"
        ? [...activities]
        : activities.filter(activity =>
            activity.activity_type === currentFilter
        );

    // Then filter by search input
    const searchTerm = ($("activitySearch")?.value || "")
        .trim()
        .toLowerCase();

    if (searchTerm) {
        filtered = filtered.filter(activity => {

            const searchableText = [
                activity.activity_name,
                activity.activity_type,
                activity.host_ign,
                activity.description
            ].join(" ").toLowerCase();

            return searchableText.includes(searchTerm);
        });
    }

    if (!filtered.length) {
        list.innerHTML = `
            <div class="loading">
                No activities found.
            </div>
        `;
        return;
    }

    list.innerHTML = filtered.map(activity => {

        const activityParties = parties.filter(party =>
            String(party.activity_id) === String(activity.id)
        );

        return `
            <article class="activity-card">
<div class="activity-card-header">
    <div>
        <h2>${escapeHTML(activity.activity_name)}</h2>
    </div>

    <div class="activity-header-actions">
    ${isHost() &&
                String(activity.host_ign).toLowerCase() ===
                String(getProfile()?.ign || "").toLowerCase()
                ? `
            <button
                type="button"
                class="gold-btn"
                data-edit-activity="${escapeHTML(activity.id)}">
                EDIT ACTIVITY
            </button>

            <button
                type="button"
                class="reject-roster-btn remove-party-btn"
                data-delete-activity="${escapeHTML(activity.id)}"
                data-activity-name="${escapeHTML(activity.activity_name)}">
                REMOVE ACTIVITY
            </button>
        `
                : ""
            }
</div>
</div>

<div class="activity-details">

    <div class="activity-host-row">
        HOST:
        <strong class="activity-host-ign">
            ${escapeHTML(activity.host_ign)}
        </strong>
    </div>

    <div class="activity-schedule-row">
        SCHEDULE:
        ${activity.scheduled_at
                ? escapeHTML(
                    new Date(activity.scheduled_at).toLocaleString("en-US", {
                        month: "2-digit",
                        day: "2-digit",
                        year: "2-digit",
                        hour: "2-digit",
                        minute: "2-digit",
                        hourCycle: "h23"
                    })
                )
                : "Not scheduled"}
                UTC
    </div>

</div>

<div class="party-section">


                    ${activityParties.length
                ? activityParties.map(party => {

                    const partyRoster = rosterSlots
                        .filter(slot =>
                            String(slot.party_id) === String(party.id)
                        )
                        .sort((a, b) =>
                            Number(a.slot_number) - Number(b.slot_number)
                        );

                    return `
                                <div class="party-card">

                                    <div class="party-card-header">
    <strong>
        ${escapeHTML(party.party_name)}
    </strong>

    <span>
        Capacity: ${escapeHTML(party.max_members)}
        ${escapeHTML(party.status)}
    </span>

</div>

                                    ${partyRoster.length
                            ? `
                                            <div class="roster-container">


                                                <div class="roster-grid">

                                                    ${partyRoster.map(slot => renderRosterSlot(slot)).join("")}

                                                </div>
                                            </div>
                                        `
                            : `<p class="muted">No roster slots found for this party.</p>`
                        }

                                </div>
                            `;

                }).join("")
                : `<p class="muted">No parties created yet.</p>`
            }
                </div>
        

            </article>
        `;

    }).join("");

}


function showRegistrationConfirmation(slotId) {
    return new Promise(resolve => {
        document.getElementById("registrationConfirmModal")?.remove();

        const slot = rosterSlots.find(
            item => String(item.id) === String(slotId)
        );

        const activity = activities.find(
            item => String(item.id) === String(slot.activity_id)
        );

        if (!slot) {
            resolve(false);
            return;
        }

        const modal = document.createElement("div");

        modal.id = "registrationConfirmModal";
        modal.className = "registration-confirm-overlay";

        modal.innerHTML = `
            <div class="registration-confirm-box">

                <div class="registration-confirm-icon">
                    <span>⚔</span>
                </div>

                <h2>Confirm Registration</h2>

                <p class="registration-confirm-description">
                    Are you sure you want to register for this roster slot?
                </p>

                <div class="registration-confirm-details">

                    <div>
                        <span>HOST</span>
                        <strong style="color: #d4af37 !important;">
                            ${escapeHTML(activity?.host_ign || "Unknown")}
                        </strong>
                    </div>

                    <div>
                        <span>PLAYER</span>
                        <strong style="color: #60a5fa !important;">
                            ${escapeHTML(getProfile()?.ign || "Unknown")}
                        </strong>
                    </div>

                    <div>
                        <span>ROLE</span>
                        <strong>
                            ${escapeHTML(slot.role || "UNASSIGNED")}
                        </strong>
                    </div>

                    <div>
                        <span>WEAPON</span>
                        <strong>
                            ${escapeHTML(slot.weapon || "—")}
                        </strong>
                    </div>

                    <div>
                        <span>SLOT</span>
                        <strong>
                            ${escapeHTML(slot.slot_number)}
                        </strong>
                    </div>

                </div>

                <div class="registration-confirm-actions">
                    <button type="button" class="registration-cancel-btn">
                        CANCEL
                    </button>

                    <button type="button" class="registration-confirm-btn">
                        CONFIRM REGISTRATION
                    </button>
                </div>

            </div>
        `;

        document.body.appendChild(modal);

        const finish = confirmed => {
            modal.classList.add("closing");

            setTimeout(() => {
                modal.remove();
                resolve(confirmed);
            }, 150);
        };

        modal.querySelector(".registration-cancel-btn")
            .addEventListener("click", () => finish(false));

        modal.querySelector(".registration-confirm-btn")
            .addEventListener("click", () => finish(true));

        modal.addEventListener("click", event => {
            if (event.target === modal) {
                finish(false);
            }
        });
    });
}


async function registerRosterSlot(slotId) {
    const profile = getProfile();

    if (!profile || (profile.role !== true && profile.role !== false)) {
        showToast("Please log in first.");
        return;
    }

    const memberToken = profile.role === false
        ? sessionStorage.getItem("memberToken")
        : null;

    const adminCredentials = profile.role === true
        ? getAdminCredentials()
        : null;

    if (profile.role === false && !memberToken) {
        showToast("Member session expired. Please log in again.");
        window.location.replace("/login");
        return;
    }

    if (profile.role === true && !adminCredentials) {
        showToast("Admin session expired. Please log in again.");
        window.location.replace("/login");
        return;
    }

    const confirmed = await showRegistrationConfirmation(slotId);

    if (!confirmed) {
        return;
    }

    try {
        const { data, error } = await supabaseClient.rpc(
            "activity_register_roster_slot",
            {
                p_member_token: memberToken,
                p_admin_ign: adminCredentials?.p_admin_ign || null,
                p_admin_token: adminCredentials?.p_admin_token || null,
                p_slot_id: Number(slotId)
            }
        );

        if (error) throw error;

        if (!data?.success) {
            showToast(data?.message || "Registration failed.");
            return;
        }

        showToast("Registration successful!");

        await loadActivities();

    } catch (error) {
        console.error("Registration error:", error);
        showToast(error.message || "Unable to register.");
    }
}

async function removeRosterRegistration(memberId) {
    const profile = getProfile();

    if (!profile) {
        showToast("Please log in again.");
        return;
    }

    const isHost = profile.role === true;

    const confirmed = await showCDGConfirm({
        title: isHost ? "REMOVE PLAYER?" : "CANCEL REGISTRATION?",
        subtitle: isHost ? "Player Registration" : "Your Registration",
        message: isHost
            ? "Are you sure you want to remove this player from your activity? This action cannot be undone."
            : "Are you sure you want to cancel your registration for this activity?",
        confirmText: isHost ? "REMOVE PLAYER" : "CANCEL REGISTRATION"
    });

    if (!confirmed) return;

    const adminCredentials = isHost
        ? getAdminCredentials()
        : null;

    const memberToken = !isHost
        ? sessionStorage.getItem("memberToken")
        : null;

    if (isHost && !adminCredentials) {
        showToast("Host session expired. Please log in again.");
        return;
    }

    if (!isHost && !memberToken) {
        showToast("Member session expired. Please log in again.");
        return;
    }

    try {
        const { data, error } = await supabaseClient.rpc(
            "activity_cancel_registration",
            {
                p_member_token: memberToken,
                p_admin_ign: adminCredentials?.p_admin_ign || null,
                p_admin_token: adminCredentials?.p_admin_token || null,
                p_member_id: Number(memberId)
            }
        );

        if (error) throw error;

        if (!data?.success) {
            throw new Error(data?.message || "Unable to remove registration.");
        }

        showToast(
            isHost
                ? "Player removed from activity."
                : "Registration cancelled."
        );

        await loadActivities();

    } catch (error) {
        console.error("Registration removal error:", error);
        showToast(error.message || "Unable to remove registration.");
    }
}
async function openRegistrationTransfer(memberId, activityId, targetSlotId) {
    const profile = getProfile();

    if (!profile?.ign) {
        showToast("Please log in first.");
        return;
    }

    const currentIgn = String(profile.ign).trim().toLowerCase();

    // Find your existing registration.
    const currentRegistration = activityMembers.find(member =>
        String(member.id) === String(memberId) &&
        String(member.activity_id) === String(activityId) &&
        String(member.player_ign || "").trim().toLowerCase() === currentIgn &&
        ["PENDING", "APPROVED"].includes(
            String(member.registration_status).toUpperCase()
        )
    );

    if (!currentRegistration) {
        showToast("Your registration was not found. Please refresh.");
        return;
    }

    // Find the selected destination slot.
    const targetSlot = rosterSlots.find(slot =>
        String(slot.id) === String(targetSlotId) &&
        String(slot.activity_id) === String(activityId)
    );

    if (!targetSlot) {
        showToast("Selected roster slot was not found.");
        return;
    }

    // Make sure the destination is still available.
    const occupied = activityMembers.some(member =>
        String(member.slot_id) === String(targetSlot.id) &&
        ["PENDING", "APPROVED"].includes(
            String(member.registration_status).toUpperCase()
        )
    );

    if (occupied) {
        showToast("This roster slot is no longer available.");
        await loadActivities();
        return;
    }

    if (String(currentRegistration.slot_id) === String(targetSlot.id)) {
        showToast("You are already registered in this slot.");
        return;
    }

    const confirmed = await showCDGConfirm({
        title: "TRANSFER REGISTRATION?",
        subtitle: `SLOT ${targetSlot.slot_number}`,
        message: `Move your registration to ${targetSlot.role || "UNASSIGNED"}? Your current slot will become available.`,
        confirmText: "CONFIRM TRANSFER"
    });

    if (!confirmed) return;

    const isAdmin = profile.role === true;

    const memberToken = !isAdmin
        ? sessionStorage.getItem("memberToken")
        : null;

    const adminCredentials = isAdmin
        ? getAdminCredentials()
        : null;

    if (isAdmin && !adminCredentials) {
        showToast("Host session expired. Please log in again.");
        return;
    }

    if (!isAdmin && !memberToken) {
        showToast("Member session expired. Please log in again.");
        return;
    }

    try {
        const button = document.querySelector(
            `[data-transfer-slot="${CSS.escape(String(targetSlotId))}"]`
        );

        if (button) {
            button.disabled = true;
            button.innerHTML = "TRANSFERRING...";
        }

        const { data, error } = await supabaseClient.rpc(
            "transfer_roster_registration",
            {
                p_member_token: memberToken,
                p_admin_ign: adminCredentials?.p_admin_ign || null,
                p_admin_token: adminCredentials?.p_admin_token || null,
                p_target_slot_id: Number(targetSlot.id)
            }
        );

        if (error) throw error;

        if (!data?.success) {
            throw new Error(
                data?.message || "Unable to transfer registration."
            );
        }

        showToast(data.message || "Registration transferred successfully.");

        await loadActivities();

    } catch (error) {
        console.error("Transfer registration error:", error);
        showToast(error.message || "Transfer failed.");
        await loadActivities();
    }
}

async function removeHostedActivity(activityId, activityName) {
    const credentials = getAdminCredentials();

    if (!credentials) {
        showToast("Host session missing. Please log in again.");
        return;
    }

    const activity = activities.find(
        item => String(item.id) === String(activityId)
    );

    if (
        !activity ||
        String(activity.host_ign).toLowerCase() !==
        String(getProfile()?.ign || "").toLowerCase()
    ) {
        showToast("You can only remove your own activities.");
        return;
    }

    const confirmed = await showCDGConfirm({
        title: "REMOVE ACTIVITY?",
        subtitle: activityName,
        message: "This will permanently delete this activity, including all its parties, roster slots, and registrations.",
        confirmText: "REMOVE ACTIVITY"
    });

    if (!confirmed) return;

    try {
        const { data, error } = await supabaseClient.rpc(
            "activity_delete",
            {
                ...credentials,
                p_activity_id: Number(activityId)
            }
        );

        if (error) throw error;

        if (!data?.success) {
            throw new Error(
                data?.message || "Unable to remove activity."
            );
        }

        showToast(data.message || "Activity removed successfully.");

        await loadActivities();
        await loadActivityLogs();

    } catch (error) {
        console.error("Remove activity error:", error);
        showToast(error.message || "Failed to remove activity.");
    }
}


function showCDGConfirm({
    title = "ARE YOU SURE?",
    subtitle = "",
    message = "This action cannot be undone.",
    confirmText = "CONFIRM REMOVE"
} = {}) {
    return new Promise(resolve => {
        const modal = document.createElement("div");
        modal.className = "cdg-confirm-overlay";

        const panel = document.createElement("div");
        panel.className = "cdg-confirm-modal";

        panel.innerHTML = `
            <div class="cdg-confirm-icon">
                <span>!</span>
            </div>

            <div class="cdg-confirm-title"></div>
            <div class="cdg-confirm-subtitle"></div>

            <p class="cdg-confirm-message"></p>

            <div class="cdg-confirm-actions">
                <button class="cdg-confirm-cancel">
                    CANCEL
                </button>

                <button class="cdg-confirm-delete">
                    ${confirmText}
                </button>
            </div>
        `;

        panel.querySelector(".cdg-confirm-title").textContent = title;
        panel.querySelector(".cdg-confirm-subtitle").textContent = subtitle;
        panel.querySelector(".cdg-confirm-message").textContent = message;

        modal.appendChild(panel);
        document.body.appendChild(modal);

        const cancelButton = panel.querySelector(".cdg-confirm-cancel");
        const deleteButton = panel.querySelector(".cdg-confirm-delete");

        let finished = false;

        function close(result) {
            if (finished) return;
            finished = true;

            document.removeEventListener("keydown", handleKeydown);
            modal.classList.add("closing");

            setTimeout(() => {
                modal.remove();
                resolve(result);
            }, 180);
        }

        function handleKeydown(event) {
            if (event.key === "Escape") close(false);
        }

        cancelButton.addEventListener("click", () => close(false));
        deleteButton.addEventListener("click", () => close(true));

        modal.addEventListener("click", event => {
            if (event.target === modal) close(false);
        });

        document.addEventListener("keydown", handleKeydown);

        requestAnimationFrame(() => {
            modal.classList.add("show");
        });
    });
}

async function reviewRosterRegistration(memberId, decision) {
    const credentials = getAdminCredentials();

    if (!credentials) {
        showToast("Only hosts can review registrations.");
        return;
    }

    if (!["APPROVED", "REJECTED"].includes(decision)) {
        showToast("Invalid review decision.");
        return;
    }

    const confirmation = decision === "APPROVED"
        ? "Approve this member's registration?"
        : "Reject this member's registration?";

    if (!confirm(confirmation)) return;

    try {
        const { data, error } = await supabaseClient.rpc(
            "activity_review_member",
            {
                ...credentials,
                p_member_id: Number(memberId),
                p_decision: decision
            }
        );

        if (error) throw error;

        if (data && data.success === false) {
            throw new Error(data.message || "Review failed.");
        }

        showToast(
            decision === "APPROVED"
                ? "Registration approved."
                : "Registration rejected."
        );

        await loadActivities();
        await loadActivityLogs();

    } catch (error) {
        console.error("Registration review error:", error);
        showToast(error.message || "Unable to review registration.");
    }
}


/* =========================================
   EDIT ACTIVITY
========================================= */

function formatDateTimeLocal(value) {
    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "";

    const localDate = new Date(
        date.getTime() - date.getTimezoneOffset() * 60000
    );

    return localDate.toISOString().slice(0, 16);
}

function hasSlotRegistrations(slotId) {
    return activityMembers.some(member =>
        String(member.slot_id) === String(slotId)
    );
}

function hasPartyRegistrations(partyId) {
    return activityMembers.some(member =>
        String(member.party_id) === String(partyId)
    );
}

let editTempSlotCounter = 0;
async function openActivityEditor(activityId) {
    const credentials = getAdminCredentials();
    const profile = getProfile();
    if (!credentials) {
        showToast("Host session expired. Please log in again.");
        return;
    }

    const activity = activities.find(item =>
        String(item.id) === String(activityId)
    );

    if (
        !activity ||
        String(activity.host_ign).toLowerCase() !==
        String(profile?.ign || "").toLowerCase()
    ) {
        showToast("You can only edit your own activities.");
        return;
    }

    editingActivityId = Number(activityId);
    editTempSlotCounter = 0;
    // Copy existing parties and slots into an editable draft.
    editDraftParties = parties
        .filter(party =>
            String(party.activity_id) === String(activityId)
        )
        .map(party => ({
            id: Number(party.id),
            party_name: party.party_name,
            max_members: Number(party.max_members),
            slots: rosterSlots
                .filter(slot =>
                    String(slot.party_id) === String(party.id)
                )
                .sort((a, b) =>
                    Number(a.slot_number) - Number(b.slot_number)
                )
                .map(slot => ({
                    id: Number(slot.id),
                    slot_number: Number(slot.slot_number),
                    notes: slot.notes || "",
                    role: slot.role || "",
                    weapon: slot.weapon || "",
                    offhand: slot.offhand || "",
                    head: slot.head || "",
                    chest: slot.chest || "",
                    shoes: slot.shoes || ""
                }))
        }));

    $("editActivityType").value = activity.activity_type || "STATIC";
    $("editActivityDescription").value = activity.description || "";

    if (activity.scheduled_at) {
        const date = new Date(activity.scheduled_at);

        if (Number.isNaN(date.getTime())) {
            console.error("Invalid activity schedule:", activity.scheduled_at);
            $("editActivityDatePicker").value = "";
            $("editActivityDateDisplay").value = "";
            $("editActivityTime").value = "";
        } else {
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, "0");
            const day = String(date.getDate()).padStart(2, "0");

            const hours = String(date.getHours()).padStart(2, "0");
            const minutes = String(date.getMinutes()).padStart(2, "0");

            $("editActivityDatePicker").value =
                `${year}-${month}-${day}`;

            $("editActivityDateDisplay").value =
                `${month}/${day}/${String(year).slice(-2)}`;

            $("editActivityTime").value = `${hours}:${minutes}`;
        }
    } else {
        $("editActivityDatePicker").value = "";
        $("editActivityDateDisplay").value = "";
        $("editActivityTime").value = "";
    }

    $("editActivityFeedback").textContent = "";

    renderEditActivityParties();
    openModal("editActivityModal");
}

function renderEditActivityParties() {
    const container = $("editActivityParties");

    if (!container) return;

    if (!editDraftParties.length) {
        container.innerHTML = `
            <p class="muted">No parties available.</p>
        `;
        return;
    }

    container.innerHTML = editDraftParties.map(party => {
        const partyHasRegistrations =
            hasPartyRegistrations(party.id);

        return `
            <div class="edit-party-card"
                 data-edit-party="${party.id}">

                <div class="edit-party-heading">
                    <div>
                        <strong>${escapeHTML(party.party_name)}</strong>
                        <small class="muted">PARTY NAME — READ ONLY</small>
                    </div>

                    <button
                        type="button"
                        class="reject-roster-btn"
                        data-remove-edit-party="${party.id}"
                        ${partyHasRegistrations ? "disabled" : ""}>
                        REMOVE PARTY
                    </button>
                </div>

                <div class="edit-party-slots">
                    ${party.slots.map(slot =>
            renderEditRosterSlot(party.id, slot)
        ).join("")}
                </div>

                <button
                    type="button"
                    class="gold-btn"
                    data-add-edit-slot="${party.id}">
                    + ADD ROSTER SLOT
                </button>

                ${partyHasRegistrations
                ? `<p class="muted">
                        This party has registration records and cannot be removed.
                       </p>`
                : ""
            }

            </div>
        `;
    }).join("");
}

function renderEditRosterSlot(partyId, slot) {
    const registered = slot.id
        ? hasSlotRegistrations(slot.id)
        : false;

    const fields = [
        ["weapon", "WEAPON"],
        ["offhand", "OFFHAND"],
        ["head", "HEAD"],
        ["chest", "CHEST"],
        ["shoes", "SHOES"]
    ];

    return `
        <div class="edit-roster-slot"
             data-edit-slot="${slot.id ?? slot.draft_key ?? ""}"
             data-party-id="${partyId}">


            ${fields.map(([field, label]) => `
                <label class="${field === "notes" ? "full-field" : ""}">
                    ${label}
                    <input
                        type="text"
                        class="edit-slot-field"
                        data-field="${field}"
                        value="${escapeHTML(slot[field] || "")}">
                </label>
            `).join("")}

            <div class="edit-slot-actions full-field">
                ${registered
            ? `<small class="muted">
                        REGISTERED SLOT — CANNOT BE REMOVED
                       </small>`
            : ""
        }

                <button
                    type="button"
                    class="reject-roster-btn"
                    data-remove-edit-slot="${slot.id || "new"}"
                    ${registered ? "disabled" : ""}>
                    REMOVE SLOT
                </button>
            </div>
        </div>
    `;
}

/*
 * Handle adding/removing parties and slots.
 * These changes affect only the local draft until SAVE is clicked.
 */
document.addEventListener("click", event => {
    if (!event.target.closest("#editActivityParties")) return;

    const addSlotButton = event.target.closest("[data-add-edit-slot]");

    if (addSlotButton) {
        const partyId = Number(addSlotButton.dataset.addEditSlot);

        const party = editDraftParties.find(item =>
            item.id === partyId
        );

        if (!party) return;

        const nextSlotNumber = party.slots.length
            ? Math.max(
                ...party.slots.map(slot => Number(slot.slot_number) || 0)
            ) + 1
            : 1;

        party.slots.push({
            id: null,
            draft_key: `new-${++editTempSlotCounter}`,
            slot_number: nextSlotNumber,
            notes: "",
            role: "",
            weapon: "",
            offhand: "",
            head: "",
            chest: "",
            shoes: ""
        });

        renderEditActivityParties();
        return;
    }

    const removeSlotButton = event.target.closest(
        "[data-remove-edit-slot]"
    );

    if (removeSlotButton) {
        const slotElement = removeSlotButton.closest("[data-edit-slot]");
        const partyId = Number(slotElement.dataset.partyId);
        const slotId = slotElement.dataset.editSlot;

        const party = editDraftParties.find(item =>
            item.id === partyId
        );

        if (!party) return;

        const slot = party.slots.find(item =>
            item.id
                ? String(item.id) === String(slotId)
                : String(item.draft_key) === String(slotId)
        );

        if (slot?.id && hasSlotRegistrations(slot.id)) {
            showToast("Cannot remove a slot with registration records.");
            return;
        }

        party.slots = party.slots.filter(item =>
            item.id
                ? String(item.id) !== String(slotId)
                : String(item.draft_key) !== String(slotId)
        );

        renderEditActivityParties();
        return;
    }

    const removePartyButton = event.target.closest(
        "[data-remove-edit-party]"
    );

    if (removePartyButton) {
        const partyId = Number(
            removePartyButton.dataset.removeEditParty
        );

        if (hasPartyRegistrations(partyId)) {
            showToast("Cannot remove a party with registration records.");
            return;
        }

        editDraftParties = editDraftParties.filter(item =>
            item.id !== partyId
        );

        renderEditActivityParties();
    }
});

async function saveEditedActivity() {
    console.log("🔥 NEW SAVE EDIT FUNCTION RUNNING");
    const credentials = getAdminCredentials();
    const feedback = $("editActivityFeedback");
    const button = $("saveEditedActivityBtn");

    const setFeedback = message => {
        if (feedback) feedback.textContent = message;
    };

    if (!credentials || !editingActivityId) {
        showToast("Host session missing or activity not selected.");
        return;
    }

    if (!button) {
        console.error("Save Edited Activity button not found.");
        showToast("Save button not found.");
        return;
    }

    const activity = activities.find(item =>
        Number(item.id) === Number(editingActivityId)
    );

    if (
        !activity ||
        String(activity.host_ign).toLowerCase() !==
        String(getProfile()?.ign || "").toLowerCase()
    ) {
        showToast("You can only edit your own activities.");
        return;
    }

    // Get form elements
    const typeInput = $("editActivityType");
    const descriptionInput = $("editActivityDescription");
    const dateInput = $("editActivityDatePicker");
    const timeInput = $("editActivityTime");

    if (!typeInput || !descriptionInput || !dateInput || !timeInput) {
        console.error("Missing edit form elements:", {
            typeInput,
            descriptionInput,
            dateInput,
            timeInput,
            feedback,
            button
        });

        showToast("Edit form is missing required fields.");
        return;
    }

    const type = typeInput.value.trim().toUpperCase();
    const name = activity.activity_name;
    const description = descriptionInput.value.trim();

    const allowedTypes = [
        "TRANSFER",
        "GOLD CHEST",
        "STATIC",
        "GANKING"
    ];

    if (!allowedTypes.includes(type)) {
        setFeedback("Invalid activity type.");
        return;
    }

    // Validate schedule
    const scheduleDate = dateInput.value;
    const scheduleTime = timeInput.value.trim();

    let scheduledAt = null;

    if (scheduleDate || scheduleTime) {
        if (!scheduleDate || !scheduleTime) {
            setFeedback("Please enter both date and time.");
            return;
        }

        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(scheduleTime)) {
            setFeedback("Use 24-hour time format (00:00–23:59).");
            return;
        }

        const date = new Date(
            `${scheduleDate}T${scheduleTime}:00`
        );

        if (Number.isNaN(date.getTime())) {
            setFeedback("Please enter a valid schedule.");
            return;
        }

        scheduledAt = date.toISOString();
    }

    const partyPayload = [];

    try {
        for (const party of editDraftParties) {
            const partyElement = document.querySelector(
                `[data-edit-party="${party.id}"]`
            );

            if (!partyElement) {
                throw new Error(
                    `Unable to find party: ${party.party_name}`
                );
            }

            // Capacity automatically equals roster slot count.
            const capacity = party.slots.length;

            if (capacity < 1) {
                throw new Error(
                    `${party.party_name} must have at least one roster slot.`
                );
            }

            const slotElements = [
                ...partyElement.querySelectorAll(".edit-roster-slot")
            ];

            const slots = slotElements.map(slotElement => {
                const slotId = slotElement.dataset.editSlot;

                const draftSlot = party.slots.find(item =>
                    item.id
                        ? String(item.id) === String(slotId)
                        : String(item.draft_key) === String(slotId)
                );

                if (!draftSlot) {
                    throw new Error(
                        `Unable to identify a roster slot in ${party.party_name}.`
                    );
                }

                const slot = {
                    slot_number: Number(draftSlot.slot_number),
                    notes: draftSlot.notes || "",
                    role: draftSlot.role || "",
                    weapon: draftSlot.weapon || "",
                    offhand: draftSlot.offhand || "",
                    head: draftSlot.head || "",
                    chest: draftSlot.chest || "",
                    shoes: draftSlot.shoes || ""
                };

                // Preserve existing database slot ID.
                if (draftSlot.id) {
                    slot.id = Number(draftSlot.id);
                }

                // Read edited equipment fields.
                slotElement.querySelectorAll("[data-field]").forEach(input => {
                    const field = input.dataset.field;

                    if (!field || !(field in slot)) {
                        throw new Error(
                            `Invalid equipment field: ${field}`
                        );
                    }

                    slot[field] = input.value.trim();
                });

                return slot;
            });

            partyPayload.push({
                id: party.id,
                max_members: capacity,
                slots
            });
        }

        if (!partyPayload.length) {
            throw new Error("At least one party is required.");
        }

        button.disabled = true;
        button.textContent = "SAVING...";
        setFeedback("Saving activity changes...");

        const { data, error } = await supabaseClient.rpc(
            "activity_update",
            {
                ...credentials,
                p_activity_id: Number(editingActivityId),
                p_activity_type: type,
                p_activity_name: name,
                p_description: description || null,
                p_scheduled_at: scheduledAt,
                p_parties: partyPayload
            }
        );

        if (error) throw error;

        if (!data?.success) {
            throw new Error(
                data?.message || "Unable to update activity."
            );
        }

        showToast(
            data.message || "Activity updated successfully."
        );

        closeModal("editActivityModal");

        editingActivityId = null;
        editDraftParties = [];

        await loadActivities();
        await loadActivityLogs();

    } catch (error) {
        console.error("Edit activity error:", error);

        setFeedback(
            error.message || "Unable to save activity."
        );

        showToast(error.message || "Update failed.");

    } finally {
        button.disabled = false;
        button.textContent = "SAVE CHANGES";
    }
}

/* =========================================
   CREATE ACTIVITY
========================================= */

async function createActivity() {
    const credentials = getAdminCredentials();

    if (!credentials) {
        showToast("Admin session missing. Please log in again.");
        return;
    }

    const type = $("newActivityType").value.trim().toUpperCase();

    console.log("SELECTED ACTIVITY TYPE:", type);
    console.log("AVAILABLE ROSTER TEMPLATES:", Object.keys(DEFAULT_ACTIVITY_ROSTERS));
    const scheduleDate = $("newActivityDatePicker").value;
    const scheduleTime = $("newActivityTime").value;

    // Native date picker already validates the date.
    // Its value is YYYY-MM-DD.
    if (scheduleDate && !/^\d{4}-\d{2}-\d{2}$/.test(scheduleDate)) {
        showToast("Please select a valid date.");
        return;
    }

    // Validate time: HH:MM (24-hour)
    const validTime = /^([01]\d|2[0-3]):[0-5]\d$/.test(scheduleTime);

    if (scheduleTime && !validTime) {
        showToast("Enter a valid time (00:00 to 23:59).");
        return;
    }

    const scheduleValue = scheduleDate && scheduleTime
        ? new Date(`${scheduleDate}T${scheduleTime}:00`).toISOString()
        : null;

    const feedback = $("createActivityFeedback");
    const button = $("saveActivityBtn");


    button.disabled = true;
    button.textContent = "CREATING...";

    try {
        // STEP 1: CREATE ACTIVITY
        const { data: activityResult, error: activityError } =
            await supabaseClient.rpc("activity_create", {
                ...credentials,
                p_activity_type: type,
                p_activity_name: type,
                p_description: null,
                p_scheduled_at: scheduleValue
            });

        if (activityError) throw activityError;

        if (!activityResult?.success) {
            throw new Error(
                activityResult?.message || "Failed to create activity."
            );
        }

        const activityId = activityResult.activity_id;

        // STEP 2: CREATE DEFAULT PARTY AND ROSTER
        const defaultRoster = DEFAULT_ACTIVITY_ROSTERS?.[type];

        if (defaultRoster) {
            const { data: partyResult, error: partyError } =
                await supabaseClient.rpc("activity_create_party", {
                    ...credentials,
                    p_activity_id: Number(activityId),
                    p_party_name: defaultRoster.partyName,
                    p_max_members: defaultRoster.maxMembers
                });

            if (partyError) throw partyError;

            if (!partyResult?.success) {
                throw new Error(
                    partyResult?.message || "Activity created, but party creation failed."
                );
            }

            await createPartyRoster(
                activityId,
                partyResult.party_id,
                type
            );
        }

        showToast("Activity and default party created successfully!");

        closeModal("createActivityModal");
        $("newActivityDatePicker").value = "";
        $("newActivityDateDisplay").value = "";
        $("newActivityTime").value = "";

        await loadActivities();
        await loadActivityLogs();

    } catch (error) {
        console.error("Create activity error:", error);
        feedback.textContent = error.message || "Something went wrong.";
        showToast(error.message || "Failed to create activity.");

    } finally {
        button.disabled = false;
        button.textContent = "CREATE ACTIVITY";
    }
}

async function createPartyRoster(activityId, partyId, activityType) {
    const credentials = getAdminCredentials();

    if (!credentials) {
        throw new Error("Admin session is missing or expired.");
    }

    const type = String(activityType || "")
        .trim()
        .toUpperCase();

    const rosterTemplate =
        DEFAULT_ACTIVITY_ROSTERS?.[type]?.members || [];
    console.log("STATIC TEMPLATE HEAD VALUES:",
        rosterTemplate.map(slot => slot.head)
    );

    console.log("STATIC TEMPLATE CHEST VALUES:",
        rosterTemplate.map(slot => slot.chest)
    );
    // Activities without a predefined roster need no slots.
    if (!rosterTemplate.length) {
        return true;
    }

    // Send only the fields needed by the database.
    const rosterSlots = rosterTemplate.map(slot => ({
        slot_number: Number(slot.slot),
        notes: slot.notes || "",
        role: slot.role || "",
        weapon: slot.weapon || "",
        offhand: slot.offhand || "",
        head: slot.head || "",
        chest: slot.chest || "",
        shoes: slot.shoes || ""
    }));
    console.log("ACTIVITY TYPE:", type);
    console.log("ROSTER TEMPLATE:", rosterTemplate);
    console.log("DATA SENT TO SUPABASE:", rosterSlots);
    const { data, error } = await supabaseClient.rpc(
        "activity_create_roster_slots",
        {
            ...credentials,
            p_activity_id: Number(activityId),
            p_party_id: Number(partyId),
            p_activity_type: type,
            p_slots: rosterSlots
        }
    );

    if (error) {
        console.error("Roster RPC error:", error);
        throw new Error(
            "Party created, but roster creation failed: " +
            error.message
        );
    }

    if (!data?.success) {
        throw new Error(
            data?.message || "Unable to create roster slots."
        );
    }

    console.log(
        `Created ${data.roster_slots} roster slots for party ${partyId}.`
    );

    return true;
}





/* =========================================
   ACTIVITY HISTORY
========================================= */
async function loadActivityLogs() {

    const container = $("activityLogs");

    // Skip if the activity history section does not exist
    if (!container) {
        console.warn("Activity logs container not found. Skipping.");
        return;
    }

    try {

        const { data, error } = await supabaseClient
            .from("activity_logs")
            .select("*")
            .order("created_at", { ascending: false })
            .limit(30);

        if (error) throw error;

        if (!data || !data.length) {
            container.innerHTML = `<p class="muted">No activity history yet.</p>`;
            return;
        }

        container.innerHTML = data.map(log => `
            <div class="activity-log-item">
                <strong>${escapeHTML(log.action)}</strong>

                <p>${escapeHTML(log.details || "")}</p>

                <small>
                    ${escapeHTML(log.performed_by || "Unknown")}
                    ·
                    ${escapeHTML(new Date(log.created_at).toLocaleString())}
                </small>
            </div>
        `).join("");

    } catch (error) {

        console.error("Activity logs error:", error);

        container.innerHTML = `
            <p class="muted">
                Activity history is currently unavailable.
            </p>
        `;
    }
}
