import { InvalidBeerXmlError, parseBeerXml } from "../lib/beerxml.js";
import { createRecipe } from "../repositories/recipe.repository.js";

export { InvalidBeerXmlError };

export async function importRecipe(fileContent: string, userId: string) {
    const parsed = parseBeerXml(fileContent);

    return await createRecipe({
        name: parsed.name,
        style: parsed.style,
        batchSize: parsed.batchSize,
        boilTime: parsed.boilTime,
        og: parsed.og,
        fg: parsed.fg,
        importedByUserId: userId,
        ingredients: parsed.ingredients,
        steps: parsed.steps.map((step, position) => ({ ...step, position })),
    });
}
