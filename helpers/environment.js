/*
 * Title: Environment
 * Description: This is environment
 * Author: Kalidash Odekare
 * Date: 03/28/2026
 */

// module scaffolding
const environment = {};

environment.staging = {
    port: 3000,
    envName: 'staging',
    secretKey: 'dsfd5f4df87ere5f4df5454df',
    maxChecks: 5,
};

environment.production = {
    port: 5000,
    envName: 'production',
    secretKey: 'dsfd5f4df87ere5f4df5454df',
    maxChecks: 5,
};

const currentEnvironment =
    typeof process.env.NODE_ENV === 'string' ? process.env.NODE_ENV : 'staging';

const environmentEnvExport =
    typeof environment[currentEnvironment] === 'object'
        ? environment[currentEnvironment]
        : environment.staging;

module.exports = environmentEnvExport;
