FROM php:8.4-fpm

# 1. Install dependensi sistem Linux yang dibutuhkan
RUN apt-get update && apt-get install -y \
    git \
    curl \
    libpng-dev \
    libonig-dev \
    libxml2-dev \
    libpq-dev \
    libzip-dev \
    zip \
    unzip \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

# 2. Pasang ekstensi PHP wajib (termasuk pdo_pgsql untuk PostgreSQL)
RUN docker-php-ext-install pdo pdo_pgsql pgsql mbstring exif pcntl bcmath gd zip

# 3. Ambil binary Composer versi terbaru
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

# 4. Tentukan working directory
WORKDIR /var/www

# 5. Atur izin akses user www-data (standar web server)
RUN chown -R www-data:www-data /var/www

EXPOSE 9000
CMD ["php-fpm"]