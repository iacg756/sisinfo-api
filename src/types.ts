// =================================================================
//          ARCHIVO DE TIPOS COMPARTIDO (Backend & Frontend)
// =================================================================
//
// Reglas:
// 1. INTERFACES para entidades del dominio y objetos.
// 2. TYPES para uniones, literales y tipos auxiliares.
// 3. DTOs para transferencia de datos en peticiones (Crear/Actualizar).
//
// =================================================================


// =================================================================
//                  ENTIDADES DEL DOMINIO (INTERFACES)
// =================================================================

export interface Rol {
    id: number;
    nombre: string;
    descripcion: string;
}

export interface Usuario {
    id: number;
    ci: string;
    email: string;
    passwordHash: string;
    nombre: string;
    telefono: string;
    direccion: string;
    rol: Rol;
    creador?: Usuario; // El creador puede ser nulo (ej. el primer admin)
    creadoEn: string; // Usar string para compatibilidad JSON (ISO 8601)
}

export interface Categoria {
    id: number;
    nombre: string;
    descripcion: string;
}

export interface Producto {
    id: number;
    sku: string;
    nombre: string;
    descripcion: string;
    precio: number;
    foto_url: string;
    estado_disponibilidad: ProductoEstado; // Usando el tipo auxiliar
    categoria: Categoria;
}

export interface Zona_Geografica {
    id: number;
    nombre: string;
    costo_envio: number;
}

export interface Cupon_Descuento {
    id: number;
    codigo: string;
    valor: number;
    es_porcentaje: boolean;
    fecha_vencimiento: string; // Usar string para compatibilidad JSON
    usos_disponibles: number;
}

export interface Proveedor {
    id: number;
    nombre: string;
    telefono: string;
    email: string;
    direccion: string;
}

export interface Pedido {
    id: number;
    cliente: Usuario;
    repartidor?: Usuario; // El repartidor puede no estar asignado aún
    zona: Zona_Geografica;
    cupon?: Cupon_Descuento; // El cupón es opcional
    direccionEnvio: string;
    costoEnvioCalculado: number;
    total: number;
    estado: PedidoEstado; // Usando el tipo auxiliar
    tipoEntrega: PedidoTipoEntrega; // Usando el tipo auxiliar
    metodoPago: PedidoMetodoPago; // Usando el tipo auxiliar
    fechaEntregaProgramada?: string; // Usar string para compatibilidad JSON
    creadoEn: string; // Usar string para compatibilidad JSON
}

export interface Calificacion {
    id: number;
    puntaje: number; // e.g., 1 a 5
    comentario: string;
    creadoEn: string; // Usar string para compatibilidad JSON
    pedido: Pedido;
}

export interface Carrito_Compra {
    id: number;
    usuario: Usuario;
    detalles: Detalle_Carrito[];
}

export interface Detalle_Carrito {
    id: number;
    carrito: Carrito_Compra;
    producto: Producto;
    cantidad: number;
}

export interface Orden_Compra {
    id: number;
    almacen: Usuario;
    proveedor: Proveedor;
    fechaCreacion: string; // Usar string para compatibilidad JSON
    estado: OrdenCompraEstado; // Usando el tipo auxiliar
}

export interface Detalle_Orden_Compra {
    ordenCompra: Orden_Compra;
    producto: Producto;
    cantidadSolicitada: number;
    precioUnitarioAcordado: number;
}

export interface Detalle_Pedido {
    pedido: Pedido;
    producto: Producto;
    cantidad: number;
    precioUnitarioCongelado: number;
}

export interface Venta_POS {
    id: number;
    vendedor: Usuario;
    total: number;
    creadoEn: string; // Usar string para compatibilidad JSON
}

export interface Detalle_Venta_POS {
    ventaPos: Venta_POS;
    producto: Producto;
    cantidad: number;
    precioUnitarioCongelado: number;
}

export interface Devolucion {
    id: number;
    pedido?: Pedido; // La devolución puede ser de un pedido o venta POS
    ventaPos?: Venta_POS;
    motivo: string;
    estadoStockDevuelto: DevolucionStockEstado; // Usando el tipo auxiliar
    estado: DevolucionEstado; // Usando el tipo auxiliar
    fecha: string; // Usar string para compatibilidad JSON
}

export interface Inventario {
    id: number;
    producto: Producto;
    stockActual: number;
    umbralMinimo: number;
}

export interface Lote {
    id: number;
    producto: Producto;
    fechaIngreso: string; // Usar string para compatibilidad JSON
    fechaVencimiento: string; // Usar string para compatibilidad JSON
    cantidad: number;
}

export interface Suministro_Producto {
    producto: Producto;
    proveedor: Proveedor;
}


// =================================================================
//               TIPOS AUXILIARES (Enums, Unions)
// =================================================================

export type ProductoEstado = 'disponible' | 'agotado' | 'descontinuado';
export type PedidoEstado = 'pendiente' | 'en_proceso' | 'en_camino' | 'entregado' | 'cancelado';
export type PedidoTipoEntrega = 'delivery' | 'recojo_en_tienda';
export type PedidoMetodoPago = 'tarjeta' | 'efectivo' | 'transferencia';
export type OrdenCompraEstado = 'borrador' | 'enviada' | 'recibida' | 'cancelada';
export type DevolucionEstado = 'solicitada' | 'aprobada' | 'rechazada';
export type DevolucionStockEstado = 'devuelto_a_stock' | 'descartado';


// =================================================================
//                 DTOS (Data Transfer Objects)
// =================================================================

// DTO para crear un nuevo producto
export type CreateProductoDto = Omit<Producto, 'id' | 'categoria'> & {
    categoriaId: number;
};

// DTO para crear un nuevo producto
export type CreateCategoriaDto = Omit<Categoria, 'id'>;

// DTO para actualizar una categoria
export type UpdateCategoriaDto = Partial<CreateCategoriaDto>;

// DTO para actualizar un producto
export type UpdateProductoDto = Partial<CreateProductoDto>;

// DTO para crear un nuevo usuario
export type CreateUsuarioDto = Omit<Usuario, 'id' | 'rol' | 'creador' | 'creadoEn' | 'passwordHash'> & {
    rolId: number;
    creadorId?: number;
    password: string;
};

// DTO para actualizar un usuario
export type UpdateUsuarioDto = Partial<CreateUsuarioDto>;

// DTOs para Autenticación
export type LoginDto = Pick<Usuario, 'email'> & { password: string };
export type RegisterDto = Pick<Usuario, 'nombre' | 'ci' | 'email' | 'telefono' | 'direccion'> & { password: string };

// DTO para crear un nuevo pedido
export type CreatePedidoDto = Omit<Pedido, 'id' | 'cliente' | 'repartidor' | 'zona' | 'cupon' | 'creadoEn'> & {
    clienteId: number;
    repartidorId?: number;
    zonaId: number;
    cuponCodigo?: string;
    detalles: { productoId: number; cantidad: number }[];
};


// =================================================================
//                  TIPOS DE RESPUESTA DE API
// =================================================================

// Respuesta estándar para una petición exitosa
export interface ApiResponse<T> {
    data: T;
    message?: string;
    status: 'success' | 'error';
}

// Respuesta para endpoints con paginación
export interface PaginatedResponse<T> {
    items: T[];
    total: number;
    page: number;
    pageSize: number;
}
