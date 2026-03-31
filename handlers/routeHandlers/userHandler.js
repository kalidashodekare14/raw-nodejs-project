/*
 * Title: User handler
 * Description: We are handle users
 * Author: Kalidash Odekare
 * Date: 03/28/2026
 */

// dependencies
const data = require('../../lib/data');
const { hash } = require('../../helpers/utilities');
const { parseJSON } = require('../../helpers/utilities');
const tokenHandler = require('./tokenHandler');

// module scaffolding
const handler = {};

handler.userHandler = (requestPropertises, callback) => {
    // handle method
    const acceptMehtods = ['get', 'post', 'put', 'delete'];
    if (acceptMehtods.indexOf(requestPropertises.method) > -1) {
        handler._user[requestPropertises.method](requestPropertises, callback);
    } else {
        callback(405);
    }
};

handler._user = {};
// TODO: Authentication
handler._user.post = (requestPropertises, callback) => {
    // data validation
    console.log(requestPropertises.body);
    const firstName =
        typeof requestPropertises.body.firstName === 'string' &&
        requestPropertises.body.firstName.trim().length > 0
            ? requestPropertises.body.firstName
            : false;
    const lastName =
        typeof requestPropertises.body.lastName === 'string' &&
        requestPropertises.body.lastName.trim().length > 0
            ? requestPropertises.body.lastName
            : false;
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
    const terms =
        typeof requestPropertises.body.terms === 'boolean' && requestPropertises.body.terms === true
            ? requestPropertises.body.terms
            : false;
    if (firstName && lastName && phone && password && terms) {
        // make sure that the user doesn't already exists
        data.read('users', phone, (err) => {
            if (err) {
                // user object data
                const userObject = {
                    firstName,
                    lastName,
                    phone,
                    password: hash(password),
                    terms,
                };
                // create the data
                data.create('users', phone, userObject, (err) => {
                    if (!err) {
                        callback(200, {
                            messege: 'User was created successfully!',
                            data: userObject,
                        });
                    } else {
                        callback(500, {
                            error: 'Could not create user!',
                        });
                    }
                });
            } else {
                callback('Your data already exists');
            }
        });
    } else {
        callback(400, {
            error: 'You have a problem in your request',
        });
    }
};

handler._user.get = (requestPropertises, callback) => {
    // validation phone
    const phone =
        typeof requestPropertises.queryStringObject.phone === 'string' &&
        requestPropertises.queryStringObject.phone.trim().length === 11
            ? requestPropertises.queryStringObject.phone
            : false;
    console.log(phone);
    // read the file
    if (phone) {
        // verify token
        const token =
            typeof requestPropertises.headersObject.token === 'string'
                ? requestPropertises.headersObject.token
                : false;
        console.log('checking token', token);
        tokenHandler._token.verify(token, phone, (tokenId) => {
            if (tokenId) {
                data.read('users', phone, (err, uData) => {
                    const userData = { ...parseJSON(uData) };
                    if (!err && userData) {
                        delete userData.password;
                        callback(200, {
                            data: userData,
                        });
                    } else {
                        callback(404, {
                            error: 'Requested user not found!',
                        });
                    }
                });
            } else {
                callback(403, {
                    error: 'Authentication failure!',
                });
            }
        });
    } else {
        callback(404, {
            error: 'Requested user was not found!',
        });
    }
};

handler._user.put = (requestPropertises, callback) => {
    // validation
    const phone =
        typeof requestPropertises.body.phone === 'string' &&
        requestPropertises.body.phone.trim().length === 11
            ? requestPropertises.body.phone
            : false;

    const firstName =
        typeof requestPropertises.body.firstName === 'string' &&
        requestPropertises.body.firstName.trim().length > 0
            ? requestPropertises.body.firstName
            : false;
    const lastName =
        typeof requestPropertises.body.lastName === 'string' &&
        requestPropertises.body.lastName.trim().length > 0
            ? requestPropertises.body.lastName
            : false;

    const password =
        typeof requestPropertises.body.password === 'string' &&
        requestPropertises.body.password.trim().length > 0
            ? requestPropertises.body.password
            : false;

    if (phone) {
        if (firstName || lastName || password) {
            // verify token
            const token =
                typeof requestPropertises.headersObject.token === 'string'
                    ? requestPropertises.headersObject.token
                    : false;
            tokenHandler._token.verify(token, phone, (tokenId) => {
                if (tokenId) {
                    data.read('users', phone, (err, uData) => {
                        const userData = { ...parseJSON(uData) };
                        if (!err && userData) {
                            if (firstName) {
                                userData.firstName = firstName;
                            }
                            if (lastName) {
                                userData.lastName = lastName;
                            }
                            if (password) {
                                userData.password = hash(password);
                            }
                            // data update
                            data.update('users', phone, userData, (err) => {
                                if (!err) {
                                    callback(200, {
                                        message: 'User data updated successfully!🎉',
                                        data: userData,
                                    });
                                } else {
                                    callback(500, {
                                        error: 'User data could not updated',
                                    });
                                }
                            });
                        } else {
                            callback(400, {
                                error: 'You have a problem in your request!',
                            });
                        }
                    });
                } else {
                    callback(403, {
                        error: 'Authentication failure!',
                    });
                }
            });
        } else {
            callback(400, {
                error: 'You have a problem in your request!',
            });
        }
    } else {
        callback(400, {
            error: 'Invalid phone number. Please try again!',
        });
    }
};

handler._user.delete = (requestPropertises, callback) => {
    // validation phone
    const phone =
        typeof requestPropertises.queryStringObject.phone === 'string' &&
        requestPropertises.queryStringObject.phone.trim().length === 11
            ? requestPropertises.queryStringObject.phone
            : false;
    if (phone) {
        // verify token
        const token =
            typeof requestPropertises.headersObject.token === 'string'
                ? requestPropertises.headersObject.token
                : false;
        tokenHandler._token.verify(token, phone, (tokenId) => {
            if (tokenId) {
                data.read('users', phone, (err, userData) => {
                    if (!err && userData) {
                        data.delete('users', phone, (err) => {
                            if (!err) {
                                callback(200, {
                                    message: 'User was successfully deleted!',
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
                callback(403, {
                    error: 'Authentication failure!',
                });
            }
        });
    } else {
        callback(400, {
            error: 'Invalid phone number. Please try again!',
        });
    }
};

module.exports = handler;
