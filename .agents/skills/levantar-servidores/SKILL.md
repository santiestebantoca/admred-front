---
name: Levantar servidores de desarrollo
description: Arranca de una vez el backend web2py (puerto 8000) y el frontend Vite (puerto 5173) de admred, verifica que ambos escuchan y explica cómo pararlos. Úsala cuando la persona pida levantar, arrancar o iniciar el entorno, el backend, el frontend o ambos servidores.
---

# Levantar servidores de desarrollo (admred)

Este repositorio es el frontend (Vue 3 + Vite). El backend es la aplicación web2py
`admred`, en `D:\proyectos\web2py`. El proxy de Vite reenvía `/admred` a
`https://localhost:8000`, así que **ambos** deben estar arriba para que la app funcione.

| Servicio | Directorio | Comando | URL |
| --- | --- | --- | --- |
| Backend web2py | `D:\proyectos\web2py` | `python web2py.py -a a -i "localhost" -p 8000 -c "ssl/server.crt" -k "ssl/server.key"` | `https://localhost:8000/admred` |
| Frontend Vite | repo `admred` | `cmd /c "npm run dev"` | `https://localhost:5173/` |

## Requisitos

- Frontend: `.env.local` con `VITE_API_URL="/admred"` (lo exige el proxy de Vite).
- Backend: Python disponible en el PATH (`C:\Python38\python.exe`), `web2py.py` y los
  certificados `ssl/server.crt` y `ssl/server.key` dentro de `D:\proyectos\web2py`.
- **PowerShell bloquea `npm.ps1`** por la política de ejecución. No invoques `npm`
  directamente: usa `cmd /c "npm run dev"` (o `npm.cmd run dev`).

## Flujo

1. **Comprueba los puertos** para no duplicar procesos:

   ```powershell
   Get-NetTCPConnection -State Listen -LocalPort 8000,5173 -ErrorAction SilentlyContinue |
     Select-Object LocalAddress, LocalPort, OwningProcess
   ```

   Si alguno ya escucha, no lo relances; informa de que ese servicio ya está arriba.

2. **Arranca el backend** en segundo plano con la herramienta `shell`
   (`background: true`, `workdir: D:\proyectos\web2py`):

   ```powershell
   python web2py.py -a a -i "localhost" -p 8000 -c "ssl/server.crt" -k "ssl/server.key"
   ```

   Abre una ventana Tk de web2py y no imprime la URL en consola: es normal. La
   contraseña de administrador es `a` (parámetro `-a a`).

3. **Arranca el frontend** en segundo plano (`background: true`, en el repo):

   ```powershell
   cmd /c "npm run dev"
   ```

4. **Verifica** que ambos puertos escuchan antes de dar el entorno por listo:

   ```powershell
   Get-NetTCPConnection -State Listen -LocalPort 8000,5173 -ErrorAction SilentlyContinue |
     Select-Object LocalAddress, LocalPort, OwningProcess
   ```

   Repite la comprobación con paciencia: el primer arranque puede tardar (ver notas).
   Cuando estén ambos, informa de `https://localhost:5173/` y `https://localhost:8000/admred`.

## Atajo manual

`levantar-servidores.cmd` (en este mismo directorio) hace los tres pasos en un solo
comando, lanzando cada servicio en su propia ventana:

```bat
.\.agents\skills\levantar-servidores\levantar-servidores.cmd          rem levanta lo que falte
.\.agents\skills\levantar-servidores\levantar-servidores.cmd -stop    rem detiene ambos
```

Úsalo cuando la persona lo pida desde su terminal. Si lo lanzas tú desde el agente,
prefiere las llamadas `shell` en segundo plano del flujo: así puedes seguir su salida y
detenerlas cuando haga falta.

> Es un `.cmd` y no un `.ps1` a propósito: este equipo tiene
> `MachinePolicy = AllSigned`, que bloquea **todos** los scripts de PowerShell sin firmar
> (incluso con `-ExecutionPolicy Bypass`, porque MachinePolicy tiene prioridad). Los
> scripts batch no pasan por esa directiva.

## Notas y problemas conocidos

- **El primer arranque del frontend puede tardar ~2 minutos.** `vite-plugin-mkcert`
  regenera el certificado cuando cambia la IP del equipo. Durante ese tiempo no hay
  salida ni puerto abierto; no es un cuelgue, espera. Puedes comprobar el avance con
  `Get-Process mkcert` (desaparece al terminar) y con la fecha de
  `%USERPROFILE%\.vite-plugin-mkcert\cert.pem`.
- Los avisos `[unplugin-vue-components] component "..." has naming conflicts` son
  preexistentes y no impiden el arranque.
- Si el frontend falla con errores de certificado hacia el backend, confirma que existe
  `.env.local` con `VITE_API_URL="/admred"` y que el backend escucha en el 8000.
- Para **parar** los servicios, cierra sus ventanas o mata los procesos dueños de los
  puertos 8000 y 5173 (`Stop-Process -Id <pid>`).
