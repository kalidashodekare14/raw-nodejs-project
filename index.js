/*
 * Title: Uptime Monitoring Application
 * Description: A RESTFul API to monitor up tor down of user defined links
 * Author: Kalidash Odekare
 * Date: 03/28/2026
 */

// Dependencies
const http = require('http');
const { handleReqRes } = require('./helpers/handleReqRes');
const environment = require('./helpers/environment');
// const data = require('./lib/data');

// module scaffolding
const app = {};

// configuration
// app.config = {
//     port: 3000,
// };

// create server
app.createServer = () => {
    const server = http.createServer(app.handleReqRes);
    server.listen(environment.port, () => {
        console.log(`Server is running port: ${environment.port}`);
    });
};

// handle Request Response
app.handleReqRes = handleReqRes;

// start the server
app.createServer();
