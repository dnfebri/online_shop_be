import * as dotenv from 'dotenv';
dotenv.config();

export default function socketPort() {
  return {
    wsPort: Number(process.env.SOCKET_PORT),
    databaseName: process.env.DATABASE_NAME,
  };
}
