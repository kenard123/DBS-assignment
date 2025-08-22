// you can modify the code 
// you will need to add code to handle the form submission

window.addEventListener('DOMContentLoaded', function () {

    const token = localStorage.getItem('token');
    const cartId = localStorage.getItem('cartId');

    const form = document.querySelector('form'); // Only have 1 form in this HTML
    form.querySelector('input[name=cartId]').value = cartId;

    form.onsubmit = function (e) {
        e.preventDefault(); // prevent using the default submit behavior

        // Make a request to delete the module
        fetch(`/carts/${cartId}`, {
            method: "DELETE",
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        }).then(function (response) {
            if (response.ok) {
                // If successful, redirect to /modules
                alert(`Cart ${cartId} deleted!`);
                // Clear the input field
                form.querySelector("input[name=cartId]").value = "";
                window.location.href = "/cart/retrieve/all/";
            } else {
                // If fail, show the error message
                response.json().then(function (data) {
                    alert(`Error deleting cart ${cartId} - ${data.error}`);
                });
            }
        })
            .catch(function (error) {
                alert(`Error deleting cart ${cartId}`);
            });
    };

});
