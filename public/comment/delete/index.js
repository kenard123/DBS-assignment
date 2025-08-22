window.addEventListener('DOMContentLoaded', function () {

    const token = localStorage.getItem('token');
    const commentId = localStorage.getItem('commentId');

    const form = document.querySelector('form'); // Only have 1 form in this HTML
    form.querySelector('input[name=commentId]').value = commentId;

    form.onsubmit = function (e) {
        e.preventDefault(); // prevent using the default submit behavior

        // Make a request to delete the module
        fetch(`/comments/${commentId}`, {
            method: "DELETE",
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        }).then(function (response) {
            if (response.ok) {
                // If successful, redirect to /modules
                alert(`Comment ${commentId} deleted!`);
                // Clear the input field
                form.querySelector("input[name=commentId]").value = "";
                window.location.href = "/product/retrieve/";
            } else {
                // If fail, show the error message
                response.json().then(function (data) {
                    alert(`Error deleting comment ${commentId} - ${data.error}`);
                    window.location.href = "/product/retrieve/";
                });
            }
        })
            .catch(function (error) {
                alert(`Error deleting comment ${commentId}`);
            });
    };

});
