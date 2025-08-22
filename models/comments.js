const { query } = require('../database');
require('../errors');

module.exports.create = function create(reviewId, memberId, commentText, commentId) {
    return query('CALL create_comment($1, $2, $3, $4)', [reviewId, memberId, commentText, commentId])
    .then(function () {
        console.log('Comment created successfully');
    })
    .catch(function (error) {
        throw error;
    });
};

module.exports.deleteById = function deleteById(id, memberId) {
    return query('CALL delete_comment($1, $2)', [id, memberId])
    .then(function () {
        console.log('Comment deleted successfully');
    })
    .catch(function (error) {
        throw error;
    });
};

module.exports.retrieveAllByReviewId = function retrieveAllByReviewId(reviewId) {
    const sql = `SELECT * FROM get_comments_by_review($1)`;
    return query(sql, [reviewId]).then(function (result) {
        return result.rows;
    });
};