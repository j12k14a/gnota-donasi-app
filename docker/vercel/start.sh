#!/bin/sh
# Dijalankan setiap kali server Vercel menyala. Pesannya muncul di Vercel -> Logs.
for name in APP_KEY APP_URL DB_URL AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY AWS_DEFAULT_REGION AWS_ENDPOINT AWS_BUCKET; do
    eval "value=\${$name:-}"
    [ -n "$value" ] || echo "SETELAN BELUM DIISI: $name" >&2
done

# Jalan di belakang layar: Vercel mematikan server yang tidak menyala dalam sekitar 28 detik.
# Deploy percobaan (preview) tidak boleh mengubah database asli.
if [ "${VERCEL_ENV:-production}" = production ]; then
    (php artisan gnota:siapkan-database >&2 && echo "DATABASE SIAP" >&2 || echo "DATABASE GAGAL DISIAPKAN, lihat pesan di atas." >&2) &
fi

exec frankenphp run --config /etc/frankenphp/Caddyfile
