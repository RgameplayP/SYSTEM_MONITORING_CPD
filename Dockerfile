FROM python:3.9-slim

WORKDIR /app

COPY backend/ /app

RUN pip install --no-cache-dir --upgrade pip

RUN pip install --no-cache-dir \
    "pydantic<2.0.0" \
    "pydantic[email]" \
    "fastapi>=0.68.0,<0.100.0" \
    uvicorn[standard] \
    "fastapi-users[sqlalchemy]==10.1.2" \
    psycopg2-binary \
    "bcrypt>=3.2.0,<4.0.0" \
    "passlib[bcrypt]==1.7.4" \
    fpdf==1.7.2 \
    pytz==2023.3 \
    matplotlib==3.9.4 \
    numpy==1.23.5 \
    pillow==11.3.0 \
    pandas==2.3.3 \
    openpyxl==3.1.5 \
    pillow==11.3.0 \
    xlsxwriter==3.2.9


EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]