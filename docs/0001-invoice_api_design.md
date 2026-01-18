# Diseño de API REST - Gestión de Facturas

Este documento define la solución técnica para la gestión de facturas, cumpliendo estrictamente con los casos de uso solicitados.

## 1. Modelo de Datos (Entidad: Factura)

La entidad `Invoice` contendrá los siguientes campos:

| Campo | Tipo | Descripción | Restricciones |
|---|---|---|---|
| `id` | UUID | Identificador único | PK |
| `cif_cliente` | String | CIF del cliente | Obligatorio |
| `razon_social_cliente` | String | Denominación social del cliente | Obligatorio |
| `direccion_fiscal_cliente` | String | Dirección fiscal del cliente | Obligatorio |
| `base_imponible` | Decimal | Importe base | Obligatorio, > 0 |
| `iva` | Decimal | Importe correspondiente al IVA | Obligatorio, >= 0 |
| `total` | Decimal | `base_imponible` + `iva` | Calculado |
| `estado` | Enum | `BORRADOR` \| `DEFINITIVO` | Default: `BORRADOR` |
| `numero_factura` | String | Formato: `{prefijo}{secuencia}` (ej. BT001) | Nullable (solo presente en `DEFINITIVO`) |
| `prefijo` | String | Prefijo de la serie (ej. "BT") | Obligatorio (Configurable/Hardcoded segun necesidad) |
| `secuencia` | Integer | Número correlativo interno | Nullable (solo presente en `DEFINITIVO`) |
| `created_at` | Timestamp | Fecha de creación | Automático |
| `updated_at` | Timestamp | Fecha de última actualización | Automático |

---

## 2. Reglas de Negocio

### Generación de Numeración Correlativa
- **Condición**: La numeración NO se asigna al crear la factura. Se asigna **únicamente** cuando el estado cambia de `BORRADOR` a `DEFINITIVO`.
- **Lógica**: Al pasar a definitivo, el sistema debe buscar el último número de secuencia utilizado para el prefijo dado, incrementarlo en +1, y generar el `numero_factura`.
- **Atomicidad**: Esta operación debe ser atómica para evitar duplicados en entornos concurrentes.

### Eliminación
- Solo se permite eliminar facturas cuyo estado sea `BORRADOR`.
- Si el estado es `DEFINITIVO`, la operación de borrado debe retornar error (ej. 409 Conflict o 403 Forbidden).

---

## 3. Endpoints Propuestos

### 3.1 Crear Factura
Crea una nueva factura en estado `BORRADOR`.

- **Método**: `POST`
- **Ruta**: `/api/v1/invoices`
- **Body**:
  ```json
  {
    "cif_cliente": "B12345678",
    "razon_social_cliente": "Empresa Cliente S.L.",
    "direccion_fiscal_cliente": "Calle Falsa 123, Madrid",
    "base_imponible": 100.00,
    "iva": 21.00,
    "prefijo": "BT" // Opcional si se define por defecto en el sistema
  }
  ```
- **Respuesta (201 Created)**: Retorna la factura creada con `estado: "BORRADOR"` y `numero_factura: null`.

### 3.2 Publicar Factura (Pasar a Definitivo)
Finaliza la factura y le asigna la numeración única.

- **Método**: `PATCH`
- **Ruta**: `/api/v1/invoices/{id}/status`
- **Body**:
  ```json
  {
    "estado": "DEFINITIVO"
  }
  ```
- **Lógica Interna**:
  1. Validar que el estado actual sea `BORRADOR`.
  2. Calcular siguiente secuencia (ej. actual 001 -> nuevo 002).
  3. Actualizar `numero_factura` = "BT002" y `estado` = "DEFINITIVO".
- **Respuesta (200 OK)**: Retorna la factura actualizada con su número asignado.

### 3.3 Eliminar Factura
Borra una factura existente.

- **Método**: `DELETE`
- **Ruta**: `/api/v1/invoices/{id}`
- **Validación**:
  - Si `estado` == `DEFINITIVO` -> Retornar Error `409 Conflict` ("No se puede eliminar una factura definitiva").
  - Si `estado` == `BORRADOR` -> Proceder con borrado físico o lógico.
- **Respuesta**: `204 No Content`.

### 3.4 Obtener Factura
Recupera el detalle de una factura.

- **Método**: `GET`
- **Ruta**: `/api/v1/invoices/{id}`
- **Respuesta (200 OK)**:
  ```json
  {
    "id": "...",
    "cif_cliente": "...",
    "numero_factura": "BT001", // o null
    "estado": "DEFINITIVO",    // o BORRADOR
    ...
  }
  ```

### 3.5 Actualizar Factura
Modifica una factura existente. Solo permitido si el estado es `BORRADOR`.

- **Método**: `PUT`
- **Ruta**: `/api/v1/invoices/{id}`
- **Body**:
  ```json
  {
    "cif_cliente": "B12345678",
    "razon_social_cliente": "Empresa Cliente S.L.",
    "direccion_fiscal_cliente": "Avenida Siempre Viva 742",
    "base_imponible": 150.00,
    "iva": 31.50
  }
  ```
- **Validación**:
  - Si `estado` == `DEFINITIVO` -> Retornar Error `409 Conflict` ("No se puede modificar una factura definitiva").
- **Respuesta (200 OK)**: Retorna la factura actualizada.
