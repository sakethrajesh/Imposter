FROM python:3.12-slim-bookworm

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

RUN addgroup --system --gid 10001 app && adduser --system --uid 10001 --ingroup app app

COPY requirements.txt .
RUN python -m pip install --no-cache-dir -U pip && \
    pip install --no-cache-dir -r requirements.txt

COPY --chown=app:app . .

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/api/health').read()"

USER app

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
