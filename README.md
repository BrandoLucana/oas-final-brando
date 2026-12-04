# OAS Final - HelpDesk Pro

Sistema de gestión de tickets basado en microservicios para la empresa HelpDesk Pro.

## Arquitectura
- 3 Microservicios (Node.js): Usuarios, Tickets y Respuestas.
- Frontend estático (HTML/Bootstrap).
- Base de datos PostgreSQL.
- Desplegado en AWS (EKS, RDS, S3).

## Cómo ejecutar en local
1. Clonar el repositorio.
2. Ejecutar `docker compose up -d --build`.
3. Abrir `http://localhost:8080`.

## Video Demostrativo

## Cómo destruir la infraestructura (AWS)
Una vez desplegado en AWS, ejecutar en la carpeta `infra/`:
`terraform destroy -auto-approve`
