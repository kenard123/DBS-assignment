// you can modify the code 
// you will need to add code to handle the form submission

window.addEventListener('DOMContentLoaded', function () {

    const token = localStorage.getItem('token');
    const reviewId = localStorage.getItem('reviewId');


    const form = document.querySelector('form'); // Only have 1 form in this HTML
    form.querySelector('input[name=reviewId]').value = reviewId;
    form.onsubmit = function (e) {
        e.preventDefault(); // prevent using the default submit behavior

        const rating = form.querySelector('select[name=rating]').value;
        const reviewText = form.querySelector('textarea[name=reviewText]').value;

        // update Module credit by Code using fetch API with method PUT
        fetch(`/reviews/${reviewId}`, {
            method: "PUT",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                rating: rating,
                reviewText: reviewText
            }),
        })
            .then(function (response) {
                if (response.ok) {
                    alert(`Review ${reviewId} updated!`);
                    // Clear the input field
                    form.querySelector("select[name=rating]").value = "";
                    form.querySelector("textArea[name=reviewText]").value = "";

                    window.location.href = "/review/retrieve/all/";
                } else {
                    // If fail, show the error message
                    response.json().then(function (data) {
                        alert(`Error updating review ${reviewId}: Please fill in all fields`);
                    });
                }
            })
            .catch(function (error) {
                alert(`Error updating review ${reviewId}`);
            });
    };
});
