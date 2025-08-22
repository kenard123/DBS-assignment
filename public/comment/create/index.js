window.addEventListener('DOMContentLoaded', function () {   
    sessionStorage.setItem('reloading', 'true'); 
    const token = localStorage.getItem("token");
    const form = document.querySelector('form'); // Only have 1 form in this HTML
    form.onsubmit = function (e) {
        e.preventDefault(); // prevent using the default submit behavior

        const reviewId = localStorage.getItem("reviewId");
        const commentText = document.getElementById("commentText").value;
        const commentId = localStorage.getItem('commentId') || null; // Get existing value first
        if (!commentId) {
            sessionStorage.setItem('commentId', 'null'); 
        }

        if (!commentText) {
            alert("Comment text cannot be empty!");
            return; // Stop the submission
            }

        const allInput = form.querySelectorAll('input, button[type=submit], textArea');
        // Disable inputs
        allInput.forEach((input) => {
            input.disabled = true;
        });

        return fetch('/comments', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                reviewId: reviewId,
                commentText: commentText,
                commentId: commentId
            }),
        })
            .then(function (response) {
                // If not successful (i.e. there's error)
                if (response.status !== 201) return response.json(); // parse body as JSON string

                // Clear inputs
                allInput.forEach((input) => {
                    if (input.type !== 'submit') input.value = '';
                    if (input.tagName === 'TEXTAREA') input.value = '';
                });

                alert(`Comment for Reviw ${reviewId} created!`);

                window.location.href = "/product/retrieve/";
                return null;
            })
            .then(function (body) {
                if (!body) return; // If successfully created, body will be empty
                alert(body.error); // else there's an error
            })
            .finally(function () {
                // Enable inputs
                allInput.forEach((input) => {
                    input.disabled = false;
                });
            });
    };
})
