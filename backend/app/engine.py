from app.models import RecipeStep
from app.operations import OPERATION_MAP


def run_recipe(input_value: str, recipe: list[RecipeStep]) -> str:
    output = input_value
    for step in recipe:
        handler = OPERATION_MAP.get(step.type)
        if handler is None:
            raise ValueError(f"Unsupported operation: {step.type}")
        output = handler(output, step.args)
    return output
