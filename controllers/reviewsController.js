const { EMPTY_RESULT_ERROR, UNIQUE_VIOLATION_ERROR } = require('../errors');
const reviewsModel = require('../models/reviews');

module.exports.create = function (req, res) {
    console.log("req.user.id:", req.user.memberId);

    const memberId = req.user.memberId;
    const productId = req.body.productId;
    const rating = req.body.rating;
    const reviewText = req.body.reviewText;

    return reviewsModel
        .create(memberId, productId, rating, reviewText)
        .then(function () {
            return res.sendStatus(201);
        })
        .catch(function (error) {
            console.error(error);
            if (error instanceof UNIQUE_VIOLATION_ERROR) {
                return res.status(400).json({ error: error.message });
            }
            return res.status(500).json({ error: error.message });
        });
}

module.exports.deleteById = function (req, res) {
    // Delete module by Code
    const id = req.params.id;
    return reviewsModel
        .deleteById(id)
        .then(function () {
            console.log("delete ok!");
            return res.status(200).json({ msg: "deleted!" });
        })
        .catch(function (error) {
            console.error(error);
            if (error instanceof EMPTY_RESULT_ERROR) {
                // return res.status(404).json({ error: error.message });
                return res.status(404).json({ error: "No such review!" });
            }
            return res.status(500).json({ error: error.message });
        });
}

module.exports.updateById = function (req, res) {
    console.log("req.params: ", req.params);
    // You can decide where you want to put the Credit in the Request
    // Implement Update module by Code and the credit is in req.body
    const reviewId = req.params.id;
    const rating = req.body.rating;
    const reviewText = req.body.reviewText;
    return reviewsModel
        .updateById(reviewId, rating, reviewText)
        .then(function () {
            console.log("update ok!");
            return res.status(200).json({ msg: "updated!" });
        })
        .catch(function (error) {
            console.error(error);
            if (error instanceof EMPTY_RESULT_ERROR) {
                return res.status(404).json({ error: error.message });
            }
            return res.status(500).json({ error: error.message });
        });
}


module.exports.retrieveAllByMemberId = function (req, res) {
    const memberId = req.user.memberId;
    return reviewsModel
        .retrieveAllByMemberId(memberId)
        .then(function (reviews) {
            return res.json({ reviews: reviews });
        })
        .catch(function (error) {
            console.error(error);
            return res.status(500).json({ error: error.message });
        });
}

module.exports.retrieveAllByProductId = function (req, res) {
    const productId = req.params.productId;
    return reviewsModel
        .retrieveAllByProductId(productId)
        .then(function (reviews) {
            return res.json({ reviews: reviews });
        })
        .catch(function (error) {
            console.error(error);
            if (error instanceof EMPTY_RESULT_ERROR) {
                return res.status(404).json({ error: error.message });
            }
            return res.status(500).json({ error: error.message });
        });
}