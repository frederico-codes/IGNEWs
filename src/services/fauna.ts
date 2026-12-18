import { Client } from "fauna";

export const fauna = new Client({
  secret: process.env.FAUNADB_KEY,
  endpoint: new URL(
    process.env.FAUNADB_ENDPOINT || "http://localhost:8443"
  ),
});