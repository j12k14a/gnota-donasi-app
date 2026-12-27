FROM php:8.3-cli-alpine

RUN apk add --no-cache \
    nodejs \
    npm \
    sqlite \
    sqlite-dev \
    libpq-dev \
    libzip-dev \
    oniguruma-dev \
    zip \
    unzip \
    git \
    curl

RUN docker-php-ext-install pdo_sqlite pdo_pgsql pgsql mbstring zip bcmath pcntl

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

COPY . .

RUN composer install --no-dev --no-interaction --prefer-dist --optimize-autoloader
RUN npm ci && npm run build && rm -rf node_modules

RUN chmod +x /var/www/html/docker/start.sh

EXPOSE 8000

CMD ["/var/www/html/docker/start.sh"]
