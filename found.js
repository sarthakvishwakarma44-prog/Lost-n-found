
const SUPABASE_URL = "https://fmqulwnpuiwrvekjcgho.supabase.co";
const SUPABASE_KEY = "sb_publishable_GWJ29NkHASDIM_hffSLi2A_-MZiiNk0";

const db = supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

// State codes taken from your existing lost.html
const stateCodes = {
    andhrapradesh: "an",
    arunachalpradesh: "ar",
    assam: "as",
    bihar: "bi",
    chhattisgarh: "ch",
    goa: "go",
    gujarat: "gu",
    haryana: "ha",
    himachalpradesh: "hi",
    jharkhand: "jh",
    karnataka: "ka",
    kerala: "ke",
    madhyapradesh: "ma",
    maharashtra: "mah",
    manipur: "man",
    meghalaya: "me",
    mizoram: "mi",
    nagaland: "na",
    odisha: "od",
    punjab: "pu",
    rajasthan: "ra",
    sikkim: "si",
    tamilnadu: "ta",
    telangana: "te",
    tripura: "tr",
    uttarpradesh: "ut",
    uttarakhand: "utt",
    westbengal: "we",
    andaman: "anda",
    chandigarh: "cha",
    dadra: "dadr",
    delhi: "del",
    jammu: "jam",
    ladakh: "lad",
    lakshadweep: "lak",
    puducherry: "pud"
};

function normalize(value) {
    return String(value || "").trim().toLowerCase();
}

// Create report containers under your existing state headings
const stateContainers = {};

document.querySelectorAll("h2[id]").forEach(heading => {
    const container = document.createElement("div");

    container.className = "items-container";
    container.id = "items-" + heading.id;

    const divider = heading.nextElementSibling;

    if (divider && divider.tagName === "HR") {
        divider.insertAdjacentElement("afterend", container);
    } else {
        heading.insertAdjacentElement("afterend", container);
    }

    stateContainers[heading.id] = {
        element: container,
        name: heading.id === "chhattisgarh"
            ? "Chhattisgarh"
            : heading.textContent.trim(),
        code: stateCodes[heading.id]
    };
});

// Create an item card safely
function createItemCard(item) {
    const card = document.createElement("div");
    card.className = "item-card";

    const name = document.createElement("h3");
    name.textContent = item.item_name;

    const city = document.createElement("p");
    city.textContent = "City: " + (item.city || "Not specified");

    const description = document.createElement("p");
    description.textContent = item.description || "No description provided.";

    const date = document.createElement("small");
    date.textContent = item.created_at
        ? new Date(item.created_at).toLocaleDateString("en-IN")
        : "";

    card.append(name, city, description, date);

    return card;
}

// Fetch and display reports
async function loadItems() {
    Object.values(stateContainers).forEach(state => {
        state.element.textContent = "Loading reports...";
    });

    const { data, error } = await db
        .from("items")
        .select("id,item_name,description,state,city,item_type,status,created_at")
        .eq("item_type", "Lost")
        .eq("status", "Active")
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Supabase error:", error);

        Object.values(stateContainers).forEach(state => {
            state.element.textContent = "Unable to load reports.";
        });

        return;
    }

    Object.entries(stateContainers).forEach(([id, state]) => {
        const matchingItems = data.filter(item => {
            const savedState = normalize(item.state);

            return (
                savedState === normalize(state.name) ||
                savedState === normalize(state.code)
            );
        });

        state.element.replaceChildren();

        if (matchingItems.length === 0) {
            state.element.textContent = "No lost items reported yet.";
            return;
        }

        matchingItems.forEach(item => {
            state.element.appendChild(createItemCard(item));
        });
    });
}

// Initial loading
loadItems();

// Automatically update when Supabase records change
db.channel("found-items-updates")
    .on(
        "postgres_changes",
        {
            event: "*",
            schema: "public",
            table: "items"
        },
        () => {
            loadItems();
        }
    )
    .subscribe();
