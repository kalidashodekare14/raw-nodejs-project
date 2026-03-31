/*
 * Title: Token handler
 * Description: We are handle tokens
 * Author: Kalidash Odekare
 * Date: 03/31/2026
 */

// dependencies
const data = require('../../lib/data');
const { hash } = require('../../helpers/utilities');
const { parseJSON, crateRandomString } = require('../../helpers/utilities');

// module scaffolding
const handler = {};

handler.tokenHandler = (requestPropertises, callback) => {
    // handle method
    const acceptMehtods = ['get', 'post', 'put', 'delete'];
    if (acceptMehtods.indexOf(requestPropertises.method) > -1) {
        handler._token[requestPropertises.method](requestPropertises, callback);
    } else {
        callback(405);
    }
};

handler._token = {};

handler._token.post = (requestPropertises, callback) => {
    // User Input validation
    const phone =
        typeof requestPropertises.body.phone === 'string' &&
        requestPropertises.body.phone.trim().length === 11
            ? requestPropertises.body.phone
            : false;
    const password =
        typeof requestPropertises.body.password === 'string' &&
        requestPropertises.body.password.trim().length > 0
            ? requestPropertises.body.password
            : false;

    if (phone && password) {
        // read the file
        data.read('users', phone, (err, userData) => {
            const userObject = parseJSON(userData);
            if (hash(password) === userObject.password) {
                const tokenId = crateRandomString(20);
                const exires = Date.now() + 60 * 60 * 1000;
                const tokenObject = {
                    phone,
                    id: tokenId,
                    exires,
                };
                // store the data
                data.create('tokens', tokenId, tokenObject, (err) => {
                    if (!err) {
                        callback(200, tokenObject);
                    } else {
                        callback(400, {
                            error: 'There was a problem in the server side!',
                        });
                    }
                });
            } else {
                callback(400, {
                    error: 'Password is not valid!',
                });
            }
        });
    } else {
        callback(400, {
            error: 'You have a problem in your request',
        });
    }
};

handler._token.get = (requestPropertises, callback) => {
    // validation phone
    const id =
        typeof requestPropertises.queryStringObject.id === 'string' &&
        requestPropertises.queryStringObject.id.trim().length === 20
            ? requestPropertises.queryStringObject.id
            : false;
    // read the file
    if (id) {
        data.read('tokens', id, (err, tData) => {
            const tokenData = { ...parseJSON(tData) };
            if (!err && tokenData) {
                callback(200, {
                    data: tokenData,
                });
            } else {
                callback(404, {
                    error: 'Requested token not found!',
                });
            }
        });
    } else {
        callback(404, {
            error: 'Requested token was not found!',
        });
    }
};

handler._token.put = (requestPropertises, callback) => {
    const id =
        typeof requestPropertises.body.id === 'string' &&
        requestPropertises.body.id.trim().length === 20
            ? requestPropertises.body.id
            : false;

    const extend =
        typeof requestPropertises.body.extend === 'boolean' &&
        requestPropertises.body.extend === true
            ? true
            : false;

    if (id && extend) {
        data.read('tokens', id, (err, tokenData) => {
            let tokenObject = parseJSON(tokenData);
            if (tokenObject.exires > Date.now()) {
                tokenObject.exires = Date.now() + 60 * 60 * 1000;
                // store the data
                data.update('tokens', id, tokenObject, (err) => {
                    if (!err) {
                        callback(200);
                    } else {
                        callback(500, {
                            error: 'There was a server side error!',
                        });
                    }
                });
            } else {
                callback(400, {
                    error: 'Token already expired!',
                });
            }
        });
    } else {
        callback(400, {
            error: 'There was a problem in your request',
        });
    }
};

handler._token.delete = (requestPropertises, callback) => {
    // validation phone
    const id =
        typeof requestPropertises.queryStringObject.id === 'string' &&
        requestPropertises.queryStringObject.id.trim().length === 20
            ? requestPropertises.queryStringObject.id
            : false;
    if (id) {
        data.read('tokens', id, (err, tokenData) => {
            if (!err && tokenData) {
                data.delete('tokens', id, (err) => {
                    if (!err) {
                        callback(200, {
                            message: 'Token was successfully deleted!',
                        });
                    } else {
                        callback(500, {
                            error: 'There was a server side error!',
                        });
                    }
                });
            } else {
                callback(500, {
                    error: 'There was a server side error!',
                });
            }
        });
    } else {
        callback(400, {
            error: 'Invalid id. Please try again!',
        });
    }
};

handler._token.verify = (id, phone, callback) => {
    data.read('tokens', id, (err, tokenData) => {
        if (parseJSON(tokenData).phone === phone && parseJSON(tokenData).exires > Date.now()) {
            callback(true);
        } else {
            callback(false);
        }
    });
};

module.exports = handler;
