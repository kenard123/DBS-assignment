// you can modify the code to suit your needs

function fetchProduct(productId) {
    const token = localStorage.getItem("token");

    return fetch(`/products/${productId}`, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    })
        .then(function (response) {
            return response.json();
        })
        .then(function (body) {
            if (body.error) throw new Error(body.error);
            const product = body.product;
            const tbody = document.querySelector("#product-tbody");

            const row = document.createElement("tr");
            row.classList.add("product");
            const nameCell = document.createElement("td");
            const descriptionCell = document.createElement("td");
            const unitPriceCell = document.createElement("td");
            const countryCell = document.createElement("td");
            const productTypeCell = document.createElement("td");
            const imageUrlCell = document.createElement("td");
            const manufacturedOnCell = document.createElement("td");
            
            nameCell.textContent = product.name
            descriptionCell.textContent = product.description;
            unitPriceCell.textContent = product.unitPrice;
            countryCell.textContent = product.country;
            productTypeCell.textContent = product.productType;
            imageUrlCell.innerHTML = `<img src="${product.imageUrl}" alt="Product Image">`;
            manufacturedOnCell.textContent = new Date(product.manufacturedOn).toLocaleString();

            row.appendChild(nameCell);
            row.appendChild(descriptionCell);
            row.appendChild(unitPriceCell);
            row.appendChild(countryCell);
            row.appendChild(productTypeCell);
            row.appendChild(imageUrlCell);
            row.appendChild(manufacturedOnCell);
            tbody.appendChild(row);

            return product;
        })
        .catch(function (error) {
            console.error(error);
        });
}

function fetchProductReviews(productId) {
    const token = localStorage.getItem("token");
    
    let url = `/reviews/${productId}`;

    return fetch(url, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    })
        .then(function (response) {
            return response.json();
        })
        .then(function (body) {
            console.log("API response body:", body);
            if (body.error) throw new Error(body.error);
            const reviews = body.reviews;

            const reviewsContainer = document.querySelector('#reviews-container');

            reviews.forEach(function (review) {
                const reviewDiv = document.createElement('div');
                reviewDiv.classList.add('review-row');
                let ratingStars = '';
                for (let i = 0; i < review.rating; i++) {
                    ratingStars += '⭐';
                }

                reviewDiv.innerHTML += `       
                    <h3>Member Username: ${review.username}</h3>
                    <p>Review ID: ${review.id}</p>
                    <p>Rating: ${ratingStars}</p>
                    <p>Review Text: ${review.reviewtext}</p>
                    <p>Last Updated: ${review.lastupdateddate ? new Date(review.lastupdateddate).toLocaleString():""} </p>
                    <button class="create-button">Add Comment</button>
                    <hr>
                    <h3>Comments:</h3>
                    <div class="comments-container" data-review-id="${review.id}">
                    </div>
                `;

                reviewDiv.querySelector('.create-button').addEventListener('click', function() {
					localStorage.setItem("reviewId", review.id);
                    localStorage.setItem("keepProductId", "true"); 
                    localStorage.removeItem("commentId");
					window.location.href = `/comment/create`;
				});

                reviewsContainer.appendChild(reviewDiv);        

                fetchReviewComments(review.id);
            });
        })
        .catch(function (error) {
            console.error(error);
        });
}

document.addEventListener('DOMContentLoaded', function () {

    const productId = localStorage.getItem("productId");

    fetchProduct(productId)
        .then(function (productData) {
            return fetchProductReviews(productId);
        })
        .then(function () {
            // Both fetchProduct and fetchProductReviews have been called
            console.log('Both fetchProduct and fetchProductReviews have been called');
        })
        .catch(function (error) {
            // Handle error
            console.error(error);
        });
});

function fetchReviewComments(reviewId) {
    const token = localStorage.getItem("token");
    const url = `/comments/${reviewId}`;

    return fetch(url, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    })
    .then(response => response.json())
    .then(body => {
        if (body.error) throw new Error(body.error);

        const comments = body.comments;
        const commentsContainer = document.querySelector(`.comments-container[data-review-id="${reviewId}"]`);
        commentsContainer.innerHTML = ""; // clear loading message

        // Group comments by parent_comment_id
        const commentMap = new Map();
        comments.forEach(comment => {
            const parentId = comment.parentCommentId || null;
            if (!commentMap.has(parentId)) commentMap.set(parentId, []);
            commentMap.get(parentId).push(comment);
        });

        // Recursive function to render comments and their replies
        function renderComments(parentId, container, depth = 0) {
            const commentList = commentMap.get(parentId) || [];

            commentList.forEach(comment => {
                const commentDiv = document.createElement('div');
                commentDiv.classList.add('comment-row');
                commentDiv.style.marginLeft = `${depth * 40}px`; // indent replies

                commentDiv.innerHTML = `
                    <p>
                        ${comment.username}: "${comment.commenttext}" 
                        ${comment.lastcreateddate ? new Date(comment.lastcreateddate).toLocaleString() : ""}
                        <button class="reply-button">Reply</button>
                        <button class="delete-button">Delete</button>
                    </p>
                `;

                commentDiv.querySelector('.reply-button').addEventListener('click', () => {
                    localStorage.setItem("commentId", comment.id);
                    localStorage.setItem("reviewId", reviewId);
                    localStorage.setItem("keepProductId", "true");
                    window.location.href = `/comment/create`;
                });

                commentDiv.querySelector('.delete-button').addEventListener('click', () => {
                    localStorage.setItem("commentId", comment.id);
                    window.location.href = `/comment/delete`;
                });

                container.appendChild(commentDiv);

                // Render replies (children) recursively
                renderComments(comment.id, container, depth + 1);
            });
        }

        // Start rendering from top-level comments (parentId = null)
        renderComments(null, commentsContainer);
    })
    .catch(error => {
        console.error("Failed to fetch review comments:", error);
    });
}
