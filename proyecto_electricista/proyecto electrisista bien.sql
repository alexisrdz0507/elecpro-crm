-- ==================== CREAR BASE DE DATOS ====================
CREATE DATABASE InstalacionesElectricas;
GO

USE InstalacionesElectricas;
GO

-- ==================== TABLA: CLIENTES ====================
CREATE TABLE Clientes (
    id UNIQUEIDENTIFIER DEFAULT NEWID() PRIMARY KEY,
    nombre NVARCHAR(100) NOT NULL,
    telefono NVARCHAR(20),
    email NVARCHAR(100),
    direccion NVARCHAR(200),
    tipo_cliente NVARCHAR(20) CHECK (tipo_cliente IN ('hogar', 'residencia', 'empresa')),
    referencia NVARCHAR(50),
    created_at DATETIME DEFAULT GETDATE()
);
GO

-- ==================== TABLA: PROYECTOS ====================
CREATE TABLE Proyectos (
    id UNIQUEIDENTIFIER DEFAULT NEWID() PRIMARY KEY,
    proyecto_id NVARCHAR(50) UNIQUE NOT NULL,
    cliente_id UNIQUEIDENTIFIER,
    tipo_servicio NVARCHAR(50) NOT NULL,
    descripcion NVARCHAR(500),
    requiere_materiales NVARCHAR(20),
    tiene_planos NVARCHAR(10),
    estatus NVARCHAR(50) DEFAULT 'Cotización enviada',
    fecha_creacion DATETIME DEFAULT GETDATE(),
    fecha_actualizacion DATETIME DEFAULT GETDATE(),
    FOREIGN KEY (cliente_id) REFERENCES Clientes(id) ON DELETE CASCADE
);
GO

-- ==================== TABLA: MATERIALES ====================
CREATE TABLE Materiales (
    id UNIQUEIDENTIFIER DEFAULT NEWID() PRIMARY KEY,
    nombre NVARCHAR(100) NOT NULL,
    categoria NVARCHAR(50),
    costo_unitario DECIMAL(10,2),
    unidades_almacen INT DEFAULT 0
);
GO

-- ==================== TABLA: MENSAJES_CONTACTO ====================
CREATE TABLE MensajesContacto (
    id UNIQUEIDENTIFIER DEFAULT NEWID() PRIMARY KEY,
    nombre NVARCHAR(100) NOT NULL,
    email NVARCHAR(100) NOT NULL,
    telefono NVARCHAR(20),
    asunto NVARCHAR(100) NOT NULL,
    mensaje NVARCHAR(MAX) NOT NULL,
    leido BIT DEFAULT 0,
    fecha_envio DATETIME DEFAULT GETDATE()
);
GO

-- ==================== ÍNDICES ====================
CREATE INDEX IX_Proyectos_ProyectoId ON Proyectos(proyecto_id);
CREATE INDEX IX_Proyectos_Estatus ON Proyectos(estatus);
CREATE INDEX IX_Proyectos_ClienteId ON Proyectos(cliente_id);
CREATE INDEX IX_Mensajes_Leido ON MensajesContacto(leido);
CREATE INDEX IX_Mensajes_Fecha ON MensajesContacto(fecha_envio);
GO

-- ==================== MATERIALES DE EJEMPLO ====================
INSERT INTO Materiales (nombre, categoria, costo_unitario, unidades_almacen) VALUES
('Cable Calibre 12', 'Cables', 350.00, 100),
('Cable Calibre 10', 'Cables', 450.00, 80),
('Interruptor Sencillo', 'Interruptores', 45.00, 200),
('Interruptor Doble', 'Interruptores', 65.00, 150),
('Contacto Polarizado', 'Contactos', 35.00, 300),
('Contacto con USB', 'Contactos', 120.00, 100),
('Lámpara LED 12W', 'Iluminación', 89.00, 50),
('Centro de Carga 12 Circuitos', 'Centros de Carga', 850.00, 20),
('Pastilla 15A', 'Pastillas', 55.00, 150),
('Pastilla 20A', 'Pastillas', 65.00, 150),
('Tubería Conduit 1/2', 'Canalización', 120.00, 200),
('Caja Cuadrada 4x4', 'Cajas', 25.00, 300);
GO

-- ==================== PROCEDIMIENTO CORREGIDO ====================
CREATE OR ALTER PROCEDURE sp_RegistrarSolicitud
    @nombre NVARCHAR(100),
    @telefono NVARCHAR(20),
    @email NVARCHAR(100),
    @direccion NVARCHAR(200),
    @tipo_cliente NVARCHAR(20),
    @tipo_servicio NVARCHAR(50),
    @descripcion NVARCHAR(500),
    @proyecto_id NVARCHAR(50) OUTPUT
AS
BEGIN
    DECLARE @cliente_id UNIQUEIDENTIFIER;
    DECLARE @fecha DATETIME = GETDATE();
    DECLARE @fecha_str NVARCHAR(8);
    DECLARE @numero_aleatorio NVARCHAR(6);
    DECLARE @tabla_temp TABLE (id UNIQUEIDENTIFIER);
    
    -- Formatear fecha: YYYYMMDD
    SET @fecha_str = CONVERT(NVARCHAR(8), @fecha, 112);
    
    -- Generar número aleatorio de 6 dígitos
    SET @numero_aleatorio = RIGHT('000000' + CAST(ABS(CHECKSUM(NEWID())) % 1000000 AS NVARCHAR(6)), 6);
    
    -- Generar ID del proyecto: ELEC-20250420-123456
    SET @proyecto_id = 'ELEC-' + @fecha_str + '-' + @numero_aleatorio;
    
    -- Insertar cliente y obtener su ID
    INSERT INTO Clientes (nombre, telefono, email, direccion, tipo_cliente)
    OUTPUT INSERTED.id INTO @tabla_temp
    VALUES (@nombre, @telefono, @email, @direccion, @tipo_cliente);
    
    -- Obtener el ID del cliente insertado
    SELECT @cliente_id = id FROM @tabla_temp;
    
    -- Insertar proyecto
    INSERT INTO Proyectos (proyecto_id, cliente_id, tipo_servicio, descripcion, estatus)
    VALUES (@proyecto_id, @cliente_id, @tipo_servicio, @descripcion, 'Cotización enviada');
    
    -- Retornar el ID generado
    SELECT @proyecto_id AS ProyectoID;
END
GO

-- Probar el procedimiento
DECLARE @id_generado NVARCHAR(50);

EXEC sp_RegistrarSolicitud
    @nombre = 'Cliente Prueba',
    @telefono = '55 1234 5678',
    @email = 'prueba@email.com',
    @direccion = 'Calle Falsa 123',
    @tipo_cliente = 'hogar',
    @tipo_servicio = 'nueva',
    @descripcion = 'Instalación completa de casa nueva',
    @proyecto_id = @id_generado OUTPUT;

-- Ver el ID generado
SELECT @id_generado AS ID_Generado;

-- Verificar que se insertó el cliente
SELECT * FROM Clientes;

-- Verificar que se insertó el proyecto
SELECT * FROM Proyectos;

https://rixxwwcpkkpcaxfgxzoj.supabase.co

sb_publishable_6Rjx27mkUBR4_oFTocRx7Q_oXqvWXbF