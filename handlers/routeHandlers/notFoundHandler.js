/*
 * Title: Not found handler
 * Description: We are handle 404 not found handler
 * Author: Kalidash Odekare
 * Date: 03/28/2026
 */

// dependencies

// module scaffolding
const handler = {};

handler.notFoundHandler = (requestPropertises, callback) => {
    callback(404, {
        messege: 'Your requested URL was not found',
    });
};

module.exports = handler;
