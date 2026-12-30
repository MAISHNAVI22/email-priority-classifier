// Loads .env (built into Node, no dotenv package needed)
try {
  process.loadEnvFile();
} catch {
  console.warn("No .env file found. Copy .env.example to .env and add your key.");
}
