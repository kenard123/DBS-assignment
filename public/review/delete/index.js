// you can modify the code 
// you will need to add code to handle the form submission

window.addEventListener('DOMContentLoaded', function () {

    const token = localStorage.getItem('token');
    const reviewId = localStorage.getItem('reviewId');

    const form = document.querySelector('form'); // Only have 1 form in this HTML
    form.querySelector('input[name=reviewId]').value = reviewId;

    form.onsubmit = function (e) {
        e.preventDefault(); // prevent using the default submit behavior

        // Make a request to delete the module
        fetch(`/reviews/${reviewId}`, {
            method: "DELETE",
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        }).then(function (response) {
            if (response.ok) {
                // If successful, redirect to /modules
                alert(`Review ${reviewId} deleted!`);
                // Clear the input field
                form.querySelector("input[name=reviewId]").value = "";
                window.location.href = "/review/retrieve/all";
            } else {
                // If fail, show the error message
                response.json().then(function (data) {
                    alert(`Error deleting review ${reviewId} - ${data.error}`);
                });
            }
        })
            .catch(function (error) {
                alert(`Error deleting review ${reviewId}`);
            });
    };

});
