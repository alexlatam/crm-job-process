FROM python:3.12-slim

WORKDIR /app

# Install deps (cached layer)
COPY pyproject.toml .
RUN mkdir -p app && touch app/__init__.py
RUN pip install --no-cache-dir -e ".[test]"

# Copy source (overridden by volume mount in dev)
COPY . .

EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]
