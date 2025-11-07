export type RolType = {
  id: number;
  nombre: string;
  descripcion: string;
};

export type UsuarioType = {
  id: number;
  ci: string;
  email: string;
  passwordHash: string;
  nombre: string;
  telefono: string;
  direccion: string;
  rol: RolType;
  creador: UsuarioType;
  creadoEn: Date;
};

export type CategoriaType = {
  id: number;
  nombre: string;
  descripcion: string;
};

export type ProductoType = {
  id: number;
  sku: string;
  nombre: string;
  descripcion: string;
  precio: number;
  foto_url: string;
  estado_disponibilidad: string;
  categoria: CategoriaType;
};

export type Zona_GeograficaType = {
  id: number;
  nombre: string;
  costo_envio: number;
};

export type Cupon_DescuentoType = {
  id: number;
  codigo: string;
  valor: number;
  es_porcentaje: boolean;
  fecha_vencimiento: Date;
  usos_disponibles: number;
};

export type ProveedorType = {
  id: number;
  nombre: string;
  telefono: string;
  email: string;
  direccion: string;
};

export type PedidoType = {
  id: number;
  cliente: UsuarioType;
  repartidor: UsuarioType;
  zona: Zona_GeograficaType;
  cupon: Cupon_DescuentoType;
  direccionEnvio: string;
  costoEnvioCalculado: number;
  total: number;
  estado: string;
  tipoEntrega: string;
  metodoPago: string;
  fechaEntregaProgramada: Date;
  creadoEn: Date;
};

export type CalificacionType = {
  id: number;
  puntaje: number;
  comentario: string;
  creadoEn: Date;
  pedido: PedidoType;
};

export type Carrito_CompraType = {
  id: number;
  usuario: UsuarioType;
};

export type Detalle_CarritoType = {
  id: number;
  carrito: Carrito_CompraType;
  producto: ProductoType;
  cantidad: number;
};

export type Orden_CompraType = {
  id: number;
  almacen: UsuarioType;
  proveedor: ProveedorType;
  fechaCreacion: Date;
  estado: string;
};

export type Detalle_Orden_CompraType = {
  ordenCompraId: number;
  productoId: number;
  ordenCompra: Orden_CompraType;
  producto: ProductoType;
  cantidadSolicitada: number;
  precioUnitarioAcordado: number;
};

export type Detalle_PedidoType = {
  pedidoId: number;
  productoId: number;
  pedido: PedidoType;
  producto: ProductoType;
  cantidad: number;
  precioUnitarioCongelado: number;
};

export type Venta_POSType = {
  id: number;
  vendedor: UsuarioType;
  total: number;
  creadoEn: Date;
};

export type Detalle_Venta_POSType = {
  ventaPosId: number;
  productoId: number;
  ventaPos: Venta_POSType;
  producto: ProductoType;
  cantidad: number;
  precioUnitarioCongelado: number;
};

export type DevolucionType = {
  id: number;
  pedido: PedidoType;
  ventaPos: Venta_POSType;
  motivo: string;
  estadoStockDevuelto: string;
  estado: string;
  fecha: Date;
};

export type InventarioType = {
  id: number;
  producto: ProductoType;
  stockActual: number;
  umbralMinimo: number;
};

export type LoteType = {
  id: number;
  producto: ProductoType;
  fechaIngreso: Date;
  fechaVencimiento: Date;
  cantidad: number;
};

export type Suministro_ProductoType = {
  productoId: number;
  proveedorId: number;
  producto: ProductoType;
  proveedor: ProveedorType;
};
