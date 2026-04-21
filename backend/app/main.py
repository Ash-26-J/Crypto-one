from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.engine import run_recipe
from app.models import RunRecipeRequest, RunRecipeResponse

app = FastAPI(title="Recipe Lab API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def healthcheck() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/api/recipe/run", response_model=RunRecipeResponse)
def execute_recipe(payload: RunRecipeRequest) -> RunRecipeResponse:
    try:
        output = run_recipe(payload.input, payload.recipe)
        return RunRecipeResponse(output=output)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
