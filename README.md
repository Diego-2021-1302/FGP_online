1 - crear backend
composer create-project laravel/laravel backend
cd backend
php artisan install:api

2 - borra 
vite.config.js
package.json
package-lock.json
carpeta resources/css o resources/js

3 - crear frontend react vite tailwind ts
npm create vite@latest frontend -- --template react-ts

INSTALAR TAILWIND Y DEPENDENCIAS
npm install -D tailwindcss@3 postcss autoprefixer
npx tailwindcss init -p

configurar el tailwind.config.js en  
content: ["./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",],

4 - Conexión Frontend -> Backend

npm install axios
php artisan config:publish cors

php artisan tinker

App\Models\User::create([
    'name' => 'Admin',
    'email' => 'ferreplazagarabito@gmail.com',
    'phone' => '8097662925',
    'password' => Hash::make('Garabito'),
    'role' => 'admin',
    'is_active' => true,
]);

sh
php artisan storage:link


sh
php artisan db:seed

php artisan migrate:fresh

git add .

git commit -m "Actualizacion 16/7/2026 8:57"

php artisan serve --host=0.0.0.0 --port=8000

## Geolocalización en la red local

Los navegadores solo permiten acceder a la ubicación del dispositivo en un origen seguro. Sin certificados, puedes probar en el mismo equipo con `http://localhost:5191`; una IP de red por HTTP no permite geolocalización. Para usar la opción «Mi ubicación» desde otro dispositivo, sirve Vite por HTTPS:

1. Instala `mkcert` en el equipo de desarrollo y ejecuta `mkcert -install`.
2. Desde la raíz del proyecto, genera un certificado con la IP LAN del equipo:

   ```powershell
   New-Item -ItemType Directory -Force frontend\certs
   mkcert -cert-file frontend\certs\dev.pem -key-file frontend\certs\dev-key.pem 10.0.0.117 10.0.0.119 localhost 127.0.0.1
   ```

3. Reinicia el proyecto y abre `https://10.0.0.117:5191` (o la IP incluida en el certificado). Vite detectará ambos archivos automáticamente.
4. En un teléfono u otro dispositivo, instala y confía la CA raíz de mkcert (`mkcert -CAROOT`) para que el navegador acepte el certificado. La primera vez, concede permiso de ubicación al sitio.

Los certificados y la llave privada se mantienen fuera del control de versiones en `frontend\certs`.

## Redis y URL de Cloudflare

El proyecto guarda la URL efímera del túnel en la clave aislada `garabito-shop-rd-database-garabito_shop:full_config`, que coincide con la clave física mostrada en Upstash. El frontend usa el proxy de Vercel para las llamadas API; este vuelve a consultar Redis y evita conservar URLs de Cloudflare obsoletas en el navegador. Si una petición de lectura encuentra el túnel caído, usa el backend estable configurado como fallback.

En Vercel, conecta el Redis de este proyecto en Production (y Preview si se usa). El código reconoce las variables estándar de Upstash (`UPSTASH_REDIS_REST_URL` y `UPSTASH_REDIS_REST_TOKEN`) y las de Vercel KV (`KV_REST_API_URL` y `KV_REST_API_TOKEN`); también acepta `GARABITO_UPSTASH_REDIS_REST_URL` y `GARABITO_UPSTASH_REDIS_REST_TOKEN`. No copies variables de otro proyecto.

Para publicar actualizaciones protegidas de la URL del túnel, configura `FGPONLINE_CONFIG_SYNC_TOKEN` como Secret en Vercel y con el mismo valor en el backend. `FGPONLINE_FRONTEND_URL` es la URL HTTPS pública de Vercel; configúrala en el backend y en el entorno local que ejecuta `orchestrator.ps1`. Si Laravel también usa Redis para cache, sesiones o colas, configura en el backend `REDIS_URL` y `GARABITO_REDIS_URL` con la URL RESP TLS de Upstash (`rediss://...`) y `REDIS_CLIENT=predis`. `GARABITO_REDIS_URL` se usa para la sincronización del túnel; `REDIS_URL` alimenta las conexiones estándar de Laravel. Los valores antiguos `GARABITO_FRONTEND_URL` y `GARABITO_CONFIG_SYNC_TOKEN` siguen siendo compatibles. Guarda URLs con credenciales y tokens solo en Vercel/Render Environment Variables o en el `.env` local, nunca en el repositorio.

El lanzador local no importa credenciales de otros repositorios. Supervisa el proceso Cloudflare y comprueba el túnel cada 30 segundos; si deja de responder, lo reinicia y publica automáticamente la nueva URL. Si el backend no puede escribir Redis directamente, intenta sincronizar mediante el endpoint protegido de Vercel. El lanzador usa `https://garabitoshoprd-frontend.vercel.app` por defecto; puedes cambiarlo con `GARABITO_FRONTEND_URL`. Para habilitar la sincronización por Vercel, configura el mismo secreto `GARABITO_CONFIG_SYNC_TOKEN` en el backend y Vercel, y asegúrate de que la función desplegada puede acceder al Redis de Garabito. Después de desplegar los endpoints de `frontend\api`, reinicia el túnel y comprueba `/api/config-url`: debe devolver `source: "redis"`, `baseUrl` y un `updated_at` reciente. `source: "fallback"` indica que falta configurar o no está disponible el Redis del proyecto.

## Instalar la aplicación

La tienda incluye un service worker, un manifest con iconos de 192×192 y 512×512, y un aviso de instalación en navegadores compatibles. La instalación requiere un origen seguro: usa producción con HTTPS, `http://localhost:5191` en el mismo equipo o configura los certificados locales anteriores para acceder desde otro dispositivo. En HTTP por IP el navegador no ofrecerá instalar la PWA.

En Android y navegadores compatibles, pulsa «Instalar» cuando aparezca el aviso. En iPhone o iPad, abre el menú Compartir de Safari y selecciona «Añadir a pantalla de inicio».