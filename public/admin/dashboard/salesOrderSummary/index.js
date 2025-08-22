window.addEventListener('DOMContentLoaded', function () {
    const token = localStorage.getItem("token");
    const form = document.querySelector("form");
    const tbody = document.getElementById("product-tbody");

    function fetchSalesOrderSummary(queryParams = "") {

        fetch(`/dashboard/salesOrderSummary?${queryParams}`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
            .then(function (response) {
                return response.json();
            })
            .then(function (body) {
                if (body.error) throw new Error(body.error);
                
                tbody.innerHTML = "";

                const data = body.order;  // Access the array inside the "order" property

                if (Array.isArray(data)) {
                    if (data.length === 0) {
                        tbody.innerHTML = `<tr><td colspan="5">No results found</td></tr>`;
                    } else {
                        data.forEach(item => {
                            const tr = document.createElement("tr");    

                            const tdAgeGroup = document.createElement("td");
                            tdAgeGroup.textContent = item["Age Group"] || "N/A";

                            const tdTotalSpending = document.createElement("td");
                            tdTotalSpending.textContent = item["Total Spending"] != null ? Number(item["Total Spending"]).toFixed(2) : "0.00";

                            const tdMemberCount = document.createElement("td");
                            tdMemberCount.textContent = item["No. of Members"] != null ? item["No. of Members"] : "0";

                            const tdOrderCount = document.createElement("td");
                            tdOrderCount.textContent = item["Total Orders"] != null ? item["Total Orders"] : "0";

                            const tdTotalProductsBought = document.createElement("td");
                            tdTotalProductsBought.textContent = item["Total Products Bought"] != null ? item["Total Products Bought"] : "0";

                            tr.appendChild(tdAgeGroup);
                            tr.appendChild(tdTotalSpending);
                            tr.appendChild(tdMemberCount);
                            tr.appendChild(tdOrderCount);
                            tr.appendChild(tdTotalProductsBought);
                            
                            tbody.appendChild(tr);
                        });
                        // Delay the alert slightly so rendering finishes first
                        setTimeout(() => {
                            alert("Filter applied successfully!");
                        }, 100);
                    }
                } else {
                    tbody.innerHTML = `<tr><td colspan="3">Unexpected response format</td></tr>`;
                    console.error("Expected array but got:", body);
                }
            })
            .catch(function (error) {
                console.error(error);
            });
        }

    // Handle form submission to filter data
    function handleFormSubmission(event) {
        event.preventDefault();

        // Get form values
        const formData = new FormData(form);

        // Build query parameters
        const params = new URLSearchParams();

        let gender = formData.get("Gender");
        if (gender) {
            if (gender === "Male") {
                gender = "M";
            } else if (gender === "Female") {
                gender = "F";
            }
            params.append("gender", gender);
        }

        const minTotalSpending = formData.get("minTotalSpending");
        if (minTotalSpending) {
            params.append("minTotalSpending", minTotalSpending);
        }

        const minMemberTotalSpending = formData.get("minMemberTotalSpending");
        if (minMemberTotalSpending) {
            params.append("minMemberTotalSpending", minMemberTotalSpending);
        }

        const startDate = formData.get("startDate");
        if (startDate) params.append("startDate", startDate);

        const endDate = formData.get("endDate");
        if (endDate) params.append("endDate", endDate);

        // Check if all inputs are empty
        if (!gender || !minTotalSpending || !minMemberTotalSpending || !startDate || !endDate) {
            alert("Please fill in all fields before submitting.");
            return; // Stop submission
        }

        // Fetch filtered data
        fetchSalesOrderSummary(params.toString());
    }

    // Listen to form submit event instead of button click
    form.addEventListener("submit", handleFormSubmission);
});
