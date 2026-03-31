/*
 * Title: Sample handler
 * Description: We are handle sample handler
 * Author: Kalidash Odekare
 * Date: 03/28/2026
 */

// dependencies

// module scaffolding
const handler = {};

handler.sampleHandler = (requestPropertises, callback) => {
    console.log(requestPropertises);
    callback(200, {
        messege: 'This is a sample url',
    });
};

module.exports = handler;
