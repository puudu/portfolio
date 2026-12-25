# portfolio

Frontend en Next.js (`frontend/`) y API en Django (`backend/`).

## Desarrollo local

Requisitos: Podman y Node 26 (la versión está en `frontend/.nvmrc`).

### Backend

Desde la raíz del repo, la primera vez:

```sh
podman run -d --name portfolio-db --security-opt label=disable \
  -e MARIADB_ALLOW_EMPTY_ROOT_PASSWORD=1 -e MARIADB_DATABASE=portfolio \
  -v portfolio-db:/var/lib/mysql -v portfolio-sock:/run/mysqld mariadb:11.4

podman run -d --name portfolio-backend --security-opt label=disable \
  -p 127.0.0.1:8000:8000 -v "$PWD":/app -v portfolio-venv:/venv \
  -v portfolio-sock:/run/mysqld -w /app/backend python:3.12 sleep infinity

podman exec portfolio-backend sh -c 'python -m venv /venv && /venv/bin/pip install -r /app/requirements.txt'
podman exec portfolio-backend /venv/bin/python manage.py makemigrations portfolio
podman exec portfolio-backend /venv/bin/python manage.py migrate
podman exec -it portfolio-backend /venv/bin/python manage.py createsuperuser
```

Después, cada vez:

```sh
podman start portfolio-db portfolio-backend
podman exec -d portfolio-backend /venv/bin/python manage.py runserver 0.0.0.0:8000
```

Carga el contenido en http://localhost:8000/admin/. La página necesita un registro `About` con id 1.

### Frontend

Crea `frontend/.env.local`:

```sh
NEXT_PUBLIC_BACKEND_DOMAIN=http://localhost:8000
NEXT_PUBLIC_BACKEND_HOST_NAME=localhost
```

```sh
cd frontend
nvm install
npm ci
npm run dev
```

Abre http://localhost:3000. Las imágenes por `http` solo se permiten en desarrollo; en producción el backend debe usar `https`.
