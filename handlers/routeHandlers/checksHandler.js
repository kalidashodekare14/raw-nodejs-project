/*
 * Title: Checks handler
 * Description: We are handle checks
 * Author: Kalidash Odekare
 * Date: 03/28/2026
 */

// dependencies
const data = require('../../lib/data');
const { parseJSON, crateRandomString } = require('../../helpers/utilities');
const tokenHandler = require('./tokenHandler');
const { maxChecks } = require('../../helpers/environment');
// module scaffolding
const handler = {};

handler.checkHandler = (requestPropertises, callback) => {
    // handle method
    const acceptMehtods = ['get', 'post', 'put', 'delete'];
    if (acceptMehtods.indexOf(requestPropertises.method) > -1) {
        handler._check[requestPropertises.method](requestPropertises, callback);
    } else {
        callback(405);
    }
};

handler._check = {};

handler._check.post = (requestPropertises, callback) => {
    // validation checks
    const protocol =
        typeof requestPropertises.body.protocol === 'string' &&
        ['http', 'https'].indexOf(requestPropertises.body.protocol) > -1
            ? requestPropertises.body.protocol
            : false;
    const url =
        typeof requestPropertises.body.url === 'string' &&
        requestPropertises.body.url.trim().length > 0
            ? requestPropertises.body.url
            : false;

    const method =
        typeof requestPropertises.body.method === 'string' &&
        ['GET', 'POST', 'PUT', 'DELETE'].indexOf(requestPropertises.body.method) > -1
            ? requestPropertises.body.method
            : false;

    const successCodes =
        typeof requestPropertises.body.successCodes === 'object' &&
        requestPropertises.body.successCodes instanceof Array
            ? requestPropertises.body.successCodes
            : false;

    const timeoutSeconds =
        typeof requestPropertises.body.timeoutSeconds === 'number' &&
        requestPropertises.body.timeoutSeconds % 1 === 0 &&
        requestPropertises.body.timeoutSeconds >= 1 &&
        requestPropertises.body.timeoutSeconds <= 5
            ? requestPropertises.body.timeoutSeconds
            : false;

    if (protocol && url && method && successCodes && timeoutSeconds) {
        // verify token
        const token =
            typeof requestPropertises.headersObject.token === 'string'
                ? requestPropertises.headersObject.token
                : false;
        data.read('tokens', token, (err, tokenData) => {
            if (!err && tokenData) {
                const userPhone = parseJSON(tokenData).phone;
                data.read('users', userPhone, (err, userData) => {
                    if (!err && userData) {
                        // verify token
                        tokenHandler._token.verify(token, userPhone, (isValidToken) => {
                            if (isValidToken) {
                                const userObject = parseJSON(userData);
                                const userChecks =
                                    typeof userObject.checks === 'object' &&
                                    userObject.checks instanceof Array
                                        ? userObject.checks
                                        : [];
                                if (userChecks.length < maxChecks) {
                                    const checkId = crateRandomString(20);
                                    const checkObject = {
                                        id: checkId,
                                        userPhone,
                                        protocol,
                                        url,
                                        method,
                                        successCodes,
                                        timeoutSeconds,
                                    };

                                    // store the object
                                    data.create('checks', checkId, checkObject, (err) => {
                                        if (!err) {
                                            userObject.checks = userChecks;
                                            userObject.checks.push(checkId);
                                            // save the data
                                            data.update('users', userPhone, userObject, (err) => {
                                                if (!err) {
                                                    // return the data about the new check
                                                    callback(200, checkObject);
                                                } else {
                                                    callback(500, {
                                                        error: 'There was a problem in the server side!',
                                                    });
                                                }
                                            });
                                        } else {
                                            callback(500, {
                                                error: 'There was a problem in the server side!',
                                            });
                                        }
                                    });
                                } else {
                                    callback(401, {
                                        error: 'Userhas already reached max check limit!',
                                    });
                                }
                            } else {
                                callback(403, {
                                    error: 'Authentication problem!',
                                });
                            }
                        });
                    } else {
                        callback(403, {
                            error: 'User not found!',
                        });
                    }
                });
            } else {
                callback(403, {
                    error: 'Authentication problem!',
                });
            }
        });
    } else {
        callback(400, {
            error: 'You have a problem in your request',
        });
    }
};

handler._check.get = (requestPropertises, callback) => {
    // validation phone
    const id =
        typeof requestPropertises.queryStringObject.id === 'string' &&
        requestPropertises.queryStringObject.id.trim().length === 20
            ? requestPropertises.queryStringObject.id
            : false;
    if (id) {
        data.read('checks', id, (err, checkData) => {
            if (!err && checkData) {
                const token =
                    typeof requestPropertises.headersObject.token === 'string'
                        ? requestPropertises.headersObject.token
                        : false;
                tokenHandler._token.verify(
                    token,
                    parseJSON(checkData).userPhone,
                    (isValidToken) => {
                        if (isValidToken) {
                            callback(200, parseJSON(checkData));
                        } else {
                            callback(403, {
                                error: 'Authentication failure!',
                            });
                        }
                    }
                );
            } else {
                callback(500, {
                    error: 'You have a problem in your request',
                });
            }
        });
    } else {
        callback(400, {
            error: 'You have a problem in your request',
        });
    }
};

handler._check.put = (requestPropertises, callback) => {
    const id =
        typeof requestPropertises.body.id === 'string' &&
        requestPropertises.body.id.trim().length === 20
            ? requestPropertises.body.id
            : false;

    // validation checks
    const protocol =
        typeof requestPropertises.body.protocol === 'string' &&
        ['http', 'https'].indexOf(requestPropertises.body.protocol) > -1
            ? requestPropertises.body.protocol
            : false;
    const url =
        typeof requestPropertises.body.url === 'string' &&
        requestPropertises.body.url.trim().length > 0
            ? requestPropertises.body.url
            : false;

    const method =
        typeof requestPropertises.body.method === 'string' &&
        ['GET', 'POST', 'PUT', 'DELETE'].indexOf(requestPropertises.body.method) > -1
            ? requestPropertises.body.method
            : false;

    const successCodes =
        typeof requestPropertises.body.successCodes === 'object' &&
        requestPropertises.body.successCodes instanceof Array
            ? requestPropertises.body.successCodes
            : false;

    const timeoutSeconds =
        typeof requestPropertises.body.timeoutSeconds === 'number' &&
        requestPropertises.body.timeoutSeconds % 1 === 0 &&
        requestPropertises.body.timeoutSeconds >= 1 &&
        requestPropertises.body.timeoutSeconds <= 5
            ? requestPropertises.body.timeoutSeconds
            : false;

    if (id) {
        if (protocol || url || method || successCodes || timeoutSeconds) {
            data.read('checks', id, (err, checkData) => {
                if (!err && checkData) {
                    const checkObject = parseJSON(checkData);
                    const token =
                        typeof requestPropertises.headersObject.token === 'string'
                            ? requestPropertises.headersObject.token
                            : false;
                    tokenHandler._token.verify(token, checkObject.userPhone, (isValidToken) => {
                        if (isValidToken) {
                            if (protocol) {
                                checkObject.protocol = protocol;
                            }
                            if (url) {
                                checkObject.url = url;
                            }
                            if (method) {
                                checkObject.method = method;
                            }
                            if (successCodes) {
                                checkObject.successCodes = successCodes;
                            }
                            if (timeoutSeconds) {
                                checkObject.timeoutSeconds = timeoutSeconds;
                            }
                            // save the data
                            data.update('checks', id, checkObject, (err) => {
                                if (!err) {
                                    callback(200);
                                } else {
                                    callback(500, {
                                        error: 'There was a server side error!',
                                    });
                                }
                            });
                        } else {
                            callback(403, {
                                error: 'Authentication error!',
                            });
                        }
                    });
                } else {
                    callback(500, {
                        error: 'There was a problem in the server side!',
                    });
                }
            });
        } else {
            callback(400, {
                error: 'You must provide at least one field to update!',
            });
        }
    } else {
        callback(400, {
            error: 'You have a problem in your request',
        });
    }
};

handler._check.delete = (requestPropertises, callback) => {
    const id =
        typeof requestPropertises.queryStringObject.id === 'string' &&
        requestPropertises.queryStringObject.id.trim().length === 20
            ? requestPropertises.queryStringObject.id
            : false;
    if (id) {
        data.read('checks', id, (err, checkData) => {
            if (!err && checkData) {
                const token =
                    typeof requestPropertises.headersObject.token === 'string'
                        ? requestPropertises.headersObject.token
                        : false;
                tokenHandler._token.verify(
                    token,
                    parseJSON(checkData).userPhone,
                    (isValidToken) => {
                        if (isValidToken) {
                            data.delete('checks', id, (err) => {
                                if (!err) {
                                    data.read(
                                        'users',
                                        parseJSON(checkData).userPhone,
                                        (err, userData) => {
                                            const userObject = parseJSON(userData);
                                            if (!err && userData) {
                                                const userChecks =
                                                    typeof userObject.checks === 'object' &&
                                                    userObject.checks instanceof Array
                                                        ? userObject.checks
                                                        : [];
                                                const checkPosition = userChecks.indexOf(id);
                                                if (checkPosition > -1) {
                                                    userChecks.splice(checkPosition, 1);
                                                    // resave the data
                                                    userObject.checks = userChecks;
                                                    data.update(
                                                        'users',
                                                        userObject.phone,
                                                        userObject,
                                                        (err) => {
                                                            if (!err) {
                                                                callback(200);
                                                            } else {
                                                                callback(500, {
                                                                    error: 'There was a server side problem!',
                                                                });
                                                            }
                                                        }
                                                    );
                                                } else {
                                                    callback(500, {
                                                        error: 'The check id that you are trying to remove is not found in user!',
                                                    });
                                                }
                                            } else {
                                                callback(500, {
                                                    error: 'The check id that you are trying to remove is not found in user!',
                                                });
                                            }
                                        }
                                    );
                                } else {
                                    callback(500, {
                                        error: 'There was a server side problem!',
                                    });
                                }
                            });
                        } else {
                            callback(403, {
                                error: 'Authentication failure!',
                            });
                        }
                    }
                );
            } else {
                callback(500, {
                    error: 'You have a problem in your request',
                });
            }
        });
    } else {
        callback(400, {
            error: 'You have a problem in your request',
        });
    }
};

module.exports = handler;
