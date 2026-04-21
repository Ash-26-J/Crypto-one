from typing import Any

from pydantic import BaseModel, Field


class RecipeStep(BaseModel):
    type: str
    args: dict[str, Any] = Field(default_factory=dict)


class RunRecipeRequest(BaseModel):
    input: str
    recipe: list[RecipeStep]


class RunRecipeResponse(BaseModel):
    output: str
