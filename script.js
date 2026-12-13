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

    $("totalSlots").textContent = roster.length;
    $("filledSlots").textContent = filled;
    $("openSlots").textContent = roster.length - filled;
    $("onlineSlots").textContent =
        roster.filter(p => p.online).length;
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

    $("visibleCount").textContent =
        `${list.length} SLOT${list.length === 1 ? "" : "S"}`;

    $("roster").innerHTML = list.length
        ? list.map(cardHTML).join("")
        : '<div class="empty">No roster slots match your filters.</div>';

    updateStats();
}

function cardHTML(p) {
    const filled = !!p.ign.trim();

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
            onclick="openRegister(${p.party},${p.slot})">
            Register
        </button>
    </div>`
            : currentUser?.role === true
                ? `<div class="slot-actions">
            <button class="btn remove-btn"
                onclick="adminRemoveRegistration(${p.party},${p.slot})">
                Remove Registration
            </button>
        </div>`
                : ""
        }
    </article>`;
}

// ==========================================
// REGISTRATION MODAL
// ==========================================

function openRegister(party, slot) {
    selectedPlayer = roster.find(
        p => p.party === party && p.slot === slot
    );

    if (!selectedPlayer || selectedPlayer.ign.trim()) return;

    $("modalTitle").textContent =
        `Party ${party} · Slot ${slot}`;

    $("modalDescription").textContent =
        `${selectedPlayer.role} — ${selectedPlayer.weapon}`;

    $("loggedInIGN").textContent = selectedPlayer.weapon;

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




async function adminRemoveRegistration(party, slot) {

    if (currentUser?.role !== true) {
        alert("Admin access only!");
        return;
    }

    const player = roster.find(p =>
        p.party === party && p.slot === slot
    );

    if (!player || !player.ign.trim()) {
        alert("No registered player found.");
        return;
    }

    if (!confirm(`Remove ${player.ign}'s registration?`)) {
        return;
    }

    try {
        const playerIGN = player.ign.trim();

        // Clear register field
        const { error } = await supabaseClient
            .from("user")
            .update({ register: null })
            .eq("ign", playerIGN);

        if (error) throw error;

        // Reload database roster
        await loadRoster();

        alert(`${playerIGN}'s registration has been removed!`);

    } catch (error) {
        console.error("Remove registration error:", error);
        alert("Unable to remove registration: " + error.message);
    }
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

        // Clear existing in-memory registrations
        roster.forEach(player => {
            player.ign = "";
        });

        // Apply database registrations
        (data || []).forEach(registration => {
            const player = roster.find(p =>
                p.party === Number(registration.register_party) &&
                p.slot === Number(registration.register_slot)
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
