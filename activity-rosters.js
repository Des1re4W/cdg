const DEFAULT_ACTIVITY_ROSTERS = {
    "STATIC": {
        name: "Static Dungeon",
        partyName: "Static Party 1",
        maxMembers: STATIC_ROSTER.length,
        members: STATIC_ROSTER
    },

    "GOLD CHEST": {
        name: "Gold Chest",
        partyName: "Gold Chest Party 1",
        maxMembers: GOLD_CHEST_ROSTER.length,
        members: GOLD_CHEST_ROSTER
    }
};


const STATIC_ROSTER = [
    {
        party: 1,
        slot: 1,
        notes: "MAIN TANK",
        role: "TANK",
        weapon: "Incubus Mace",
        ign: "",
        offhand: "",
        head: "Soldier Helmet",
        chest: "Guardian Armor",
        shoes: "Royal Boots"
    },
    {
        party: 1,
        slot: 2,
        notes: "MAIN HEALER",
        role: "HEALER",
        weapon: "Fallen Staff",
        ign: "",
        offhand: "",
        head: "Graveguard Helmet",
        chest: "Royal Jacket",
        shoes: "Scholar Sandals"
    },
    {
        party: 1,
        slot: 3,
        notes: "SUPPORT",
        role: "SUPPORT",
        weapon: "Shadowcaller",
        ign: "",
        offhand: "",
        head: "Druid Cowl",
        chest: "Royal Jacket",
        shoes: "Royal Sandals"
    },
    {
        party: 1,
        slot: 4,
        notes: "AREA DAMAGE",
        role: "AOE DPS",
        weapon: "Blazing Staff",
        ign: "",
        offhand: "",
        head: "Scholar Cowl",
        chest: "Druid Robe",
        shoes: "Royal Sandals"
    },
    {
        party: 1,
        slot: 5,
        notes: "RANGED DAMAGE",
        role: "RANGED DPS",
        weapon: "Bow of Badon",
        ign: "",
        offhand: "",
        head: "Assassin Hood",
        chest: "Druid Robe",
        shoes: "Royal Sandals"
    }
];


const GOLD_CHEST_ROSTER = [
    {
        party: 1,
        slot: 1,
        notes: "MAIN TANK AND CALLER",
        role: "TANK",
        weapon: "Heavy Mace",
        ign: "",
        offhand: "",
        head: "Soldier Helmet",
        chest: "Guardian Armor",
        shoes: "Royal Boots"
    },
    {
        party: 1,
        slot: 2,
        notes: "MAIN HEALER",
        role: "HEALER",
        weapon: "Great Holy Staff",
        ign: "",
        offhand: "",
        head: "Graveguard Helmet",
        chest: "Royal Jacket",
        shoes: "Scholar Sandals"
    },
    {
        party: 1,
        slot: 3,
        notes: "ARCANE SUPPORT",
        role: "SUPPORT",
        weapon: "Great Arcane Staff",
        ign: "",
        offhand: "",
        head: "Fiend Cowl",
        chest: "Royal Jacket",
        shoes: "Scholar Sandals"
    },
    {
        party: 1,
        slot: 4,
        notes: "MELEE DAMAGE",
        role: "MELEE DPS",
        weapon: "Halberd",
        ign: "",
        offhand: "",
        head: "Scholar Cowl",
        chest: "Hellion Jacket",
        shoes: "Royal Sandals"
    },
    {
        party: 1,
        slot: 5,
        notes: "RANGED DAMAGE",
        role: "RANGED DPS",
        weapon: "Longbow",
        ign: "",
        offhand: "",
        head: "Assassin Hood",
        chest: "Druid Robe",
        shoes: "Royal Sandals"
    },
    {
        party: 1,
        slot: 6,
        notes: "SCOUT AND RANGED DAMAGE",
        role: "SCOUT",
        weapon: "Bow of Badon",
        ign: "",
        offhand: "",
        head: "Assassin Hood",
        chest: "Assassin Jacket",
        shoes: "Royal Sandals"
    },
    {
        party: 1,
        slot: 7,
        notes: "AREA DAMAGE",
        role: "AOE DPS",
        weapon: "Great Fire Staff",
        ign: "",
        offhand: "",
        head: "Scholar Cowl",
        chest: "Druid Robe",
        shoes: "Royal Sandals"
    }
];
