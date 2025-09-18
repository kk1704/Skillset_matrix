const { Umzug, SequelizeStorage } = require('umzug');
const { sequelize } = require('../models');

console.log('Initializing migrator...');

const umzug = new Umzug({
  migrations: {
    glob: 'migrations/*.js',
    // We have to tell Umzug how to resolve the migrations from the `migrations` glob
    resolve: ({ name, path, context }) => {
      const migration = require(path);
      return {
        name,
        up: async () => migration.up(context, require('sequelize')),
        down: async () => migration.down(context, require('sequelize')),
      };
    },
  },
  context: sequelize.getQueryInterface(),
  storage: new SequelizeStorage({ sequelize }),
  logger: console,
});

// Checks migrations and run them if they are not already applied.
(async () => {
  try {
    console.log('Running migrations...');
    await umzug.up();
    console.log('Migrations completed successfully.');
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
})();
