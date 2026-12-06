
# run docker compose 
docker compose -f docker-compose.dev.yml up -d

# run migration database 
docker compose -f docker-compose.dev.yml run --rm migrate up

# run build
docker compose -f docker-compose.dev.yml up --build

# what logs backend 
docker compose logs -f backend

# account user role
tuancd/12345678