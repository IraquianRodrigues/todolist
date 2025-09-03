// Setup para testes: se o dev já tem DATABASE_URL válido, mantém.
// Caso queira banco separado, defina TEST_DATABASE_URL no .env.
if (process.env.TEST_DATABASE_URL) {
	process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
}
