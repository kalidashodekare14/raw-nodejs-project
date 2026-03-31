/*
 * Title: utilities
 * Description: This is utilities
 * Author: Kalidash Odekare
 * Date: 03/28/2026
 */

// dependencies
const crypto = require('crypto');
const environments = require('../helpers/environment');

// module scaffolding
const utilities = {};

utilities.parseJSON = (stringData) => {
    let output;
    try {
        output = JSON.parse(stringData);
    } catch {
        output = {};
    }
    return output;
};

utilities.hash = (str) => {
    if (typeof str === 'string' && str.length > 0) {
        const hash = crypto.createHmac('sha256', environments.secretKey).update(str).digest('hex');
        return hash;
    }
    return false;
};

utilities.crateRandomString = (strLength) => {
    let length = strLength;
    length = typeof strLength === 'number' && strLength > 0 ? strLength : false;

    if (length) {
        const posibleCharacters = 'abcdefghijklmnopqrstuvwxyz1234567890';
        let output = '';
        for (let i = 1; i <= strLength; i += 1) {
            const randomCharacter = posibleCharacters.charAt(
                Math.floor(Math.random() * posibleCharacters.length)
            );
            output += randomCharacter;
        }
        return output;
    } else {
        return false;
    }
};

module.exports = utilities;
