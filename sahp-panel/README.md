# SAHP Panel

Panel web de formularios e informes. Acceso libre; la contraseña solo se pide en **Administrar Panel**.

## Publicarlo
1. Crea un repositorio público en GitHub y sube **el contenido** de esta carpeta a la raíz.
2. En Settings → Pages elige "Deploy from a branch", rama `main`, carpeta `/ (root)`.
3. La web queda en `https://USUARIO.github.io/REPOSITORIO/`.

## Logo
El logo es `logo.png`; para cambiarlo, sustituye ese archivo.

## Administrar
1. Crea un token en GitHub: Settings → Developer settings → Fine-grained tokens. Acceso solo a este repositorio y permiso **Contents: Read and write**.
2. En la web abre **Administrar Panel**, escribe la contraseña, pon `USUARIO/REPOSITORIO` y el token, y guarda.
3. Publica formatos o changelogs. Los demás los ven en uno o dos minutos.

Formato nuevo: pon cada dato entre corchetes, por ejemplo `[LOCALIZACIÓN]`; cada uno se convierte en un campo.

## Datos y seguridad
- Formatos y changelogs: `datos.json` (compartidos).
- Borradores y archivo de informes: navegador de cada usuario (no se comparten).
- La contraseña se comprueba en el navegador y puede saltarse. Lo que protege la publicación es el token: no lo compartas.
