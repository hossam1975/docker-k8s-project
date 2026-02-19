FROM postgres:15-alpine
COPY init.sql /docker-entrypoint-initdb.d/
ENV POSTGRES_PASSWORD=password123
ENV POSTGRES_DB=voting
EXPOSE 5432
