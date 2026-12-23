
const SUPABASE_URL = "https://fmqulwnpuiwrvekjcgho.supabase.co";
const SUPABASE_KEY = "sb_publishable_GWJ29NkHASDIM_hffSLi2A_-MZiiNk0";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

const stateNames = {
    an: "Andhra Pradesh",
    ar: "Arunachal Pradesh",
    as: "Assam",
    bi: "Bihar",
    ch: "Chhattisgarh",
    go: "Goa",
    gu: "Gujarat",
    ha: "Haryana",
    hi: "Himachal Pradesh",
    jh: "Jharkhand",
    ka: "Karnataka",
    ke: "Kerala",
    ma: "Madhya Pradesh",
    mah: "Maharashtra",
    man: "Manipur",
    me: "Meghalaya",
    mi: "Mizoram",
    na: "Nagaland",
    od: "Odisha",
    pu: "Punjab",
    ra: "Rajasthan",
    si: "Sikkim",
    ta: "Tamil Nadu",
    te: "Telangana",
    tr: "Tripura",
    ut: "Uttar Pradesh",
    utt: "Uttarakhand",
    we: "West Bengal",
    anda: "Andaman and Nicobar Islands",
    cha: "Chandigarh",
    dadr: "Dadra and Nagar Haveli and Daman and Diu",
    del: "Delhi",
    jam: "Jammu and Kashmir",
    lad: "Ladakh",
    lak: "Lakshadweep",
    pud: "Puducherry"
};

document.getElementById("submit").addEventListener("click", async function (event) {
    event.preventDefault();

    const ownerName = document.getElementById("ownername").value.trim();
    const email = document.getElementById("email").value.trim();
    const itemName = document.getElementById("itemname").value.trim();
    const description = document.querySelector(".itemdetail").value.trim();
    const lostDate = document.querySelector('input[type="date"]').value;
    const stateCode = document.getElementById("state").value;
    const state = stateNames[stateCode];

    if (!ownerName || !email || !itemName || !description || !lostDate || !state) {
        alert("Please fill in all the fields.");
        return;
    }

    const itemId = crypto.randomUUID();

    this.disabled = true;
    this.value = "Submitting...";

    try {
        const { error: itemError } = await supabaseClient
            .from("items")
            .insert({
                id: itemId,
                item_name: itemName,
                description: description,
                state: state,
                item_type: "Lost",
                status: "Active",
                lost_date: lostDate
            });

        if (itemError) throw itemError;

        const { error: contactError } = await supabaseClient
            .from("item_contacts")
            .insert({
                item_id: itemId,
                owner_name: ownerName,
                email: email
            });

        if (contactError) throw contactError;

        alert("Your lost item report has been submitted successfully!");

        document.getElementById("ownername").value = "";
        document.getElementById("email").value = "";
        document.getElementById("itemname").value = "";
        document.querySelector(".itemdetail").value = "";
        document.querySelector('input[type="date"]').value = "";
        document.getElementById("state").value = "";

    } catch (error) {
        console.error("Submission error:", error);
        alert("Could not submit your report: " + error.message);
    } finally {
        this.disabled = false;
        this.value = "Submit";
    }
});
