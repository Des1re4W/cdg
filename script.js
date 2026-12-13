const currentUser = JSON.parse(
    sessionStorage.getItem("currentProfile") || "null"
);
if (!currentUser || !currentUser.ign) {
    window.location.replace("login.html");
}

const roster = [
    { party: 1, slot: 1, notes: "Listen to Caller", role: "SHOTCALLER", weapon: "Earthrune", ign: "", offhand: "", head: "Cleric Cowl", chest: "Judi / Knight / Valor Armor", boots: "Blink / Royal", cape: "Smuggler", food: "Beef Sandwich 8.2", potion: "Giga", online: false },
    { party: 1, slot: 2, notes: "Stop Enemy After Zerg Engage", role: "OFF-TANK", weapon: "1H Hammer", ign: "", offhand: "", head: "Hellion Hood", chest: "Guardian Armor", boots: "Blink / Royal", cape: "Smuggler", food: "Beef Sandwich 8.2", potion: "Giga", online: false },
    { party: 1, slot: 3, notes: "Always Look For Bomb", role: "OFF-TANK", weapon: "Great Arcane", ign: "", offhand: "", head: "Assassin Hood", chest: "Knight Armor", boots: "Blink / Royal", cape: "Smuggler", food: "Beef Sandwich 8.2", potion: "Giga", online: false },
    { party: 1, slot: 4, notes: "Drop E on Engage Clump", role: "DPS", weapon: "Perma Frost", ign: "", offhand: "", head: "Assassin Hood", chest: "Scholar Robe", boots: "GG boots", cape: "Morgana", food: "Beef Stew 8.2", potion: "Giga", online: false },
    { party: 1, slot: 5, notes: "Drop E on Engage Clump", role: "DPS", weapon: "Realmbreaker", ign: "", offhand: "", head: "Knight helmet", chest: "Royal Jacket", boots: "GG boots", cape: "Smuggler", food: "Beef Stew 8.2", potion: "Giga", online: false },
    { party: 1, slot: 6, notes: "Drop E on Engage Clump", role: "DPS", weapon: "Spirit Hunter", ign: "", offhand: "", head: "Assassin Hood", chest: "Royal Jacket", boots: "GG boots", cape: "Smuggler", food: "Beef Stew 8.2", potion: "Giga", online: false },
    { party: 1, slot: 7, notes: "Drop E on Engage Clump", role: "DPS", weapon: "Spike Gauntlet", ign: "", offhand: "", head: "Cleric Cowl", chest: "Mistwalker Jacket", boots: "GG boots", cape: "Smuggler", food: "Beef Stew 8.2", potion: "Giga", online: false },
    { party: 1, slot: 8, notes: "Drop E on Engage Clump", role: "DPS", weapon: "Damnation", ign: "", offhand: "", head: "Assassin Hood", chest: "Scholar Robe", boots: "GG boots", cape: "Smuggler", food: "Ava Omelette 7.2", potion: "Giga", online: false },
    { party: 1, slot: 9, notes: "Drop E on Engage Clump", role: "DPS", weapon: "Witchwork", ign: "", offhand: "Cryptcandle", head: "Assassin Hood", chest: "Robe of Purity", boots: "GG boots", cape: "Smuggler", food: "Beef Stew 8.2", potion: "Giga", online: false },
    { party: 1, slot: 10, notes: "Drop E on Engage Clump", role: "DPS", weapon: "Dawnsong", ign: "", offhand: "", head: "Assassin Hood", chest: "Robe of Purity", boots: "GG boots", cape: "Smuggler", food: "Beef Stew 8.2", potion: "Giga", online: false },
    { party: 1, slot: 11, notes: "Drop E on Engage Clump", role: "DPS", weapon: "Rotcaller", ign: "", offhand: "Cryptcandle", head: "Assassin Hood", chest: "Robe of Purity", boots: "GG boots", cape: "Smuggler", food: "Beef Stew 8.2", potion: "Giga", online: false },
    { party: 1, slot: 12, notes: "Drop E on Engage Clump", role: "DPS", weapon: "Lifecursed", ign: "", offhand: "Mistcaller", head: "Assassin Hood", chest: "Demon Armor", boots: "Guardian boots", cape: "Smuggler", food: "Ava Omelette 7.2", potion: "Giga", online: false },
    { party: 1, slot: 13, notes: "", role: "SUPPORT", weapon: "Enigmatic", ign: "", offhand: "", head: "Assassin Hood", chest: "Judicator Armor", boots: "Stalker/Merc shoes", cape: "Smuggler", food: "Ava Omelette 7.2", potion: "Giga", online: false },
    { party: 1, slot: 14, notes: "GuardRunes Offensive", role: "SUPPORT", weapon: "Bedrock", ign: "", offhand: "Mistcaller", head: "Assassin Hood", chest: "Demon Armor", boots: "Guardian boots", cape: "Lymhurst", food: "Ava Omelette 7.2", potion: "Giga", online: false },
    { party: 1, slot: 15, notes: "GuardRunes Offensive", role: "SUPPORT", weapon: "Bedrock", ign: "", offhand: "Mistcaller", head: "Assassin Hood", chest: "Demon Armor", boots: "Guardian boots", cape: "Smuggler", food: "Beef Sandwich 8.2", potion: "Giga", online: false },
    { party: 1, slot: 16, notes: "Use in Defensive", role: "SUPPORT", weapon: "Occult Staff", ign: "", offhand: "", head: "Assassin Hood", chest: "Royal Jacket", boots: "Stalker / Cleric / Merc", cape: "Smuggler", food: "Pork Ome 7.2", potion: "Giga", online: false },
    { party: 1, slot: 17, notes: "Holy beam, Passive 1", role: "HEALER", weapon: "HallowFall", ign: "", offhand: "Shield", head: "Cleanse Hood", chest: "Robe of Purity", boots: "Stalker / Cleric / Scholar", cape: "Lymhurst", food: "Crab Omelette 7.2", potion: "Giga", online: false },
    { party: 1, slot: 18, notes: "Holy Beam, Passive 4", role: "HEALER", weapon: "HallowFall", ign: "", offhand: "Shield", head: "Cleanse Hood", chest: "Robe of Purity", boots: "Stalker / Cleric / Scholar", cape: "Lymhurst", food: "Crab Omelette 7.2", potion: "Giga", online: false },
    { party: 1, slot: 19, notes: "Holy Beam, Passive 4", role: "HEALER", weapon: "Exalted Staff", ign: "", offhand: "", head: "Assassin Hood", chest: "Royal Jacket", boots: "Stalker / Cleric / Scholar", cape: "Lymhurst", food: "Crab Ome.2", potion: "Giga", online: false },
    { party: 1, slot: 20, notes: "Cleanse W", role: "HEALER", weapon: "Wild Staff", ign: "", offhand: "", head: "Assassin Hood", chest: "Purity Robe", boots: "Stalker / Cleric / Scholar", cape: "Lymhurst", food: "Crab Omelette 7.2", potion: "Giga", online: false },

    { party: 2, slot: 1, notes: "Bring More Players in Caller Engage Clump", role: "OFF-TANK", weapon: "HOJ", ign: "", offhand: "", head: "Assassin Hood", chest: "Judi / Knight / Valor Armor", boots: "Blink / Royal", cape: "Smuggler", food: "Beef Sandwich 8.2", potion: "Giga", online: false },
    { party: 2, slot: 2, notes: "Fake for Caller and Backup calls if caller die", role: "FAKE/BACKUP CALLER", weapon: "Earthrune", ign: "", offhand: "", head: "Assassin Hood", chest: "Judi / Knight / Valor Armor", boots: "Blink / Royal", cape: "Smuggler", food: "Beef Sandwich 8.2", potion: "Giga", online: false },
    { party: 2, slot: 3, notes: "Snare Charge W, Hellion Hood in Clump", role: "DTANK", weapon: "H Mace (NE)", ign: "", offhand: "", head: "Hellion Hood", chest: "Guardian Armor", boots: "Blink / Royal", cape: "Smuggler", food: "Beef Sandwich 8.2", potion: "Giga", online: false },
    { party: 2, slot: 4, notes: "Drop E on enemy backline/dps to reduce damage", role: "DTANK", weapon: "1H Mace (NW)", ign: "", offhand: "", head: "Hellion Hood", chest: "Guardian Armor", boots: "Blink / Royal", cape: "Smuggler", food: "Beef Sandwich 8.2", potion: "Giga", online: false },
    { party: 2, slot: 5, notes: "Inertia Ring W for Kite and delay enemy", role: "DTANK", weapon: "1H Hammer", ign: "", offhand: "", head: "Hellion Hood", chest: "Guardian Armor", boots: "Blink / Royal", cape: "Smuggler", food: "Beef Sandwich 8.2", potion: "Giga", online: false },
    { party: 2, slot: 6, notes: "Fake Engage", role: "DTANK", weapon: "1H Arcane (Front)", ign: "", offhand: "", head: "Assassin Hood", chest: "Guardian Armor", boots: "Blink / Royal", cape: "Smuggler", food: "Beef Sandwich 8.2", potion: "Giga", online: false },
    { party: 2, slot: 7, notes: "Drop on 2second Caller Count", role: "DPS", weapon: "Perma Frost (Fake gf)", ign: "", offhand: "", head: "Assassin Hood", chest: "Scholar Robe", boots: "GG / Stalker / Valor", cape: "Morgana", food: "Beef Stew 8.2", potion: "Giga", online: false },
    { party: 2, slot: 8, notes: "Drop E on Engage Clump", role: "DPS", weapon: "Brimstone", ign: "", offhand: "", head: "Assassin Hood", chest: "Scholar Robe/Dragon armor", boots: "GG / Stalker / Valor", cape: "Smuggler", food: "Beef Stew 8.2", potion: "Giga", online: false },
    { party: 2, slot: 9, notes: "Drop E on enemy backline/dps to reduce damage", role: "DPS", weapon: "Longbow", ign: "", offhand: "", head: "Mistwalker hood", chest: "Robe of Purity", boots: "GG / Stalker / Valor", cape: "Smuggler", food: "Beef Stew 8.2", potion: "Giga", online: false },
    { party: 2, slot: 10, notes: "Drop E on Engage Clump", role: "DPS", weapon: "Energy Shaper", ign: "", offhand: "", head: "Assassin Hood", chest: "Dragon armor", boots: "GG / Stalker / Valor", cape: "Smuggler", food: "Beef Stew 8.2", potion: "Giga", online: false },
    { party: 2, slot: 11, notes: "", role: "SUPPORT", weapon: "Oathkeeper", ign: "", offhand: "", head: "Assassin Hood", chest: "Demon Armor", boots: "Guardian Boots", cape: "Smuggler", food: "Ava Omelette 7.2", potion: "Giga", online: false },
    { party: 2, slot: 12, notes: "Cleanse W, Offensive E", role: "SUPPORT", weapon: "Hoarfrost Staff", ign: "", offhand: "Mistcaller", head: "Assassin Hood", chest: "Demon Armor", boots: "Blink / Royal", cape: "Smuggler", food: "Ava Omelette 7.2", potion: "Giga", online: false },
    { party: 2, slot: 13, notes: "Cleanse W, Defensive E", role: "SUPPORT", weapon: "Malevolent Locus", ign: "", offhand: "", head: "Assassin Hood", chest: "Judicator Armor", boots: "Blink / Royal", cape: "Smuggler", food: "Ava Omelette 7.2", potion: "Giga", online: false },
    { party: 2, slot: 14, notes: "Drop E after Engage", role: "SUPPORT", weapon: "Rootbound", ign: "", offhand: "", head: "Assassin Hood", chest: "Judicator Armor", boots: "Blink / Royal", cape: "Smuggler", food: "Beef Sandwich 8.2", potion: "Giga", online: false },
    { party: 2, slot: 15, notes: "Scout Enemy", role: "BATTLEMOUNT", weapon: "Bastion", ign: "", offhand: "Mistcaller", head: "Assassin Hood", chest: "Plate armor", boots: "Blink / Royal / Valor", cape: "Smuggler", food: "Beef Sandwich 8.2", potion: "Giga", online: false },
    { party: 2, slot: 16, notes: "Provide mana", role: "BATTLEMOUNT", weapon: "Chariot", ign: "", offhand: "Mistcaller", head: "Assassin Hood", chest: "Plate armor", boots: "Blink / Royal / Valor", cape: "Smuggler", food: "Beef Sandwich 8.2", potion: "Giga", online: false },
    { party: 2, slot: 17, notes: "Look for defensive", role: "SUPPORT", weapon: "Fallen Staff", ign: "", offhand: "", head: "Druid", chest: "Purity / Feyscale", boots: "Stalker / Cleric / Scholar", cape: "Smuggler", food: "Crab Ome.2", potion: "Giga", online: false },
    { party: 2, slot: 18, notes: "Holy Beam, Passive 4", role: "HEALER", weapon: "Fallen Staff", ign: "", offhand: "", head: "Druid", chest: "Purity / Feyscale", boots: "Stalker / Cleric / Scholar", cape: "Lymhurst", food: "Ava Ome 7.2", potion: "Giga", online: false },
    { party: 2, slot: 19, notes: "Holy Orb, Passive 1 Defensive", role: "HEALER", weapon: "Exalted Staff", ign: "", offhand: "", head: "Assassin", chest: "Royal Jacket", boots: "Stalker / Cleric / Scholar", cape: "Lymhurst", food: "Crab Ome.3", potion: "Giga", online: false },
    { party: 2, slot: 20, notes: "Cleanse W", role: "HEALER", weapon: "Rampant Staff", ign: "", offhand: "", head: "Assassin", chest: "Feyscale", boots: "Stalker / Cleric / Scholar", cape: "Lymhurst", food: "Pork Ome 7.2", potion: "Giga", online: false }
];

let activeParty = "1";
let selectedPlayer = null;

const $ = id => document.getElementById(id);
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
    const query = $("search").value.trim().toLowerCase();
    const role = $("roleFilter").value;
    const status = $("statusFilter").value;

    const list = roster.filter(p => {
        const partyMatch =
            activeParty === "all" ||
            String(p.party) === activeParty;

        const text = [
            p.ign, p.role, p.weapon, p.notes,
            p.head, p.chest, p.boots,
            p.cape, p.food, p.potion
        ].join(" ").toLowerCase();

        const queryMatch = !query || text.includes(query);
        const roleMatch = !role || p.role === role;

        const statusMatch =
            !status ||
            (status === "filled"
                ? !!p.ign.trim()
                : !p.ign.trim());

        return partyMatch && queryMatch &&
            roleMatch && statusMatch;
    });

    $("sectionTitle").textContent =
        activeParty === "all"
            ? "ALL PARTIES"
            : `PARTY ${activeParty}`;

    $("sectionSubtitle").textContent =
        activeParty === "all"
            ? "All assigned roles and equipment"
            : "Assigned roles and equipment";

    $("roster").innerHTML = list.length
        ? list.map(cardHTML).join("")
        : '<div class="empty">No roster slots match your filters.</div>';

    updateStats();
}
function getMyRegistration() {
    const myIgn = currentUser.ign.trim().toLowerCase();

    return roster.find(r =>
        r.ign.trim().toLowerCase() === myIgn
    );
}
function transferTo(party, slot) {
    const target = roster.find(p =>
        p.party === party && p.slot === slot
    );

    if (!target || target.ign.trim()) {
        alert("This roster slot is no longer available.");
        return;
    }

    if (!getMyRegistration()) {
        alert("You don't have an existing registration to transfer.");
        return;
    }

    openTransfer();

    $("transferTargetSlot").value = `${party}-${slot}`;
}
function cardHTML(p) {
    const filled = !!p.ign.trim();
    const myRegistration = getMyRegistration();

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
                <div class="number">${String(p.slot).padStart(2, "0")}</div>

                <div>
                    <div class="role">
                        PARTY ${p.party} · ${esc(p.role)}
                    </div>

                    <div class="weapon">
                        ${esc(p.weapon || "Weapon not specified")}
                    </div>

                    ${filled
                        ? `<div class="player">♟ ${esc(p.ign)}</div>`
                        : `<div class="empty-player">not registered</div>`
                    }
                </div>
            </div>

            <span class="slot-state ${filled ? "filled" : "open"}">
                ${filled ? "Registered" : "Available"}
            </span>
        </div>

        <div class="details">
            ${details.map(([k, v]) => `
                <div class="detail">
                    <b>${k}</b>
                    <span>${esc(v || "—")}</span>
                </div>
            `).join("")}
        </div>

        ${p.notes ? `<div class="note">✦ ${esc(p.notes)}</div>` : ""}

        ${!filled
            ? `<div class="slot-actions">
                <button class="btn primary"
                    ${!myRegistration && !registrationAvailable ? "disabled" : ""}
                    onclick="${myRegistration
                        ? `transferTo(${p.party},${p.slot})`
                        : `openRegister(${p.party},${p.slot})`
                    }">
                    ${myRegistration
                        ? "TRANSFER REGISTRATION"
                        : registrationAvailable
                            ? "REGISTER"
                            : "REGISTRATION CLOSED"
                    }
                </button>
            </div>`
            : `<div class="slot-actions">
                ${currentUser?.role === true
                    ? `<button class="btn remove-btn"
                        onclick="adminRemoveRegistration(${p.party},${p.slot})">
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
        const { data, error } = await supabaseClient.rpc(
            "register_roster_slot",
            {
                p_ign: currentUser.ign,
                p_party: selectedPlayer.party,
                p_slot: selectedPlayer.slot,
                p_weapon: selectedPlayer.weapon
            }
        );

        if (error) throw error;

        if (!data || !data.success) {
            throw new Error(
                data?.message || "Registration failed."
            );
        }

        closeRegister();

        await loadRoster();

    } catch (error) {
        console.error("Registration error:", error);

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
    try {
        const { data, error } = await supabaseClient.rpc(
            "get_roster_registrations"
        );

        if (error) throw error;

        roster.forEach(player => {
            player.ign = "";
        });

        (data || []).forEach(registration => {
            const player = roster.find(p =>
                p.party === Number(registration.party) &&
                p.slot === Number(registration.slot)
            );

            if (player) {
                player.ign = registration.ign;
            }
        });

        const connectionTag = $("connectionTag");

        if (connectionTag) {
            connectionTag.textContent = "SUPABASE CONNECTED";
            connectionTag.style.color = "var(--green)";
        }

    } catch (error) {
        console.error("Roster loading error:", error);

        const connectionTag = $("connectionTag");

        if (connectionTag) {
            connectionTag.textContent = "DATABASE ERROR";
            connectionTag.style.color = "var(--red)";
        }
    }

    render();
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

// ==========================================
// PLAYER: TRANSFER REGISTRATION
// ==========================================

// ==========================================
// PLAYER: TRANSFER TO ANOTHER ROSTER SLOT
// ==========================================


function openTransfer() {
    const currentSlot = getMyRegistration();

    if (!currentSlot) {
        alert("You don't have an existing registration.");
        return;
    }

    const select = $("transferTargetSlot");

    const availableSlots = roster.filter(p =>
        !p.ign.trim() &&
        !(p.party === currentSlot.party &&
          p.slot === currentSlot.slot)
    );

    select.innerHTML =
        '<option value="">Select an available slot</option>' +
        availableSlots.map(p => `
            <option value="${p.party}-${p.slot}">
                Party ${p.party} · Slot ${p.slot}
                — ${esc(p.role)} — ${esc(p.weapon)}
            </option>
        `).join("");

    $("transferCurrentIGN").textContent = currentUser.ign;
    $("transferFeedback").textContent = "";
    $("transferFeedback").className = "feedback";

    $("confirmTransfer").disabled = false;
    $("confirmTransfer").textContent = "CONFIRM TRANSFER";

    $("transferModal").classList.add("show");
}

function transferTo(party, slot) {
    const target = roster.find(p =>
        p.party === party && p.slot === slot
    );

    if (!target || target.ign.trim()) {
        alert("This roster slot is no longer available.");
        return;
    }

    if (!getMyRegistration()) {
        alert("You don't have an existing registration.");
        return;
    }

    openTransfer();

    $("transferTargetSlot").value = `${party}-${slot}`;
}

function closeTransfer() {
    $("transferModal").classList.remove("show");
    $("transferTargetSlot").value = "";
}

async function submitTransfer() {
    if (transferring) return;

    const destination = $("transferTargetSlot").value;
    const btn = $("confirmTransfer");
    const feedback = $("transferFeedback");

    if (!destination) {
        feedback.textContent = "Please select a destination roster.";
        feedback.className = "feedback error";
        return;
    }

    const [party, slot] = destination.split("-").map(Number);

    const targetPlayer = roster.find(p =>
        p.party === party && p.slot === slot
    );

    if (!targetPlayer || targetPlayer.ign.trim()) {
        feedback.textContent = "This slot is no longer available.";
        feedback.className = "feedback error";
        return;
    }

    if (!getMyRegistration()) {
        feedback.textContent = "Your current registration was not found.";
        feedback.className = "feedback error";
        return;
    }

    transferring = true;
    btn.disabled = true;
    btn.textContent = "TRANSFERRING...";

    try {
        const { data, error } = await supabaseClient.rpc(
            "transfer_roster_registration",
            {
                p_current_ign: currentUser.ign,
                p_target_party: party,
                p_target_slot: slot,
                p_target_weapon: targetPlayer.weapon
            }
        );

        if (error) throw error;

        if (!data?.success) {
            throw new Error(
                data?.message || "Transfer failed."
            );
        }

        await loadRoster();

        feedback.textContent =
            "Registration transferred successfully!";

        feedback.className = "feedback success";

        btn.textContent = "SUCCESS";

        setTimeout(closeTransfer, 1200);

    } catch (error) {
        console.error("Transfer error:", error);

        feedback.textContent =
            error.message || "Unable to transfer registration.";

        feedback.className = "feedback error";

        btn.disabled = false;
        btn.textContent = "CONFIRM TRANSFER";

    } finally {
        transferring = false;
    }
}

// TRANSFER EVENT LISTENERS

$("cancelTransfer").addEventListener(
    "click",
    closeTransfer
);

$("confirmTransfer").addEventListener(
    "click",
    submitTransfer
);

$("transferModal").addEventListener("click", event => {
    if (event.target === $("transferModal")) {
        closeTransfer();
    }
});


function closeTransfer() {
    $("transferModal").classList.remove("show");
    $("transferTargetSlot").value = "";
}

async function submitTransfer() {
    if (transferring) return;

    const destination = $("transferTargetSlot").value;
    const btn = $("confirmTransfer");
    const feedback = $("transferFeedback");

    if (!destination) {
        feedback.textContent = "Please select a roster slot.";
        feedback.className = "feedback error";
        return;
    }

    const [party, slot] = destination.split("-").map(Number);

    const targetPlayer = roster.find(p =>
        p.party === party && p.slot === slot
    );

    if (!targetPlayer || targetPlayer.ign.trim()) {
        feedback.textContent = "This slot is no longer available.";
        feedback.className = "feedback error";
        return;
    }

    if (!getMyRegistration()) {
        feedback.textContent = "Your registration was not found.";
        feedback.className = "feedback error";
        return;
    }

    transferring = true;
    btn.disabled = true;
    btn.textContent = "TRANSFERRING...";

    try {
        const { data, error } = await supabaseClient.rpc(
            "transfer_roster_registration",
            {
                p_current_ign: currentUser.ign,
                p_target_party: party,
                p_target_slot: slot,
                p_target_weapon: targetPlayer.weapon
            }
        );

        if (error) throw error;

        if (!data?.success) {
            throw new Error(data?.message || "Transfer failed.");
        }

        await loadRoster();

        feedback.textContent = "Registration transferred successfully!";
        feedback.className = "feedback success";

        btn.textContent = "SUCCESS";

        setTimeout(closeTransfer, 1000);

    } catch (error) {
        console.error("Transfer error:", error);

        feedback.textContent = error.message || "Transfer failed.";
        feedback.className = "feedback error";

        btn.disabled = false;
        btn.textContent = "CONFIRM TRANSFER";

    } finally {
        transferring = false;
    }
}

$("cancelTransfer").addEventListener("click", closeTransfer);

$("confirmTransfer").addEventListener("click", submitTransfer);

$("transferModal").addEventListener("click", event => {
    if (event.target === $("transferModal")) {
        closeTransfer();
    }
});


function closeTransfer() {
    $("transferModal").classList.remove("show");

    $("transferTargetSlot").value = "";
    $("transferPassword").value = "";
}
let transferring = false;

async function submitTransfer() {
    if (transferring) return;

    const [party, slot] = destination.split("-").map(Number);

    const targetPlayer = roster.find(p =>
        p.party === party && p.slot === slot
    );

    if (!targetPlayer || targetPlayer.ign.trim()) {
        feedback.textContent = "This roster slot is no longer available.";
        feedback.className = "feedback error";
        return;
    }

    if (!getMyRegistration()) {
        feedback.textContent = "You don't have an existing registration to transfer.";
        feedback.className = "feedback error";
        return;
    }

    transferring = true;
    btn.disabled = true;
    btn.textContent = "TRANSFERRING...";

    try {
        const { data, error } = await supabaseClient.rpc(
            "transfer_roster_registration",
            {
                p_current_ign: currentUser.ign,
                p_target_party: party,
                p_target_slot: slot,
                p_target_weapon: targetPlayer.weapon
            }
        );

        if (error) throw error;

        if (!data?.success) {
            throw new Error(data?.message || "Transfer failed.");
        }

        feedback.textContent = "Registration transferred successfully!";
        feedback.className = "feedback success";

        btn.textContent = "SUCCESS";

        await loadRoster();

        setTimeout(closeTransfer, 1500);

    } catch (error) {
        console.error("Transfer error:", error);

        feedback.textContent = error.message || "Transfer failed.";
        feedback.className = "feedback error";

        btn.disabled = false;
        btn.textContent = "Confirm Transfer";

    } finally {
        transferring = false;
    }
}

async function submitTransfer() {
    const destination = $("transferTargetSlot").value;
    const password = $("transferPassword").value;

    const btn = $("confirmTransfer");
    const feedback = $("transferFeedback");

    if (!destination || !password) {
        feedback.textContent = "Please select a roster and enter your password.";
        feedback.className = "feedback error";
        return;
    }

    const [party, slot] = destination.split("-").map(Number);

    const targetPlayer = roster.find(p =>
        p.party === party && p.slot === slot
    );

    if (!targetPlayer || targetPlayer.ign.trim()) {
        feedback.textContent = "This roster slot is no longer available.";
        feedback.className = "feedback error";
        return;
    }

    btn.disabled = true;
    btn.textContent = "TRANSFERRING...";

    try {
        const { data, error } = await supabaseClient.rpc(
            "transfer_roster_registration",
            {
                p_current_ign: currentUser.ign,
                p_current_password: password,
                p_target_party: party,
                p_target_slot: slot,
                p_target_weapon: targetPlayer.weapon
            }
        );

        if (error) throw error;

        if (!data?.success) {
            throw new Error(data?.message || "Transfer failed.");
        }

        feedback.textContent = "Registration transferred successfully!";
        feedback.className = "feedback success";

        btn.textContent = "SUCCESS";

        await loadRoster();

        setTimeout(closeTransfer, 1500);

    } catch (error) {
        console.error("Transfer error:", error);

        feedback.textContent = error.message;
        feedback.className = "feedback error";

        btn.disabled = false;
        btn.textContent = "Confirm Transfer";
    }
}


$("cancelTransfer").addEventListener("click", closeTransfer);

$("confirmTransfer").addEventListener(
    "click",
    submitTransfer
);

$("transferModal").addEventListener("click", event => {
    if (event.target === $("transferModal")) {
        closeTransfer();
    }
});
$("search").addEventListener("input", render);
$("roleFilter").addEventListener("change", render);
$("statusFilter").addEventListener("change", render);

$("cancelRegister").addEventListener("click", closeRegister);

$("confirmRegister").addEventListener("click", submitIGN);

$("registerModal").addEventListener("click", e => {
    if (e.target === $("registerModal")) {
        closeRegister();
    }
});

// ==========================================
// INITIALIZE
// ==========================================

populateRoles();
loadRoster();
loadAvailability();