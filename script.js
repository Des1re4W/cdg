const currentUser = JSON.parse(
    sessionStorage.getItem("currentProfile") || "null"
);

if (!currentUser || !currentUser.ign) {
    window.location.replace("login.html");
}
let roster = [];
let activeCalls = [];
let selectedActivity = null;

let activeParty = "1";
let selectedPlayer = null;

const $ = id => document.getElementById(id);
async function loadActiveCalls() {
    const callerFilter = $("callerFilter");
    const info = $("calledCompositionInfo");

    try {
        const { data, error } = await supabaseClient.rpc(
            "composition_list_active_calls"
        );
        console.log("ACTIVE CALLS RESPONSE:", data);
        console.log("ACTIVE CALLS ERROR:", error);

        if (error) throw error;

        if (!data?.success) {
            throw new Error(data?.message || "Unable to load compositions.");
        }

        activeCalls = data.activities || [];
        console.log("LOADED ACTIVE CALLS:", activeCalls);
        console.log("CALLER FILTER:", $("callerFilter"));

        // Keep the selected caller if they still have an active composition.
        const previousCaller = callerFilter.value;

        const callers = [
            ...new Set(activeCalls.map(activity => activity.host_ign))
        ];

        callerFilter.innerHTML = "";

        if (callers.length === 0) {
            callerFilter.innerHTML =
                '<option value="">No active callers</option>';

            selectedActivity = null;
            roster = [];

            if (info) {
                info.textContent = "No composition has been called yet.";
            }

            populateRoles();
            render();
            return;
        }

        callers.forEach(ign => {
            const option = document.createElement("option");
            option.value = ign;
            option.textContent = ign;
            callerFilter.appendChild(option);
        });

        const selectedCaller = callers.includes(previousCaller)
            ? previousCaller
            : callers[0];

        callerFilter.value = selectedCaller;

        displaySelectedCallerComposition();

    } catch (error) {
        console.error("Active composition loading error:", error);

        if (info) {
            info.textContent = "Failed to load called compositions.";
        }
    }
}

function displaySelectedCallerComposition() {
    const callerFilter = $("callerFilter");
    const info = $("calledCompositionInfo");

    const selectedCaller = callerFilter.value;
    $("callerFilter").addEventListener("change", () => {
        displaySelectedCallerComposition();
    });
    // Latest active composition belonging to this caller.
    selectedActivity = activeCalls.find(
        activity => activity.host_ign === selectedCaller
    ) || null;
    console.log("SELECTED CALLER:", selectedCaller);
    console.log("SELECTED ACTIVITY:", selectedActivity);
    console.log("SELECTED PARTIES:", selectedActivity?.parties);
    if (!selectedActivity) {
        roster = [];

        if (info) {
            info.textContent = "This caller has no active composition.";
        }

        populateRoles();
        render();
        return;
    }

    roster = [];

    (selectedActivity.parties || []).forEach((party, partyIndex) => {
        (party.slots || []).forEach(slot => {
            const registration = slot.registration;

            roster.push({
                id: slot.id,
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

    if (info) {
        info.textContent =
            `${selectedActivity.activity_name} | ` +
            `Called by ${selectedActivity.host_ign} | ` +
            `${roster.length} slots | ${selectedActivity.status}`;
    }

    populateRoles();
    render();
    console.log("FINAL ROSTER:", roster);
    console.log("ROSTER LENGTH:", roster.length);
}
// HIDE REMOVE ALL BUTTON FOR NON-ADMINS
const removeAllButton = $("removeAllRegistrationsButton");

if (removeAllButton) {
    removeAllButton.style.display =
        currentUser?.role === true ? "" : "none";
}
// ==========================================
// REGISTRATION AVAILABILITY TOGGLE
// ==========================================

let registrationAvailable = false;

async function loadAvailability() {
    try {
        const { data, error } = await supabaseClient.rpc(
            "get_registration_availability"
        );

        if (error) throw error;

        registrationAvailable = data === true;

    } catch (error) {
        console.error("Availability loading error:", error);
        registrationAvailable = false;
    }

    updateAvailabilityUI();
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

        button.classList.toggle("is-open", registrationAvailable);
        button.classList.toggle("is-closed", !registrationAvailable);
    } else {
        control.style.display = "none";
    }

    render();
}

async function toggleAvailability() {
    if (currentUser?.role !== true) return;

    const button = $("availabilityButton");
    if (!button) return;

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

        if (!data?.success) {
            throw new Error(data?.message || "Unable to update registration.");
        }

        registrationAvailable = data.availability === true;

        updateAvailabilityUI();

    } catch (error) {
        console.error("Availability update error:", error);

        const status = $("availabilityStatus");

        if (status) {
            status.textContent = registrationAvailable
                ? "REGISTRATION OPEN"
                : "REGISTRATION CLOSED";
        }

    } finally {
        button.disabled = false;
    }
}

if ($("availabilityButton")) {
    $("availabilityButton").addEventListener(
        "click",
        toggleAvailability
    );
}
const esc = value =>
    String(value ?? "").replace(/[&<>"']/g, c => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[c]));

function updateStats() {
    const filled = roster.filter(p => p.ign.trim()).length;

    const totalSlots = $("totalSlots");
    const filledSlots = $("filledSlots");
    const openSlots = $("openSlots");

    if (totalSlots) totalSlots.textContent = roster.length;
    if (filledSlots) filledSlots.textContent = filled;
    if (openSlots) openSlots.textContent = roster.length - filled;
}

function populateRoles() {
    const roles = [...new Set(roster.map(p => p.role))].sort();

    $("roleFilter").innerHTML =
        '<option value="">All roles</option>' +
        roles.map(r =>
            `<option value="${esc(r)}">${esc(r)}</option>`
        ).join("");
}
function render() {
    if (!selectedActivity || roster.length === 0) {
        $("sectionTitle").textContent = "NO ACTIVE COMPOSITION";
        $("sectionSubtitle").textContent =
            "Waiting for a caller to set a composition.";

        $("roster").innerHTML = `
            <div class="empty">
                NO COMPOSITION HAS BEEN CALLED YET.
            </div>
        `;

        updateStats();
        return;
    }

    const filtered = roster.filter(p => {
        const partyMatch =
            activeParty === "all" ||
            String(p.party) === activeParty;

        const searchValue = $("search").value.toLowerCase();

        const searchMatch =
            !searchValue ||
            p.ign.toLowerCase().includes(searchValue) ||
            p.weapon.toLowerCase().includes(searchValue) ||
            p.role.toLowerCase().includes(searchValue);

        const roleMatch =
            !$("roleFilter").value ||
            p.role === $("roleFilter").value;

        const status = $("statusFilter").value;

        const statusMatch =
            !status ||
            (status === "filled" && !!p.ign) ||
            (status === "open" && !p.ign);

        return partyMatch && searchMatch && roleMatch && statusMatch;
    });

    $("sectionTitle").textContent =
        activeParty === "all" ? "ALL PLAYERS" : `PARTY ${activeParty}`;

    $("sectionSubtitle").textContent =
        `${selectedActivity.activity_name} · ${filtered.length} slots`;

    $("roster").innerHTML = filtered.length
        ? filtered.map(p => cardHTML(p)).join("")
        : `<div class="empty">NO PLAYERS FOUND.</div>`;

    updateStats();
}
function getMyRegistration() {
    const myIgn = currentUser.ign.trim().toLowerCase();

    return roster.find(r =>
        r.ign.trim().toLowerCase() === myIgn
    );
}

function cardHTML(p) {
    const filled = !!p.ign.trim();
    const myRegistration = getMyRegistration();
    const compactView = ["filled", "available"].includes(
        $("statusFilter").value
    );
    const isMyRegistration =
        filled &&
        p.ign.trim().toLowerCase() ===
        currentUser.ign.trim().toLowerCase();

    const details = [
        ["OFF-HAND", p.offhand],
        ["HEAD", p.head],
        ["CHEST", p.chest],
        ["BOOTS", p.boots],
        ["CAPE", p.cape],
        ["FOOD", p.food],
        ["POTION", p.potion]
    ];

    return `
<article class="slot ${filled ? "filled" : "open"}">

    <div class="slot-top">
        <div class="slot-title">

            <div class="number">
                ${String(p.slot).padStart(2, "0")}
            </div>

            <div>
                ${!compactView ? `
                    <div class="role">
                        PARTY ${p.party} · ${esc(p.role)}
                    </div>
                ` : ""}

                <div class="weapon">
                    ${esc(p.weapon || "Weapon not specified")}
                </div>

                ${filled
            ? `<div class="player">♟ ${esc(p.ign)}</div>`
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
            ${details.map(([k, v]) => `
                <div class="detail">
                    <b>${k}</b>
                    <span>${esc(v || "—")}</span>
                </div>
            `).join("")}
        </div>

        ${p.notes ? `<div class="note">✦ ${esc(p.notes)}</div>` : ""}
    ` : ""}

    ${!filled
            ? `<div class="slot-actions">
            <button class="btn primary"
                ${!myRegistration && !registrationAvailable ? "disabled" : ""}
                onclick="${myRegistration
                ? `transferTo(${p.party}, ${p.slot})`
                : `openRegister(${p.party}, ${p.slot})`
            }">
                ${myRegistration
                ? "TRANSFER HERE"
                : registrationAvailable
                    ? "REGISTER"
                    : "REGISTRATION CLOSED"
            }
            </button>
        </div>`
            : `<div class="slot-actions">
            ${currentUser?.role === true
                ? `<button class="btn remove-btn"
                    onclick="adminRemoveRegistration(${p.party}, ${p.slot})">
                    Remove Registration
                </button>`
                : ""
            }
        </div>`
        }

</article>`;
}

// ==========================================
// REGISTRATION MODAL
// ==========================================

function openRegister(party, slot) {
    if (!registrationAvailable) return;
    selectedPlayer = roster.find(
        p => p.party === party && p.slot === slot
    );

    if (!selectedPlayer || selectedPlayer.ign.trim()) return;

    $("modalTitle").textContent =
        `Party ${party} · Slot ${slot}`;

    $("modalDescription").textContent =
        `${selectedPlayer.role} — ${selectedPlayer.weapon}`;

    $("loggedInIGN").textContent = currentUser.ign;

    $("modalFeedback").textContent = "";
    $("modalFeedback").className = "feedback";

    $("confirmRegister").disabled = false;
    $("confirmRegister").textContent = "Confirm Registration";

    $("registerModal").classList.add("show");
}

function closeRegister() {
    $("registerModal").classList.remove("show");
    selectedPlayer = null;
}

function setFeedback(message, type) {
    $("modalFeedback").textContent = message;
    $("modalFeedback").className = `feedback ${type || ""}`;
}

// ==========================================
// SUBMIT REGISTRATION TO SUPABASE
// ==========================================
async function submitIGN() {
    if (!selectedPlayer || !currentUser?.ign) return;

    const btn = $("confirmRegister");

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
            throw new Error(data?.message || "Registration failed.");
        }

        closeRegister();
        await loadRoster();

    } catch (error) {
        console.error("Activity registration error:", error);

        setFeedback(
            error.message || "Unable to register.",
            "error"
        );

        btn.disabled = false;
        btn.textContent = "Confirm Registration";
    }
}


// ==========================================
// ADMIN: REMOVE REGISTRATION
// ==========================================




let pendingRemoval = null;

function adminRemoveRegistration(party, slot) {
    if (currentUser?.role !== true) return;

    const player = roster.find(p =>
        p.party === party && p.slot === slot
    );

    if (!player || !player.ign.trim()) return;

    pendingRemoval = player;

    $("removePlayerIGN").textContent = player.ign;
    $("removePlayerWeapon").textContent = player.weapon;
    $("removeAdminPassword").value = "";
    $("removeFeedback").textContent = "";

    $("confirmRemove").disabled = false;
    $("confirmRemove").textContent = "CONFIRM REMOVAL";

    $("removeModal").classList.add("show");
}

function closeRemoveModal() {
    $("removeModal").classList.remove("show");
    $("removeAdminPassword").value = "";
    pendingRemoval = null;
}

async function confirmAdminRemoval() {
    if (!pendingRemoval) return;

    const password = $("removeAdminPassword").value.trim();

    if (!password) {
        $("removeFeedback").textContent =
            "Please enter your password.";
        return;
    }

    const btn = $("confirmRemove");

    btn.disabled = true;
    btn.textContent = "REMOVING...";

    try {
        let data, error;

        if (pendingRemoval === "ALL") {
            ({ data, error } = await supabaseClient.rpc(
                "admin_remove_all_registrations",
                {
                    p_admin_ign: currentUser.ign,
                    p_admin_password: password
                }
            ));
        } else {
            ({ data, error } = await supabaseClient.rpc(
                "admin_remove_registration",
                {
                    p_admin_ign: currentUser.ign,
                    p_admin_password: password,
                    p_target_ign: pendingRemoval.ign
                }
            ));
        }

        if (error) throw error;

        if (!data || !data.success) {
            throw new Error(data?.message || "Removal failed.");
        }

        const message = pendingRemoval === "ALL"
            ? `${data.removed} registrations removed successfully.`
            : `${pendingRemoval.ign}'s registration removed successfully.`;

        await loadRoster();

        $("removeFeedback").textContent = message;
        $("removeFeedback").style.color = "lightgreen";

        btn.textContent = "SUCCESS";
        btn.disabled = true;

        setTimeout(() => {
            closeRemoveModal();
            btn.disabled = false;
            btn.textContent = "CONFIRM REMOVAL";
        }, 1800);

    } catch (error) {
        console.error("Removal error:", error);

        $("removeFeedback").textContent = error.message;
        $("removeFeedback").style.color = "red";

        btn.disabled = false;
        btn.textContent = "TRY AGAIN";
    }
}

$("cancelRemove").addEventListener("click", closeRemoveModal);

$("confirmRemove").addEventListener(
    "click",
    confirmAdminRemoval
);

$("removeModal").addEventListener("click", event => {
    if (event.target === $("removeModal")) {
        closeRemoveModal();
    }
});

function adminRemoveAllRegistrations() {
    if (currentUser?.role !== true) {
        alert("Admin access only!");
        return;
    }

    pendingRemoval = "ALL";

    $("removePlayerIGN").textContent = "ALL REGISTERED PLAYERS";
    $("removePlayerWeapon").textContent = "ALL ROSTER SLOTS";
    $("removeAdminPassword").value = "";
    $("removeFeedback").textContent =
        "This action will clear every player's registration.";

    $("confirmRemove").disabled = false;
    $("confirmRemove").textContent = "REMOVE ALL";

    $("removeModal").classList.add("show");
}

// ==========================================
// LOAD REGISTRATIONS FROM SUPABASE
// ==========================================
async function loadRoster() {
    await loadActiveCalls();
}

document.querySelectorAll(".tab").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".tab").forEach(b => {
            b.classList.toggle("active", b === button);
        });

        activeParty = button.dataset.party;
        render();
    });
});
$("search").addEventListener("input", render);


let transferring = false;

async function transferTo(party, slot) {
    if (transferring) return;

    const currentRegistration = getMyRegistration();

    if (!currentRegistration) {
        alert("You don't have an existing registration.");
        return;
    }

    const target = roster.find(p =>
        p.party === Number(party) &&
        p.slot === Number(slot)
    );

    if (!target || target.ign.trim()) {
        alert("This roster slot is no longer available.");
        await loadRoster();
        return;
    }

    if (!target.id) {
        alert("Invalid destination slot.");
        return;
    }

    transferring = true;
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

        alert("Registration transferred successfully!");

        await loadRoster();

    } catch (error) {
        console.error("Transfer error:", error);

        alert(
            error.message || "Unable to transfer registration."
        );

        await loadRoster();

    } finally {
        transferring = false;
        render();
    }
}



$("roleFilter").addEventListener("change", render);
$("statusFilter").addEventListener("change", render);

$("cancelRegister").addEventListener("click", closeRegister);

$("confirmRegister").addEventListener("click", submitIGN);

$("registerModal").addEventListener("click", e => {
    if (e.target === $("registerModal")) {
        closeRegister();
    }
});

// INITIALIZE PAGE
populateRoles();

loadRoster();
loadAvailability();

setInterval(() => {
    if (!document.hidden) {
        loadRoster();
    }
}, 5000);

document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
        loadRoster();
    }
});

window.addEventListener("focus", () => {
    loadRoster();
});
async function updateActivitiesCount() {
    const countElement = document.getElementById("activitiesCount");
    const activitiesButton = document.getElementById("activitiesPageBtn");

    if (!countElement || !activitiesButton) return;

    try {
        const { count, error } = await supabaseClient
            .from("activities")
            .select("id", { count: "exact", head: true })
            .neq("activity_type", "COMPOSITION");

        if (error) throw error;

        const total = count || 0;

        countElement.textContent = total > 99 ? "99+" : total;

        activitiesButton.classList.toggle("has-activities", total > 0);

    } catch (error) {
        console.error("ACTIVITY COUNT ERROR:", error);
        countElement.textContent = "";
        activitiesButton.classList.remove("has-activities");
    }
}
startActivitiesCountRealtime();
// ==========================================
// REALTIME ACTIVITY COUNTER
// ==========================================

let activitiesCountChannel = null;

async function startActivitiesCountRealtime() {

    await updateActivitiesCount();

    if (activitiesCountChannel) {
        await supabaseClient.removeChannel(
            activitiesCountChannel
        );

        activitiesCountChannel = null;
    }

    activitiesCountChannel = supabaseClient
        .channel("activities-count-live")
        .on(
            "postgres_changes",
            {
                event: "*",
                schema: "public",
                table: "activities"
            },
            async (payload) => {
                console.log("ACTIVITY CHANGE:", payload.eventType);

                await updateActivitiesCount();
            }
        )
        .subscribe((status) => {
            console.log("ACTIVITIES REALTIME:", status);
        });
}

// Start only after the channel variable and function are declared
startActivitiesCountRealtime();