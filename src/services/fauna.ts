import { Client } from "fauna";

export const fauna = new Client({
  secret: process.env.FAUNADB_KEY,
  endpoint: new URL("http://localhost:8443"),
});