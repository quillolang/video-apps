#!/bin/sh
# Laravel in production, as its deployment docs serve it: nginx in front of php-fpm.
#   PORT=8000 ./serve.sh
# Both run in the foreground, in this process group. The pool is Homebrew's default www pool
# (pm = dynamic, 5 children at most, 2 to start); nginx has its default single worker.
set -e
APP=$(cd "$(dirname "$0")" && pwd)
# php-fpm's socket path must stay under macOS's 104 bytes, so the run folder is under the temp folder.
RUN=$(mktemp -d "${TMPDIR:-/tmp}/v254-laravel.XXXXXX")
ETC=$(dirname "$(nginx -V 2>&1 | grep -o 'conf-path=[^ ]*' | cut -d= -f2)")

cat > "$RUN/fpm.conf" <<CONF
[global]
pid = $RUN/fpm.pid
error_log = $RUN/fpm.log
daemonize = no
[www]
listen = $RUN/fpm.sock
pm = dynamic
pm.max_children = 5
pm.start_servers = 2
pm.min_spare_servers = 1
pm.max_spare_servers = 3
CONF

cat > "$RUN/nginx.conf" <<CONF
worker_processes 1;
pid $RUN/nginx.pid;
error_log $RUN/nginx.log warn;
events { worker_connections 1024; }
http {
    include $ETC/mime.types;
    default_type application/octet-stream;
    access_log off;
    client_body_temp_path $RUN/body; proxy_temp_path $RUN/proxy; fastcgi_temp_path $RUN/fastcgi;
    uwsgi_temp_path $RUN/uwsgi; scgi_temp_path $RUN/scgi;
    server {
        listen 127.0.0.1:${PORT:-8000};
        server_name 127.0.0.1;
        root $APP/public;
        index index.php;
        charset utf-8;

        location / {
            try_files \$uri \$uri/ /index.php?\$query_string;
        }
        location ~ ^/index\.php(/|\$) {
            fastcgi_pass unix:$RUN/fpm.sock;
            fastcgi_param SCRIPT_FILENAME \$realpath_root\$fastcgi_script_name;
            include $ETC/fastcgi_params;
            fastcgi_hide_header X-Powered-By;
        }
        location ~ /\.(?!well-known).* {
            deny all;
        }
    }
}
CONF

# php-fpm starts a session of its own unless it already leads its process group, so it is the one exec'd here:
# that keeps php-fpm, its workers and nginx in the one group this script was started in. Stop it by the group.
( until [ -S "$RUN/fpm.sock" ]; do sleep 0.1; done; exec nginx -p "$RUN" -c "$RUN/nginx.conf" -g 'daemon off;' ) &
exec php-fpm -p "$RUN" -y "$RUN/fpm.conf"
