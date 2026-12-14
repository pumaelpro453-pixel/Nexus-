# Nexus

Bot de Discord con un panel restringido para crear canales de forma segura.

## Seguridad

- Lista blanca obligatoria de servidores y usuarios.
- Solo usuarios con permisos de Administrador y Gestión de canales.
- Interacciones privadas.
- No elimina canales existentes ni realiza cambios masivos.
- Evita duplicados.

## Instalación

Requisitos: Node.js 18 o superior.

```bash
npm install
cp .env.example .env
```

Completa `.env` con el token del bot, el ID de la aplicación, los IDs de servidor y los IDs de usuario autorizados.

## Registro y ejecución

```bash
npm run register
npm start
```

En Discord ejecuta `/nexus-panel`.
