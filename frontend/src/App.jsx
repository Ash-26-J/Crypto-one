import { useEffect, useState } from "react";
import { ArrowRightLeft, FlaskConical, Play, Trash2, WandSparkles } from "lucide-react";
import { operationCatalog } from "./operations/catalog";

const defaultInput = "SGVsbG8gQ3liZXJDaGVm";

const defaultRecipe = [
  { type: "base64_decode", args: {} },
  { type: "sha256", args: {} }
];

const emptySelection = {};

function App() {
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";
  const [input, setInput] = useState(defaultInput);
  const [recipe, setRecipe] = useState(defaultRecipe);
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [selectedOperation, setSelectedOperation] = useState(emptySelection);
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    const nextSuggestions = [];
    if (/^[A-Za-z0-9+/=\r\n]+$/.test(input) && input.length % 4 === 0) {
      nextSuggestions.push("base64_decode");
    }
    if (/^[0-9a-fA-F\s]+$/.test(input) && input.replace(/\s/g, "").length >= 4) {
      nextSuggestions.push("hex_decode");
    }
    setSuggestions(nextSuggestions);
  }, [input]);

  const addOperation = (type) => {
    const definition = operationCatalog.find((item) => item.type === type);
    const args = Object.fromEntries(
      definition.fields.map((field) => [field.name, field.defaultValue ?? ""])
    );
    setRecipe((current) => [...current, { type, args }]);
  };

  const updateArg = (index, name, value) => {
    setRecipe((current) =>
      current.map((step, stepIndex) =>
        stepIndex === index ? { ...step, args: { ...step.args, [name]: value } } : step
      )
    );
  };

  const removeStep = (index) => {
    setRecipe((current) => current.filter((_, stepIndex) => stepIndex !== index));
  };

  const handleRunRecipe = async () => {
    setIsRunning(true);
    setError("");
    try {
      const response = await fetch(`${apiBaseUrl}/api/recipe/run`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input, recipe })
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.detail || "Pipeline run failed");
      }

      setOutput(payload.output);
    } catch (runError) {
      setError(runError.message);
      setOutput("");
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="shell">
      <header className="hero">
        <div>
          <p className="eyebrow">Recipe-driven decoding workbench</p>
          <h1>Recipe Lab for Cyber Operations</h1>
          <p className="hero-copy">
            Chain transformations, test crypto workflows, and leave room for NDR-specific
            parsers like flow logs, DNS tunneling, and TLS fingerprints.
          </p>
        </div>
        <button className="run-button" onClick={handleRunRecipe} disabled={isRunning}>
          <Play size={16} />
          {isRunning ? "Running..." : "Run Recipe"}
        </button>
      </header>

      <section className="panel-grid">
        <article className="panel">
          <div className="panel-header">
            <h2>Input</h2>
            <ArrowRightLeft size={16} />
          </div>
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Paste encoded or encrypted data here"
          />
          <div className="suggestions">
            <span className="suggestions-label">
              <WandSparkles size={14} />
              Smart hints
            </span>
            {suggestions.length ? (
              suggestions.map((type) => {
                const operation = operationCatalog.find((item) => item.type === type);
                return (
                  <button key={type} className="chip" onClick={() => addOperation(type)}>
                    Add {operation.label}
                  </button>
                );
              })
            ) : (
              <span className="muted">No suggestions yet</span>
            )}
          </div>
        </article>

        <article className="panel">
          <div className="panel-header">
            <h2>Output</h2>
            <FlaskConical size={16} />
          </div>
          <textarea value={output} readOnly placeholder="Results will appear here" />
          {error ? <p className="error">{error}</p> : <p className="muted">Pipeline result preview</p>}
        </article>
      </section>

      <section className="workspace-grid">
        <article className="panel">
          <div className="panel-header">
            <h2>Operations</h2>
            <span className="muted">{operationCatalog.length} available</span>
          </div>
          <div className="operations-list">
            {operationCatalog.map((operation) => (
              <button
                key={operation.type}
                className={`operation-card ${
                  selectedOperation.type === operation.type ? "selected" : ""
                }`}
                onClick={() => setSelectedOperation(operation)}
              >
                <span>{operation.label}</span>
                <small>{operation.description}</small>
              </button>
            ))}
          </div>
          <button
            className="secondary-button"
            onClick={() => selectedOperation.type && addOperation(selectedOperation.type)}
            disabled={!selectedOperation.type}
          >
            Add Selected Operation
          </button>
        </article>

        <article className="panel">
          <div className="panel-header">
            <h2>Recipe Builder</h2>
            <span className="muted">{recipe.length} steps</span>
          </div>
          <div className="recipe-list">
            {recipe.map((step, index) => {
              const definition = operationCatalog.find((operation) => operation.type === step.type);
              return (
                <div key={`${step.type}-${index}`} className="recipe-step">
                  <div className="recipe-step-header">
                    <div>
                      <strong>
                        {index + 1}. {definition.label}
                      </strong>
                      <p>{definition.description}</p>
                    </div>
                    <button className="icon-button" onClick={() => removeStep(index)}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                  {definition.fields.map((field) => (
                    <label key={field.name} className="field">
                      <span>{field.label}</span>
                      {field.multiline ? (
                        <textarea
                          value={step.args[field.name] ?? ""}
                          onChange={(event) => updateArg(index, field.name, event.target.value)}
                          placeholder={field.placeholder}
                          rows={6}
                        />
                      ) : (
                        <input
                          type="text"
                          value={step.args[field.name] ?? ""}
                          onChange={(event) => updateArg(index, field.name, event.target.value)}
                          placeholder={field.placeholder}
                        />
                      )}
                    </label>
                  ))}
                </div>
              );
            })}
          </div>
        </article>
      </section>
    </div>
  );
}

export default App;
