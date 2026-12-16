let currentCompositionId = null;
let compositionSlots = [];
let compositionToCall = null;
const caller$ = id => document.getElementById(id);

// ==========================================
// MODERN NOTIFICATIONS
// ==========================================

let toastTimeout = null;

function showToast(message, type = "info", duration = 3500) {
    const toast = caller$("toast");

    if (!toast) return;

    clearTimeout(toastTimeout);

    toast.textContent = message;
    toast.className = `activity-toast ${type} show`;

    toastTimeout = setTimeout(() => {
        toast.classList.remove("show");
    }, duration);
}

// ==========================================
// MODERN CONFIRMATION DIALOG
// ==========================================

function showConfirm({
    title = "ARE YOU SURE?",
    message = "Please confirm this action.",
    confirmText = "CONFIRM",
    danger = false
} = {}) {
    return new Promise(resolve => {
        const modal = caller$("confirmModal");
        const titleElement = caller$("confirmTitle");
        const messageElement = caller$("confirmMessage");
        const cancelButton = caller$("confirmCancel");
        const proceedButton = caller$("confirmProceed");

        if (!modal || !titleElement || !messageElement ||
            !cancelButton || !proceedButton) {
            resolve(window.confirm(message));
            return;
        }

        titleElement.textContent = title;
        messageElement.textContent = message;
        proceedButton.textContent = confirmText;

        proceedButton.className = danger
            ? "reject-roster-btn"
            : "gold-btn";

        modal.hidden = false;

        let finished = false;

        function close(result) {
            if (finished) return;
            finished = true;

            modal.hidden = true;

            cancelButton.removeEventListener("click", onCancel);
            proceedButton.removeEventListener("click", onProceed);
            modal.removeEventListener("click", onBackdrop);
            document.removeEventListener("keydown", onKeydown);

            resolve(result);
        }

        function onCancel() {
            close(false);
        }

        function onProceed() {
            close(true);
        }

        function onBackdrop(event) {
            if (event.target === modal) {
                close(false);
            }
        }

        function onKeydown(event) {
            if (event.key === "Escape") {
                close(false);
            }
        }

        cancelButton.addEventListener("click", onCancel);
        proceedButton.addEventListener("click", onProceed);
        modal.addEventListener("click", onBackdrop);
        document.addEventListener("keydown", onKeydown);

        proceedButton.focus();
    });
}

function getCallerCredentials() {
    let profile;

    try {
        profile = JSON.parse(sessionStorage.getItem("currentProfile"));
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

function showCompositionFeedback(message, isError = false) {
    const feedback = caller$("compositionFeedback");

    if (!feedback) return;

    feedback.textContent = message;
    feedback.style.color = isError ? "#ff7777" : "#d6b45a";
}

function getRpcCredentials(credentials) {
    return {
        p_ign: credentials.profile.ign,
        p_admin_token: credentials.p_admin_token,
        p_member_token: credentials.p_member_token
    };
}

function createEmptySlots() {
    const slots = [];

    for (let party = 1; party <= 2; party++) {
        for (let slot = 1; slot <= 20; slot++) {
            slots.push({
                party_number: party,
                slot_number: slot,
                ign: "",
                role: "",
                weapon: "",
                offhand: "",
                head: "",
                chest: "",
                shoes: "",
                cape: "",
                food: "",
                potion: "",
                notes: ""
            });
        }
    }

    return slots;
}

function renderPartySlots(partyNumber) {
    const container = caller$(`party${partyNumber}Slots`);

    if (!container) return;

    const fields = [
        ["role", "ROLE"],
        ["weapon", "WEAPON"],
        ["offhand", "OFFHAND"],
        ["head", "HEAD"],
        ["chest", "CHEST"],
        ["shoes", "SHOES"],
        ["cape", "CAPE"],
        ["food", "FOOD"],
        ["potion", "POTION"],
        ["notes", "NOTES"]
    ];

    const table = document.createElement("table");
    table.className = "composition-table";

    const thead = document.createElement("thead");
    const headerRow = document.createElement("tr");

    const slotHeader = document.createElement("th");
    slotHeader.textContent = "SLOT";
    headerRow.appendChild(slotHeader);

    fields.forEach(([field, label]) => {
        const th = document.createElement("th");
        th.textContent = label;
        headerRow.appendChild(th);
    });

    thead.appendChild(headerRow);
    table.appendChild(thead);

    const tbody = document.createElement("tbody");

    for (let slotNumber = 1; slotNumber <= 20; slotNumber++) {
        const row = document.createElement("tr");

        const numberCell = document.createElement("td");
        numberCell.textContent = slotNumber;
        row.appendChild(numberCell);

        fields.forEach(([field]) => {
            const cell = document.createElement("td");
            const input = document.createElement("input");

            input.type = "text";
            input.dataset.party = partyNumber;
            input.dataset.slot = slotNumber;
            input.dataset.field = field;
            input.autocomplete = "off";

            const slotData = compositionSlots.find(
                item =>
                    Number(item.party_number) === partyNumber &&
                    Number(item.slot_number) === slotNumber
            );

            input.value = slotData?.[field] ?? "";

            input.addEventListener("input", () => {
                const target = compositionSlots.find(
                    item =>
                        Number(item.party_number) === partyNumber &&
                        Number(item.slot_number) === slotNumber
                );

                if (target) {
                    target[field] = input.value;
                }
            });

            cell.appendChild(input);
            row.appendChild(cell);
        });

        tbody.appendChild(row);
    }

    table.appendChild(tbody);
    container.replaceChildren(table);
}

function renderCompositionEditor() {
    renderPartySlots(1);
    renderPartySlots(2);
}

function openCompositionEditor(composition = null) {
    currentCompositionId = composition?.id ?? null;

    caller$("compositionEditor").hidden = false;

    caller$("editorTitle").textContent = currentCompositionId
        ? "EDIT COMPOSITION"
        : "NEW COMPOSITION";

    caller$("compositionName").value =
        composition?.composition_name ?? "";

    showCompositionFeedback("");

    renderCompositionEditor();

    caller$("compositionEditor").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

function closeCompositionEditor() {
    currentCompositionId = null;
    compositionSlots = [];

    caller$("compositionEditor").hidden = true;
    caller$("compositionName").value = "";

    showCompositionFeedback("");
}

async function loadCompositionList() {
    const credentials = getCallerCredentials();

    if (!credentials) return;

    const container = caller$("compositionList");

    container.textContent = "Loading compositions...";

    try {
        const { data, error } = await supabaseClient.rpc(
            "composition_list",
            getRpcCredentials(credentials)
        );

        if (error) throw error;
        if (!data?.success) {
            throw new Error(data?.message || "Could not load compositions.");
        }

        const compositions = data.compositions || [];

        container.replaceChildren();

        if (compositions.length === 0) {
            const empty = document.createElement("p");
            empty.textContent = "You haven't created any compositions yet.";
            container.appendChild(empty);
            return;
        }

        compositions.forEach(composition => {
            const item = document.createElement("div");
            item.className = "composition-list-item";

            const info = document.createElement("div");

            const name = document.createElement("strong");
            name.textContent = composition.composition_name;

            const date = document.createElement("p");
            date.textContent = composition.updated_at
                ? `Updated: ${new Date(composition.updated_at).toLocaleString()}`
                : "";

            info.append(name, date);

            const actions = document.createElement("div");
            actions.className = "composition-list-actions";

            const editButton = document.createElement("button");
            editButton.type = "button";
            editButton.className = "gold-btn";
            editButton.textContent = "EDIT";

            editButton.addEventListener("click", () => {
                loadComposition(composition.id);
            });
            const callButton = document.createElement("button");
            callButton.type = "button";
            callButton.className = "gold-btn";
            callButton.textContent = "CALL COMP";

            callButton.addEventListener("click", () => {
                openCallCompositionModal(composition);
            });
            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.className = "reject-roster-btn";
            deleteButton.textContent = "DELETE";

            deleteButton.addEventListener("click", () => {
                deleteComposition(composition.id, composition.composition_name);
            });

            actions.append(editButton, callButton, deleteButton);
            item.append(info, actions);
            container.appendChild(item);
        });

    } catch (error) {
        console.error("Composition list error:", error);
        container.textContent = error.message || "Failed to load compositions.";
    }
}

async function createComposition() {
    const credentials = getCallerCredentials();

    if (!credentials) {
        alert("Your caller session is invalid. Please log in again.");
        return;
    }

    try {
        caller$("newCompositionBtn").disabled = true;

        const { data, error } = await supabaseClient.rpc(
            "composition_create",
            {
                ...getRpcCredentials(credentials),
                p_composition_name: "Untitled Composition"
            }
        );

        if (error) throw error;

        if (!data?.success) {
            throw new Error(data?.message || "Could not create composition.");
        }

        const compositionId = data.composition_id ?? data.id;

        if (!compositionId) {
            throw new Error("Composition created, but no ID was returned.");
        }

        compositionSlots = createEmptySlots();

        await loadCompositionList();

        openCompositionEditor({
            id: compositionId,
            composition_name: "Untitled Composition"
        });

    } catch (error) {
        console.error("Create composition error:", error);
        alert(error.message || "Failed to create composition.");
    } finally {
        caller$("newCompositionBtn").disabled = false;
    }
}

async function loadComposition(compositionId) {
    const credentials = getCallerCredentials();

    if (!credentials) return;

    try {
        showCompositionFeedback("Loading composition...");

        const { data, error } = await supabaseClient.rpc(
            "composition_load",
            {
                ...getRpcCredentials(credentials),
                p_composition_id: compositionId
            }
        );

        if (error) throw error;

        if (!data?.success) {
            throw new Error(data?.message || "Could not load composition.");
        }

        const composition = data.composition;
        const slots = data.slots || [];

        if (!composition) {
            throw new Error("Composition information was not returned.");
        }

        compositionSlots = createEmptySlots().map(emptySlot => {
            const savedSlot = slots.find(
                item =>
                    Number(item.party_number) === emptySlot.party_number &&
                    Number(item.slot_number) === emptySlot.slot_number
            );

            return savedSlot
                ? { ...emptySlot, ...savedSlot }
                : emptySlot;
        });

        openCompositionEditor(composition);

    } catch (error) {
        console.error("Load composition error:", error);
        showCompositionFeedback(error.message, true);
    }
}

async function saveComposition() {
    const credentials = getCallerCredentials();

    if (!credentials) return;

    const compositionName = caller$("compositionName").value.trim();

    if (!compositionName) {
        showCompositionFeedback("Please enter a composition name.", true);
        return;
    }

    if (!currentCompositionId) {
        showCompositionFeedback("No composition selected.", true);
        return;
    }

    if (compositionSlots.length !== 40) {
        showCompositionFeedback("Composition must contain exactly 40 slots.", true);
        return;
    }

    try {
        caller$("saveCompositionBtn").disabled = true;
        showCompositionFeedback("Saving composition...");

        const { data, error } = await supabaseClient.rpc(
            "composition_save",
            {
                ...getRpcCredentials(credentials),
                p_composition_id: currentCompositionId,
                p_composition_name: compositionName,
                p_slots: compositionSlots
            }
        );

        if (error) throw error;

        if (!data?.success) {
            throw new Error(data?.message || "Could not save composition.");
        }

        showCompositionFeedback("Composition saved successfully!");

        await loadCompositionList();

    } catch (error) {
        console.error("Save composition error:", error);
        showCompositionFeedback(error.message || "Save failed.", true);
    } finally {
        caller$("saveCompositionBtn").disabled = false;
    }
}

async function deleteComposition(compositionId, compositionName) {
    const confirmed = await showConfirm({
        title: "DELETE COMPOSITION?",
        message: `Are you sure you want to delete "${compositionName}"?\n\nThis action cannot be undone.`,
        confirmText: "DELETE",
        danger: true
    });

    if (!confirmed) return;

    const credentials = getCallerCredentials();

    if (!credentials) return;

    try {
        const { data, error } = await supabaseClient.rpc(
            "composition_delete",
            {
                ...getRpcCredentials(credentials),
                p_composition_id: compositionId
            }
        );

        if (error) throw error;

        if (!data?.success) {
            throw new Error(data?.message || "Could not delete composition.");
        }

        if (Number(currentCompositionId) === Number(compositionId)) {
            closeCompositionEditor();
        }

        alert("Composition deleted.");
        await loadCompositionList();

    } catch (error) {
        console.error("Delete composition error:", error);
        alert(error.message || "Delete failed.");
    }
}

function openCallCompositionModal(composition) {
    compositionToCall = composition;

    caller$("callCompositionSelectedName").textContent =
        composition.composition_name;

    caller$("callActivityName").value =
        composition.composition_name || "";

    caller$("callActivityDescription").value = "";
    caller$("callActivityDate").value = "";
    caller$("callActivityScheduleDate").value = "";
    caller$("callActivityScheduleTime").value = "";
    caller$("callCompositionFeedback").textContent = "";
    caller$("callCompositionResult").hidden = true;
    caller$("generatedShareLink").value = "";

    caller$("confirmCallComposition").disabled = false;
    caller$("confirmCallComposition").hidden = false;

    caller$("callCompositionModal").hidden = false;

    setTimeout(() => {
        caller$("callActivityName").focus();
    }, 100);
}


function closeCallCompositionModal() {
    caller$("callCompositionModal").hidden = true;
    compositionToCall = null;
}
function setup24HourTimeInput() {
    const timeInput = caller$("callActivityScheduleTime");

    if (!timeInput) return;

    timeInput.addEventListener("input", () => {
        // Keep numbers only, maximum 4 digits
        let digits = timeInput.value.replace(/\D/g, "").slice(0, 4);

        // Automatically insert colon
        if (digits.length > 2) {
            digits = digits.slice(0, 2) + ":" + digits.slice(2);
        }

        timeInput.value = digits;
    });

    timeInput.addEventListener("blur", () => {
        const value = timeInput.value.trim();

        if (!value) return;

        // Require HH:mm
        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) {
            caller$("callCompositionFeedback").textContent =
                "Invalid time. Use 00:00 to 23:59.";

            caller$("callCompositionFeedback").style.color = "#ff7777";
            return;
        }

        caller$("callCompositionFeedback").textContent = "";
    });
}

async function scheduleCompositionActivity() {
    const credentials = getCallerCredentials();

    if (!credentials) {
        alert("Your caller session is invalid. Please log in again.");
        return;
    }

    if (!compositionToCall?.id) {
        caller$("callCompositionFeedback").textContent =
            "Please select a saved composition.";
        return;
    }

    const activityName = caller$("callActivityName").value.trim();
    const description = caller$("callActivityDescription").value.trim();

    const datePart = caller$("callActivityScheduleDate").value;
    const timePart = caller$("callActivityScheduleTime").value.trim();

    if (!activityName) {
        caller$("callCompositionFeedback").textContent =
            "Please enter an activity name.";
        return;
    }

    let scheduledAt = null;

    if (datePart || timePart) {
        if (!datePart || !timePart) {
            caller$("callCompositionFeedback").textContent =
                "Please provide both the schedule date and time.";
            return;
        }

        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(timePart)) {
            caller$("callCompositionFeedback").textContent =
                "Invalid time. Use 24-hour format (00:00 to 23:59).";
            return;
        }

        // Interpret the selected date/time in the user's local timezone
        const parsedDate = new Date(`${datePart}T${timePart}:00`);

        if (Number.isNaN(parsedDate.getTime())) {
            caller$("callCompositionFeedback").textContent =
                "Invalid schedule date or time.";
            return;
        }

        scheduledAt = parsedDate.toISOString();
    }

    const confirmButton = caller$("confirmCallComposition");
    const feedback = caller$("callCompositionFeedback");

    try {
        confirmButton.disabled = true;
        feedback.textContent = "Creating activity and copying roster...";

        const { data, error } = await supabaseClient.rpc(
            "composition_schedule_activity",
            {
                ...getRpcCredentials(credentials),
                p_composition_id: compositionToCall.id,
                p_activity_name: activityName,
                p_description: description || null,
                p_scheduled_at: scheduledAt
            }
        );

        if (error) throw error;

        if (!data?.success) {
            throw new Error(
                data?.message || "Could not schedule composition."
            );
        }

        if (!data.share_code) {
            throw new Error(
                "Activity was created, but the share code was not returned."
            );
        }

        const shareUrl = new URL(
            "/shared-activity.html",
            window.location.origin
        );

        shareUrl.searchParams.set("code", data.share_code);

        caller$("generatedShareLink").value = shareUrl.href;
        caller$("callCompositionResult").hidden = false;

        feedback.textContent =
            `Activity created successfully! Activity ID: ${data.activity_id}`;

        confirmButton.hidden = true;

    } catch (error) {
        console.error("Schedule composition error:", error);

        feedback.textContent =
            error.message || "Failed to schedule composition.";

        confirmButton.disabled = false;
    }
}


async function copyGeneratedShareLink() {
    const link = caller$("generatedShareLink").value;

    if (!link) return;

    try {
        await navigator.clipboard.writeText(link);
        caller$("copyShareLinkBtn").textContent = "COPIED!";
    } catch (error) {
        const input = caller$("generatedShareLink");
        input.focus();
        input.select();

        const copied = document.execCommand("copy");

        caller$("copyShareLinkBtn").textContent =
            copied ? "COPIED!" : "PLEASE COPY THE LINK MANUALLY";
    }
}

function normalizeHeader(header) {
    return String(header || "")
        .trim()
        .toLowerCase()
        .replace(/[\s_-]+/g, "");
}

function getImportedValue(row, aliases) {
    for (const key of Object.keys(row)) {
        if (aliases.includes(normalizeHeader(key))) {
            return String(row[key] ?? "").trim();
        }
    }

    return "";
}

function parseCompositionFile(rows) {
    if (!rows.length) {
        throw new Error("The uploaded file is empty.");
    }

    const slots = createEmptySlots();
    const partyCounters = { 1: 0, 2: 0 };

    rows.forEach((row, index) => {
        const partyValue = getImportedValue(row, ["party", "partynumber"]);
        const party = Number(partyValue);

        if (![1, 2].includes(party)) {
            throw new Error(
                `Invalid PARTY value on row ${index + 2}. Use 1 or 2.`
            );
        }

        partyCounters[party]++;

        if (partyCounters[party] > 20) {
            throw new Error(`Party ${party} contains more than 20 slots.`);
        }

        const slotNumber = partyCounters[party];

        const target = slots.find(
            slot =>
                slot.party_number === party &&
                slot.slot_number === slotNumber
        );

        target.role = getImportedValue(row, ["role"]);
        target.weapon = getImportedValue(row, ["weapon"]);
        target.offhand = getImportedValue(row, ["offhand", "offhanditem"]);
        target.head = getImportedValue(row, ["head", "helmet"]);
        target.chest = getImportedValue(row, ["chest", "armor", "armour"]);
        target.shoes = getImportedValue(row, ["boots", "shoes"]);
        target.cape = getImportedValue(row, ["cape"]);
        target.food = getImportedValue(row, ["food"]);
        target.potion = getImportedValue(row, ["potion"]);
        target.notes = getImportedValue(row, ["notes", "note"]);
    });

    if (partyCounters[1] !== 20 || partyCounters[2] !== 20) {
        throw new Error(
            `Expected 20 rows per party. Found Party 1: ${partyCounters[1]}, Party 2: ${partyCounters[2]}.`
        );
    }

    return slots;
}

async function importCompositionFile(file) {
    const credentials = getCallerCredentials();

    if (!credentials) {
        throw new Error("Caller session is invalid.");
    }

    if (typeof XLSX === "undefined") {
        throw new Error("Excel/CSV library failed to load. Refresh the page.");
    }

    const extension = file.name.split(".").pop().toLowerCase();

    if (!["csv", "xlsx", "xls"].includes(extension)) {
        throw new Error("Please upload a CSV or Excel file.");
    }

    const buffer = await file.arrayBuffer();

    const workbook = XLSX.read(buffer, {
        type: "array",
        raw: false
    });

    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];

    if (!firstSheet) {
        throw new Error("No worksheet found in the uploaded file.");
    }

    const rows = XLSX.utils.sheet_to_json(firstSheet, {
        defval: "",
        raw: false
    });

    const importedSlots = parseCompositionFile(rows);

    const fileName = file.name.replace(/\.[^/.]+$/, "").trim();

    const compositionName = fileName || "Imported Composition";

    const { data, error } = await supabaseClient.rpc(
        "composition_create",
        {
            ...getRpcCredentials(credentials),
            p_composition_name: compositionName
        }
    );

    if (error) throw error;

    if (!data?.success) {
        throw new Error(data?.message || "Could not create composition.");
    }

    const compositionId = data.composition_id ?? data.id;

    if (!compositionId) {
        throw new Error("Composition was created, but no ID was returned.");
    }

    currentCompositionId = compositionId;
    compositionSlots = importedSlots;

    openCompositionEditor({
        id: compositionId,
        composition_name: compositionName
    });

    showCompositionFeedback(
        "File imported successfully! Review the slots, then click SAVE COMPOSITION."
    );

    await loadCompositionList();
}

function setupCompositionImport() {
    const importButton = caller$("importCompositionBtn");
    const fileInput = caller$("compositionFileInput");

    importButton.addEventListener("click", () => {
        fileInput.click();
    });

    fileInput.addEventListener("change", async () => {
        const file = fileInput.files[0];

        if (!file) return;

        importButton.disabled = true;
        importButton.textContent = "IMPORTING...";

        try {
            await importCompositionFile(file);
        } catch (error) {
            console.error("Composition import error:", error);
            alert(error.message || "Failed to import composition.");
        } finally {
            importButton.disabled = false;
            importButton.innerHTML = "<span>↑</span> IMPORT CSV / EXCEL";
            fileInput.value = "";
        }
    });
}
// ==========================================
// ACTIVE COMPOSITION MANAGEMENT
// ==========================================

async function loadMyActiveCompositions() {
    const container = caller$("activeCompositionList");
    const credentials = getCallerCredentials();

    if (!container || !credentials) return;

    container.textContent = "Loading active compositions...";

    try {
        const { data, error } = await supabaseClient.rpc(
            "composition_list_my_active_calls",
            getRpcCredentials(credentials)
        );

        if (error) throw error;

        if (!data?.success) {
            throw new Error(
                data?.message || "Could not load active compositions."
            );
        }

        const activities = data.activities || [];

        container.replaceChildren();

        if (!activities.length) {
            const empty = document.createElement("p");
            empty.textContent = "You have no active compositions.";
            container.appendChild(empty);
            return;
        }

        activities.forEach(activity => {
            const item = document.createElement("div");
            item.className = "composition-list-item";

            const info = document.createElement("div");

            const name = document.createElement("strong");
            name.textContent = activity.activity_name;

            const status = document.createElement("p");
            status.textContent = `STATUS: ${activity.status}`;

            const date = document.createElement("p");
            date.textContent = activity.scheduled_at
                ? `Scheduled: ${new Date(activity.scheduled_at).toLocaleString()}`
                : `Created: ${new Date(activity.created_at).toLocaleString()}`;

            info.append(name, status, date);

            const actions = document.createElement("div");
            actions.className = "composition-list-actions";

            if (activity.share_code) {
                const shareUrl = new URL(
                    "/shared-activity.html",
                    window.location.origin
                );

                shareUrl.searchParams.set("code", activity.share_code);

                const linkInput = document.createElement("input");
                linkInput.type = "text";
                linkInput.readOnly = true;
                linkInput.value = shareUrl.href;
                linkInput.className = "active-composition-link";

                const copyButton = document.createElement("button");
                copyButton.type = "button";
                copyButton.className = "gold-btn";
                copyButton.textContent = "COPY LINK";

                copyButton.addEventListener("click", async () => {
                    try {
                        await navigator.clipboard.writeText(shareUrl.href);
                        copyButton.textContent = "COPIED!";
                    } catch {
                        linkInput.focus();
                        linkInput.select();

                        const copied = document.execCommand("copy");

                        copyButton.textContent = copied
                            ? "COPIED!"
                            : "COPY MANUALLY";
                    }
                });

                actions.append(linkInput, copyButton);
            } else {
                const warning = document.createElement("p");
                warning.textContent =
                    "The original share code is not recoverable from its stored hash.";
                warning.className = "feedback";

                const generateButton = document.createElement("button");
                generateButton.type = "button";
                generateButton.className = "gold-btn";
                generateButton.textContent = "GENERATE LINK";
                generateButton.addEventListener("click", () => {
                    regenerateCompositionShareLink(
                        activity.activity_id,
                        generateButton
                    );
                });

                actions.append(warning, generateButton);
            }

            const removeButton = document.createElement("button");
            removeButton.type = "button";
            removeButton.className = "reject-roster-btn";
            removeButton.textContent = "REMOVE ACTIVE COMP";

            removeButton.addEventListener("click", () => {
                cancelActiveComposition(
                    activity.activity_id,
                    activity.activity_name,
                    removeButton
                );
            });

            actions.appendChild(removeButton);

            item.append(info, actions);
            container.appendChild(item);
        });

    } catch (error) {
        console.error("Active compositions error:", error);
        container.textContent =
            error.message || "Failed to load active compositions.";
    }
}

let activeCompositionChannel = null;
let activeCompositionRefreshTimeout = null;

function startActiveCompositionRealtime() {
    // Prevent duplicate subscriptions
    if (activeCompositionChannel) {
        supabaseClient.removeChannel(activeCompositionChannel);
        activeCompositionChannel = null;
    }

    activeCompositionChannel = supabaseClient
        .channel("caller-active-compositions")
        .on(
            "postgres_changes",
            {
                event: "*",
                schema: "public",
                table: "activities"
            },
            (payload) => {
                console.log(
                    "Activity database update:",
                    payload.eventType,
                    payload.new
                );

                // Combine closely occurring database events
                clearTimeout(activeCompositionRefreshTimeout);

                activeCompositionRefreshTimeout = setTimeout(async () => {
                    try {
                        await loadMyActiveCompositions();
                        console.log("Active compositions refreshed.");
                    } catch (error) {
                        console.error(
                            "Realtime refresh failed:",
                            error
                        );
                    }
                }, 300);
            }
        )
        .subscribe((status, error) => {
            console.log("Composition Realtime status:", status);

            if (error) {
                console.error("Realtime subscription error:", error);
            }
        });
}

// Start the subscription once the page is ready
startActiveCompositionRealtime();

async function regenerateCompositionShareLink(activityId, button) {
    const credentials = getCallerCredentials();

    if (!credentials) {
        alert("Caller session is invalid. Please log in again.");
        return;
    }

    button.disabled = true;
    button.textContent = "RETRIEVING...";

    try {
        // Retrieve the existing share code from the database.
        const { data, error } = await supabaseClient.rpc(
            "composition_regenerate_share_link",
            {
                ...getRpcCredentials(credentials),
                p_activity_id: activityId
            }
        );
        await loadMyActiveCompositions();
        if (error) throw error;

        if (!data?.success || !data.share_code) {
            throw new Error(
                data?.message || "Existing share link not found."
            );
        }

        const shareUrl = new URL(
            "/shared-activity.html",
            window.location.origin
        );

        shareUrl.searchParams.set("code", data.share_code);

        try {
            await navigator.clipboard.writeText(shareUrl.href);
            alert("Existing share link copied successfully!");
        } catch {
            window.prompt(
                "Copy your existing share link:",
                shareUrl.href
            );
        }

        await loadMyActiveCompositions();

    } catch (error) {
        console.error("Retrieve existing share link error:", error);
        alert(error.message || "Failed to retrieve existing share link.");

        button.disabled = false;
        button.textContent = "COPY EXISTING LINK";
    }
}

async function cancelActiveComposition(
    activityId,
    activityName,
    button
) {
    const confirmed = await showConfirm({
        title: "REMOVE ACTIVE COMP?",
        message: `Remove "${activityName}" from active compositions?\n\nYour saved composition will NOT be deleted. Its existing share link will stop working.`,
        confirmText: "REMOVE",
        danger: true
    });

    if (!confirmed) return;

    const credentials = getCallerCredentials();

    if (!credentials) {
        alert("Your caller session is invalid.");
        return;
    }

    try {
        button.disabled = true;
        button.textContent = "REMOVING...";

        const { data, error } = await supabaseClient.rpc(
            "composition_cancel_activity",
            {
                ...getRpcCredentials(credentials),
                p_activity_id: activityId
            }
        );

        if (error) throw error;

        if (!data?.success) {
            throw new Error(
                data?.message || "Could not remove active composition."
            );
        }

        await loadMyActiveCompositions();

    } catch (error) {
        console.error("Remove active composition error:", error);
        alert(error.message || "Failed to remove active composition.");

        button.disabled = false;
        button.textContent = "REMOVE ACTIVE COMP";
    }
}
document.addEventListener("DOMContentLoaded", async () => {
    const profile = getCallerCredentials()?.profile;

    if (!profile) {
        alert("Caller access required. Please log in with an authorized account.");
        window.location.replace("/login");
        return;
    }

    if (typeof supabaseClient === "undefined") {
        console.error("Supabase client was not initialized.");
        return;
    }

    caller$("callerUserBadge").textContent =
        `${profile.ign} | CALLER`;

    caller$("newCompositionBtn").addEventListener(
        "click",
        createComposition
    );

    caller$("saveCompositionBtn").addEventListener(
        "click",
        saveComposition
    );

    caller$("closeEditorBtn").addEventListener(
        "click",
        closeCompositionEditor
    );

    caller$("cancelCompositionBtn").addEventListener(
        "click",
        closeCompositionEditor
    );
    setupCompositionImport();
    setup24HourTimeInput();
    // Composition scheduling modal
    caller$("closeCallComposition").addEventListener(
        "click",
        closeCallCompositionModal
    );

    caller$("cancelCallComposition").addEventListener(
        "click",
        closeCallCompositionModal
    );

    caller$("confirmCallComposition").addEventListener(
        "click",
        scheduleCompositionActivity
    );

    caller$("copyShareLinkBtn").addEventListener(
        "click",
        copyGeneratedShareLink
    );

    caller$("callCompositionModal").addEventListener("click", event => {
        if (event.target.id === "callCompositionModal") {
            closeCallCompositionModal();
        }
    });
    await loadCompositionList();
    await loadMyActiveCompositions();
});
