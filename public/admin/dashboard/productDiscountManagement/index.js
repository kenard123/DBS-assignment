window.addEventListener("DOMContentLoaded", function () {
    const token = localStorage.getItem("token");

    // eslint-disable-next-line no-use-before-define
    fetchDiscounts(token);

    const createForm = document.getElementById("create-discount-form");
    const triggerTypeSelect = document.getElementById("triggerType");
    const triggerValueLabel = document.getElementById("triggerValueLabel");
    const productIdLabel = document.getElementById("productIdLabel");
    const productTypeLabel = document.getElementById("productTypeLabel");

    // Dynamic form behavior based on triggerType
triggerTypeSelect.addEventListener("change", function () {
    const type = this.value;

    if (type === "product_qty") {
        triggerValueLabel.style.display = "block";
        triggerValueLabel.querySelector("input").required = true;

        productIdLabel.style.display = "block";
        productIdLabel.querySelector("input").required = true;
        productIdLabel.querySelector("input").value = "";

        productTypeLabel.style.display = "none";
        productTypeLabel.querySelector("select").required = false;
        productTypeLabel.querySelector("select").value = "";

    } else if (type === "cart_total") {
        triggerValueLabel.style.display = "block";
        triggerValueLabel.querySelector("input").required = true;

        productIdLabel.style.display = "none";
        productIdLabel.querySelector("input").required = false;
        productIdLabel.querySelector("input").value = "";

        productTypeLabel.style.display = "none";
        productTypeLabel.querySelector("select").required = false;
        productTypeLabel.querySelector("select").value = "";

    } else if (type === "product_type") {
        triggerValueLabel.style.display = "none";
        triggerValueLabel.querySelector("input").required = false;
        triggerValueLabel.querySelector("input").value = 0;

        productIdLabel.style.display = "none";
        productIdLabel.querySelector("input").required = false;
        productIdLabel.querySelector("input").value = "";

        productTypeLabel.style.display = "block";
        productTypeLabel.querySelector("select").required = true;
        productTypeLabel.querySelector("select").value = "";
    }
});


    // Initialize form display
    triggerTypeSelect.dispatchEvent(new Event("change"));

    // Handle form submission
createForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const formData = Object.fromEntries(new FormData(createForm).entries());

    // Parse numeric fields
    formData.triggerValue = parseFloat(formData.triggerValue);
    formData.discountValue = parseFloat(formData.discountValue);
    if (formData.productId) formData.productId = parseInt(formData.productId, 10);

    // Adjust fields based on triggerType
    if (formData.triggerType === "product_type") {
        formData.triggerValue = 0;
        formData.productId = null;
    } else if (formData.triggerType === "cart_total") {
        formData.productId = null;
        formData.productType = null;
    } else if (formData.triggerType === "product_qty") {
        formData.productType = null;
    }

    // Set discountType to "percent" automatically
    formData.discountType = "percent";

    console.log("Submitting discount data: ", formData);

fetch("/discounts", {
    method: "POST",
    headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(formData)
})
.then(async res => {
    // Try parsing JSON first
    let data;
    const contentType = res.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
        data = await res.json();
    } else {
        data = await res.text(); // fallback if plain text
    }

    if (!res.ok) {
        // If backend sent an error message
        const errorMsg = typeof data === "string" ? data : data.error || "Failed to create discount";
        throw new Error(errorMsg);
    }

    return data;
})
.then(() => {
    alert("Discount created successfully!");
    createForm.reset();
    triggerTypeSelect.dispatchEvent(new Event("change")); // reset form fields
    // eslint-disable-next-line no-use-before-define
    fetchDiscounts(token);
})
.catch(err => {
    console.error(err);
    alert(`Create failed: ${err.message}`);
});
});

});

// Fetch existing discounts
function fetchDiscounts(token) {
    fetch("/discounts/list", {
        headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(body => {
        console.log("Discounts API response:", body);
        if (body.error) throw new Error(body.error);
        // eslint-disable-next-line no-use-before-define
        renderDiscounts(body);
    })
    .catch(err => console.error(err));
}

// Render discounts table
function renderDiscounts(discountsArray) {
    const tbody = document.getElementById("discount-list");
    tbody.innerHTML = "";

    if (!Array.isArray(discountsArray) || discountsArray.length === 0) {
        const tr = document.createElement("tr");
        tr.innerHTML = `<td colspan="10">No discounts found</td>`;
        tbody.appendChild(tr);
        return;
    }

    discountsArray.forEach(discount => {
        const tr = document.createElement("tr");

        tr.innerHTML = `
            <td>${discount.id}</td>
            <td>${discount.type}</td>
            <td>${discount.triggerType}</td>
            <td>${discount.triggerValue}</td>
            <td>${discount.discountType}</td>
            <td>${discount.discountValue}</td>
            <td>${discount.productId || "-"}</td>
            <td>${discount.productType || "-"}</td>
            <td>${discount.active ? "True" : "False"}</td>
            <td>
                <button class="toggle-btn">${discount.active ? "Turn Off" : "Turn On"}</button>
                <button class="delete-btn">Delete</button>
            </td>
        `;

        // eslint-disable-next-line no-use-before-define
        tr.querySelector(".toggle-btn").addEventListener("click", () => toggleDiscount(discount.id, discount.active));
        // eslint-disable-next-line no-use-before-define
        tr.querySelector(".delete-btn").addEventListener("click", () => deleteDiscount(discount.id));

        tbody.appendChild(tr);
    });
}

// Toggle active status
function toggleDiscount(id, currentStatus) {
    const token = localStorage.getItem("token");
    fetch(`/discounts/${id}`, {
        method: "PUT",
        headers: { 
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ active: !currentStatus })
    })
    .then(res => {
        if (!res.ok) throw new Error("Failed to toggle discount");
        return res.json();
    })
    .then(() => {
        alert(`Discount ${currentStatus ? "disabled" : "enabled"} successfully!`);
        fetchDiscounts(token);
    })
    .catch(err => {
        console.error(err);
        alert("Toggle failed");
    });
}

// Delete discount
function deleteDiscount(id) {
    const token = localStorage.getItem("token");
    // eslint-disable-next-line no-restricted-globals
    if (!confirm("Are you sure you want to delete this discount?")) return;

    fetch(`/discounts/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => {
        if (!res.ok) throw new Error("Failed to delete discount");
        alert("Discount deleted successfully!");
        fetchDiscounts(token);
    })
    .catch(err => {
        console.error(err);
        alert("Delete failed");
    });
}
