# Recipe Lab Starter

This is a CyberChef-inspired starter with:

- `frontend/`: React + Vite UI, an in-browser recipe engine, and an Express static server for built assets.
- `backend/`: Optional FastAPI logic engine for heavier transforms and future API workflows.

## Frontend engine structure

```text
frontend/src/
  engine/
    engine.js
    registry.js
  operations/
    encoding.js
    crypto.js
    classical.js
```

The frontend now runs recipes directly in the browser through the operation registry. That makes it easy to add new modules like JWT decode, gzip, or NDR-specific payload transforms without needing an API round-trip.

## Frontend

```powershell
cd d:\encryption\frontend
npm install
npm run dev
```

## Backend

```powershell
cd d:\encryption\backend
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000
```

## Docker Compose (frontend + backend)

```powershell
cd d:\encryption
docker compose up --build
```

- Frontend: http://localhost:4173
- Backend healthcheck: http://localhost:8000/health

## MVP operations

- Base64 encode/decode
- Hex encode/decode
- XOR
- Caesar cipher
- SHA-256
- AES encrypt/decrypt

## Next steps

- Add file input and drag-drop recipes
- Extend operation schema for AES/RSA/JWT
- Move heavy transforms into workers or backend jobs
- Add NDR-specific parsers like DNS tunnel decoding and JA3 helpers
