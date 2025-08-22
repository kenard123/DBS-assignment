const { EMPTY_RESULT_ERROR, UNIQUE_VIOLATION_ERROR } = require('../errors');
const commentsModel = require('../models/comments');

module.exports.create = function (req, res) {
    console.log("req.user.id:", req.user.memberId);

    const reviewId = req.body.reviewId;
    const memberId = req.user.memberId;
    const commentText = req.body.commentText;
    const commentId = req.body.commentId;

    return commentsModel
        .create(reviewId, memberId, commentText, commentId)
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
    const memberId = req.user.memberId;
    return commentsModel
        .deleteById(id, memberId)
        .then(function () {
            console.log("delete ok!");
            return res.status(200).json({ msg: "deleted!" });
        })
        .catch(function (error) {
            console.error(error);
            if (error instanceof EMPTY_RESULT_ERROR) {
                // return res.status(404).json({ error: error.message });
                return res.status(404).json({ error: "No such comment!" });
            }
            return res.status(500).json({ error: error.message });
        });
}

module.exports.retrieveAllByReviewId = function (req, res) {
    const reviewId = req.params.reviewId;
    return commentsModel
        .retrieveAllByReviewId(reviewId)
        .then(function (comments) {
            return res.json({ comments: comments });
        })
        .catch(function (error) {
            console.error(error);
            if (error instanceof EMPTY_RESULT_ERROR) {
                return res.status(404).json({ error: error.message });
            }
            return res.status(500).json({ error: error.message });
        });
}
