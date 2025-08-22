const pg = require('pg');
// eslint-disable-next-line import/no-extraneous-dependencies
const pgCamelCase = require('pg-camelcase');

pgCamelCase.inject(pg);

const pool = new pg.Pool({
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST,
  database: process.env.DB_DATABASE,
  max: process.env.DB_CONNECTION_LIMIT,
});

// Monkey patch for logging all queries
const oldQuery = pool.query;
pool.query = function (...args) {
  const [sql, params] = args;
  console.log(`EXECUTING QUERY |`, sql, params);
  return oldQuery.apply(pool, args);
};

// Helper function to get a client for transactions
pool.getClient = async function () {
  const client = await pool.connect();
  
  // Optional: Debug log when a client is checked out
  console.log('PostgreSQL client checked out');
  
  // Monkey patch release to log when client released
  const oldRelease = client.release;
  client.release = (...releaseArgs) => {
    console.log('PostgreSQL client released');
    oldRelease.apply(client, releaseArgs);
  };

  return client;
};

module.exports = pool;
