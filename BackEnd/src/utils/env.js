import dotenv from "dotenv";

const envFile = process.env.ENV_FILE || process.env.DOTENV_CONFIG_PATH;

if (envFile) {
  dotenv.config({ path: envFile });
} else {
  dotenv.config();
}
