/*
 * Title: Handle Resquest and response
 * Description: We are handle all request and response
 * Author: Kalidash Odekare
 * Date: 03/28/2026
 */

// dependencies
const url = require('url');
const { StringDecoder } = require('string_decoder');
const routes = require('../routes');
const { notFoundHandler } = require('../handlers/routeHandlers/notFoundHandler');
const { parseJSON } = require('../helpers/utilities');

// module scaffolding
const handler = {};

handler.handleReqRes = (req, res) => {
    // request handle
    // get the url and parse it
    const parsedUrl = url.parse(req.url, true);
    const path = parsedUrl.pathname;
    const trimmedPath = path.replace(/^\/+|\/+$/g, '');
    const method = req.method.toLowerCase();
    const queryStringObject = parsedUrl.query;
    const headersObject = req.headers;

    const requestPropertises = {
        parsedUrl,
        path,
        trimmedPath,
        method,
        queryStringObject,
        headersObject,
    };
    console.log(trimmedPath);

    const chosenHandler = routes[trimmedPath] ? routes[trimmedPath] : notFoundHandler;

    // handle user data
    const decoder = new StringDecoder('utf-8');
    let readData = '';
    req.on('data', (buffer) => {
        readData += decoder.write(buffer);
    });
    req.on('end', () => {
        readData += decoder.end();

        requestPropertises.body = parseJSON(readData);

        chosenHandler(requestPropertises, (statusCode, payload) => {
            console.log('checking eror');
            statusCode = typeof statusCode === 'number' ? statusCode : 500;
            payload = typeof payload === 'object' ? payload : {};

            const payloadString = JSON.stringify(payload);

            // return the final response
            res.setHeader('Content-Type', 'application/json');
            res.writeHead(statusCode);
            res.end(payloadString);
        });
        // response handle
        // res.end('Hello world!');
    });
};

module.exports = handler;
