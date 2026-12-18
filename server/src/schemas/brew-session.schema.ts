import * as z from "zod";

export const brewSessionIdParamSchema = z.object({
    id: z.uuid(),
});
