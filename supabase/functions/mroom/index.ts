import { handle } from "./handler.mjs";

Deno.serve((req: Request) => handle(req));
