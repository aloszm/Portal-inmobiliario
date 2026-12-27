# La página es estática: nginx la entrega tal cual, sin permisos de administrador.
FROM nginxinc/nginx-unprivileged:stable-alpine
COPY servidor/nginx.conf /etc/nginx/conf.d/default.conf
COPY index.html estilo.css /usr/share/nginx/html/
COPY js /usr/share/nginx/html/js
COPY fuentes /usr/share/nginx/html/fuentes
COPY fotos /usr/share/nginx/html/fotos
COPY pelicula /usr/share/nginx/html/pelicula
RUN nginx -t
EXPOSE 8080
