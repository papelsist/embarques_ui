import React, { useContext, useEffect, useMemo, useState } from 'react';
import {
    Avatar,
    Box,
    Chip,
    CircularProgress,
    Dialog,
    Divider,
    IconButton,
    List,
    ListItemButton,
    Paper,
    Tooltip,
    Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import RouteIcon from '@mui/icons-material/Route';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import MyLocationIcon from '@mui/icons-material/MyLocation';
import axios from 'axios';
import { apiUrl } from '../../conf/axios_instance';
import { ContextEmbarques } from '../../context/ContextEmbarques';
import Mapa from '../../components/map/Mapa';

const CENTRO_INICIAL = { latitud: 19.41005, longitud: -99.099976 };

const formatNumero = (value) => {
    const numero = Number(value);
    if (!Number.isFinite(numero)) return '—';
    return numero.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const formatFechaHora = (value) => {
    if (!value) return '—';
    const fecha = new Date(value);
    if (Number.isNaN(fecha.getTime())) return value;
    return fecha.toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' });
};

const formatDireccion = (instruccion) => {
    if (!instruccion) return 'Sin dirección';
    const partes = [
        instruccion.direccion_calle,
        instruccion.direccion_numero_exterior,
        instruccion.direccion_colonia,
        instruccion.direccion_codigo_postal ? `C.P. ${instruccion.direccion_codigo_postal}` : null,
        instruccion.direccion_municipio,
        instruccion.direccion_estado,
    ].filter(Boolean);
    return partes.length ? partes.join(', ') : 'Sin dirección';
};

const coordenada = (latitud, longitud) => {
    const lat = Number(latitud);
    const lng = Number(longitud);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
    if (lat === 0 && lng === 0) return null;
    return { latitud: lat, longitud: lng };
};

const dato = (etiqueta, valor) => (
    <Typography variant="caption" color="text.secondary" component="div">
        {etiqueta}: <Box component="span" sx={{ color: 'text.primary', fontWeight: 600 }}>{valor || '—'}</Box>
    </Typography>
);

const RutaRegresoDialog = ({ embarque, open, onClose }) => {
    const { auth, sucursales } = useContext(ContextEmbarques);
    const [partidas, setPartidas] = useState([]);
    const [seleccionId, setSeleccionId] = useState(null);
    const [center, setCenter] = useState(CENTRO_INICIAL);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!open || !embarque?.id) return undefined;
        let activo = true;
        const cargar = async () => {
            setLoading(true);
            setError(null);
            setPartidas([]);
            setSeleccionId(null);
            setCenter(CENTRO_INICIAL);
            try {
                const url = `${apiUrl.url}embarques/ruta_embarque/${embarque.id}`;
                const resp = await axios.get(url, {
                    headers: { Authorization: `Bearer ${auth.access}` },
                });
                if (!activo) return;
                setPartidas(resp.data?.partidas || []);
            } catch (err) {
                if (!activo) return;
                setError('No se pudo cargar la ruta del embarque');
            } finally {
                if (activo) setLoading(false);
            }
        };
        cargar();
        return () => {
            activo = false;
        };
    }, [open, embarque?.id, auth?.access]);

    const puntos = useMemo(() => {
        const marcas = [];
        partidas.forEach((partida) => {
            const documento = partida.documento || 'Sin documento';
            const destinatario = partida.envio?.destinatario || partida.destinatario || 'Sin destinatario';
            const entrega = coordenada(
                partida.envio?.instruccion?.direccion_latitud,
                partida.envio?.instruccion?.direccion_longitud
            );
            const arribo = coordenada(partida.arribo_latitud, partida.arribo_longitud);
            const recepcion = coordenada(partida.recepcion_latitud, partida.recepcion_longitud);
            if (entrega) {
                marcas.push({
                    nombre: `Entrega ${documento} — ${destinatario}`,
                    ...entrega,
                    tipo: 'ENTREGA',
                });
            }
            if (arribo) {
                marcas.push({
                    nombre: `Arribo ${documento} — ${formatFechaHora(partida.arribo)}`,
                    ...arribo,
                    tipo: 'ARRIBO',
                });
            }
            if (recepcion) {
                marcas.push({
                    nombre: `Recepción ${documento} — ${formatFechaHora(partida.recepcion)}`,
                    ...recepcion,
                    tipo: 'RECEPCION',
                });
            }
        });
        return [...(sucursales || []), ...marcas];
    }, [partidas, sucursales]);

    const seleccion = partidas.find((partida) => partida.id === seleccionId) || null;
    const productos = seleccion?.detalles || [];

    const seleccionar = (partida) => {
        setSeleccionId(partida.id);
        const entrega = coordenada(
            partida.envio?.instruccion?.direccion_latitud,
            partida.envio?.instruccion?.direccion_longitud
        );
        const arribo = coordenada(partida.arribo_latitud, partida.arribo_longitud);
        const recepcion = coordenada(partida.recepcion_latitud, partida.recepcion_longitud);
        const foco = entrega || arribo || recepcion;
        if (foco) setCenter(foco);
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            fullWidth
            maxWidth="xl"
            PaperProps={{
                sx: {
                    width: '92%',
                    maxWidth: '1200px',
                    height: '78vh',
                    minHeight: 520,
                    maxHeight: '90vh',
                    m: 2,
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                },
            }}
        >
            <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden', bgcolor: '#f4f6f8' }}>
                <Paper
                    elevation={0}
                    sx={{
                        px: 2.5,
                        py: 1.5,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        borderRadius: 0,
                        borderBottom: 1,
                        borderColor: 'divider',
                    }}
                >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
                        <RouteIcon color="primary" />
                        <Box sx={{ minWidth: 0 }}>
                            <Typography variant="subtitle1" fontWeight={700} noWrap>
                                Ruta — {embarque?.documento || ''}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" noWrap>
                                {embarque?.operador_nombre} · {embarque?.sucursal_nombre}
                            </Typography>
                        </Box>
                        <Chip size="small" label={`${partidas.length} entrega${partidas.length === 1 ? '' : 's'}`} />
                    </Box>
                    <IconButton onClick={onClose} aria-label="Cerrar">
                        <CloseIcon />
                    </IconButton>
                </Paper>

                {loading ? (
                    <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <CircularProgress />
                    </Box>
                ) : (
                    <Box sx={{ flex: 1, display: 'flex', minHeight: 0, gap: 1, p: 1 }}>
                        <Box sx={{ flex: 1, minWidth: 0, position: 'relative', borderRadius: 2, overflow: 'hidden', bgcolor: '#fff' }}>
                            <Paper
                                elevation={2}
                                sx={{
                                    position: 'absolute',
                                    top: 12,
                                    left: 12,
                                    zIndex: 1000,
                                    px: 1.25,
                                    py: 0.75,
                                    display: 'flex',
                                    gap: 1,
                                }}
                            >
                                <Chip size="small" label="Entrega" sx={{ bgcolor: '#FF0055', color: '#fff' }} />
                                <Chip size="small" label="Arribo" sx={{ bgcolor: '#1565C0', color: '#fff' }} />
                                <Chip size="small" label="Recepción" sx={{ bgcolor: '#2E7D32', color: '#fff' }} />
                            </Paper>
                            <Box sx={{ position: 'absolute', top: 12, right: 12, zIndex: 1000 }}>
                                <Tooltip title="Centrar mapa">
                                    <Paper elevation={2}>
                                        <IconButton size="small" color="primary" onClick={() => setCenter(CENTRO_INICIAL)}>
                                            <MyLocationIcon fontSize="small" />
                                        </IconButton>
                                    </Paper>
                                </Tooltip>
                            </Box>
                            <Box sx={{ position: 'absolute', inset: 0, '& .leaflet-container': { height: '100% !important', width: '100% !important' } }}>
                                <Mapa puntos={puntos} center={center} />
                            </Box>
                        </Box>

                        <Box sx={{ width: 440, maxWidth: '44%', display: 'flex', flexDirection: 'column', minHeight: 0, bgcolor: '#fff', borderRadius: 2, overflow: 'hidden' }}>
                            <Box sx={{ px: 2, py: 1.25, display: 'flex', alignItems: 'center', gap: 1 }}>
                                <LocationOnIcon color="primary" />
                                <Typography variant="subtitle2" fontWeight={700}>
                                    Entregas
                                </Typography>
                            </Box>
                            <Divider />
                            {error && (
                                <Typography variant="body2" color="error" sx={{ p: 2 }}>
                                    {error}
                                </Typography>
                            )}
                            <List dense disablePadding sx={{ flex: seleccion ? '0 0 46%' : 1, overflow: 'auto', p: 1 }}>
                                {partidas.length === 0 && !error && (
                                    <Typography variant="body2" color="text.secondary" sx={{ p: 2 }}>
                                        Este embarque no tiene entregas
                                    </Typography>
                                )}
                                {partidas.map((partida, index) => {
                                    const activa = partida.id === seleccionId;
                                    const instruccion = partida.envio?.instruccion;
                                    const tieneEntrega = Boolean(coordenada(instruccion?.direccion_latitud, instruccion?.direccion_longitud));
                                    const tieneArribo = Boolean(coordenada(partida.arribo_latitud, partida.arribo_longitud));
                                    const tieneRecepcion = Boolean(coordenada(partida.recepcion_latitud, partida.recepcion_longitud));
                                    return (
                                        <ListItemButton
                                            key={partida.id || index}
                                            selected={activa}
                                            onClick={() => seleccionar(partida)}
                                            sx={{ alignItems: 'flex-start', borderRadius: 2, mb: 0.75, border: 1, borderColor: activa ? 'primary.main' : 'divider' }}
                                        >
                                            <Avatar sx={{ width: 28, height: 28, mr: 1, mt: 0.25, fontSize: '0.75rem', bgcolor: activa ? 'primary.main' : 'grey.200', color: activa ? '#fff' : 'text.primary' }}>
                                                {index + 1}
                                            </Avatar>
                                            <Box sx={{ minWidth: 0 }}>
                                                <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mb: 0.25 }}>
                                                    <Chip size="small" label={partida.documento || 'Sin documento'} sx={{ height: 20 }} />
                                                    {!tieneEntrega && <Chip size="small" label="Sin dirección" color="warning" sx={{ height: 20 }} />}
                                                    {!tieneArribo && <Chip size="small" label="Sin arribo" variant="outlined" sx={{ height: 20 }} />}
                                                    {!tieneRecepcion && <Chip size="small" label="Sin recepción" variant="outlined" sx={{ height: 20 }} />}
                                                </Box>
                                                <Typography variant="body2" fontWeight={600}>
                                                    {partida.envio?.destinatario || partida.destinatario || 'Sin destinatario'}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary" component="div">
                                                    {formatDireccion(instruccion)}
                                                </Typography>
                                                {dato('Arribo', formatFechaHora(partida.arribo))}
                                                {dato('Recepción', formatFechaHora(partida.recepcion))}
                                                {dato('Recibió', partida.recibio)}
                                            </Box>
                                        </ListItemButton>
                                    );
                                })}
                            </List>
                            {seleccion && (
                                <Box sx={{ flex: 1, minHeight: 0, overflow: 'auto', borderTop: 1, borderColor: 'divider', p: 1.5 }}>
                                    <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
                                        Partidas — {seleccion.documento}
                                    </Typography>
                                    {productos.length === 0 ? (
                                        <Typography variant="body2" color="text.secondary">
                                            Esta entrega no tiene partidas
                                        </Typography>
                                    ) : (
                                        productos.map((producto) => (
                                            <Box key={producto.id} sx={{ mb: 1 }}>
                                                <Typography variant="body2" fontWeight={600}>
                                                    {producto.clave} — {producto.descripcion}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary">
                                                    Cant. {formatNumero(producto.cantidad)} · {formatNumero(producto.kilos)} kg · ${formatNumero(producto.valor)}
                                                </Typography>
                                            </Box>
                                        ))
                                    )}
                                </Box>
                            )}
                        </Box>
                    </Box>
                )}
            </Box>
        </Dialog>
    );
};

export default RutaRegresoDialog;
