export type Rol = {
  id: number;
  nombre: string;
  descripcion: string;
};

export type Usuario = {
  id: number;
  ci: string;
  email: string;
  passwordHash: string;
  nombre: string;
  telefono: string;
  direccion: string;
  rol: Rol;
  creador: Usuario;
  creadoEn: Date;
};

export type Categoria = {
  id: number;
  nombre: string;
  descripcion: string;
};

export type Producto = {
  id: number;
  sku: string;
  nombre: string;
  descripcion: string;
  precio: number;
  foto_url: string;
  estado_disponibilidad: string;
  categoria: Categoria;
};

export type Zona_Geografica = {
  id: number;
  nombre: string;
  costo_envio: number;
};

export type Cupon_Descuento = {
  id: number;
  codigo: string;
  valor: number;
  es_porcentaje: boolean;
  fecha_vencimiento: Date;
  usos_disponibles: number;
};

export type Proveedor = {
  id: number;
  nombre: string;
  telefono: string;
  email: string;
  direccion: string;
};

export type Pedido = {
  id: number;
  cliente: Usuario;
  repartidor: Usuario;
  zona: Zona_Geografica;
  cupon: Cupon_Descuento;
  direccionEnvio: string;
  costoEnvioCalculado: number;
  total: number;
  estado: string;
  tipoEntrega: string;
  metodoPago: string;
  fechaEntregaProgramada: Date;
  creadoEn: Date;
};

export type Calificacion = {
  id: number;
  puntaje: number;
  comentario: string;
  creadoEn: Date;
  pedido: Pedido;
};

export type Carrito_Compra = {
  id: number;
  usuario: Usuario;
};

export type Detalle_Carrito = {
  id: number;
  carrito: Carrito_Compra;
  producto: Producto;
  cantidad: number;
};

export type Orden_Compra = {
  id: number;
  almacen: Usuario;
  proveedor: Proveedor;
  fechaCreacion: Date;
  estado: string;
};

export type Detalle_Orden_Compra = {
  ordenCompraId: number;
  productoId: number;
  ordenCompra: Orden_Compra;
  producto: Producto;
  cantidadSolicitada: number;
  precioUnitarioAcordado: number;
};

export type Detalle_Pedido = {
  pedidoId: number;
  productoId: number;
  pedido: Pedido;
  producto: Producto;
  cantidad: number;
  precioUnitarioCongelado: number;
};

export type Venta_POS = {
  id: number;
  vendedor: Usuario;
  total: number;
  creadoEn: Date;
};

export type Detalle_Venta_POS = {
  ventaPosId: number;
  productoId: number;
  ventaPos: Venta_POS;
  producto: Producto;
  cantidad: number;
  precioUnitarioCongelado: number;
};

export type Devolucion = {
  id: number;
  pedido: Pedido;
  ventaPos: Venta_POS;
  motivo: string;
  estadoStockDevuelto: string;
  estado: string;
  fecha: Date;
};

export type Inventario = {
  id: number;
  producto: Producto;
  stockActual: number;
  umbralMinimo: number;
};

export type Lote = {
  id: number;
  producto: Producto;
  fechaIngreso: Date;
  fechaVencimiento: Date;
  cantidad: number;
};

export type Suministro_Producto = {
  productoId: number;
  proveedorId: number;
  producto: Producto;
  proveedor: Proveedor;
};
