const { PrismaClient } = require('@prisma/client');

// Singleton: one shared database client for the whole app
const prisma = new PrismaClient();

module.exports = prisma;