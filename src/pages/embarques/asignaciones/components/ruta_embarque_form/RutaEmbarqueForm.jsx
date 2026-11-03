import React, { useContext, useEffect, useState } from 'react';
import {
    Box,
    Paper,
    Typography,
    IconButton,
    List,
    ListItemButton,
    Divider,
    Tooltip,
    Chip,
    Avatar,
} from '@mui/material';
import MyLocationIcon from '@mui/icons-material/MyLocation';
import CloseIcon from '@mui/icons-material/Close';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import RouteIcon from '@mui/icons-material/Route';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import { ContextEmbarques } from '../../../../../context/ContextEmbarques';
import Mapa from '../../../../../components/map/Mapa';

const PIN_COLOR = '#FF0055';

const RutaEmbarqueForm = ({ ruta, setShowRuta, variant = 'default' }) => {
    const { sucursales } = useContext(ContextEmbarques);
    const [center, setCenter] = useState({ latitud: 19.410050, longitud: -99.099976 });
    const [puntos, setPuntos] = useState([]);
    const [destinos, setDestinos] = useState([]);
    const [entregaSeleccionada, setEntregaSeleccionada] = useState(null);
    const isGeo = variant === 'geolocalizacion';

    const centrarEntrega = (destino) => {
        if (destino?.instruccion?.direccion_latitud && destino?.instruccion?.direccion_longitud) {
            setCenter({
                latitud: destino.instruccion.direccion_latitud,
                longitud: destino.instruccion.direccion_longitud,
            });
        }
    };

    const seleccionarEntrega = (destino) => {
        centrarEntrega(destino);
        setEntregaSeleccionada(destino);
    };

    const centrarMapa = () => {
        setCenter({ latitud: 19.410050, longitud: -99.099976 });
        setEntregaSeleccionada(null);
    };

    const buildPuntos = () => {
        if (!ruta || ruta.length === 0) return;

        const ubicaciones = ruta
            .filter(
                (destino) =>
                    destino?.instruccion?.direccion_latitud && destino?.instruccion?.direccion_longitud
            )
            .map((destino) => ({
                nombre: destino.destinatario || 'Sin nombre',
                latitud: destino.instruccion.direccion_latitud,
                longitud: destino.instruccion.direccion_longitud,
                tipo: 'ENTREGA',
            }));

        setPuntos([...sucursales, ...ubicaciones]);
    };

    useEffect(() => {
        if (ruta) {
            setDestinos(ruta);
            buildPuntos();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [ruta]);

    const formatDireccion = (instruccion) => {
        if (!instruccion) return { direccion1: 'Sin dirección', direccion2: '' };

        const calle = instruccion.direccion_calle || '';
        const numExt = instruccion.direccion_numero_exterior || '';
        const numInt = instruccion.direccion_numero_interior ? ` Int. ${instruccion.direccion_numero_interior}` : '';
        const colonia = instruccion.direccion_colonia || '';
        const cp = instruccion.direccion_codigo_postal || '';
        const municipio = instruccion.direccion_municipio || '';
        const estado = instruccion.direccion_estado || '';

        const direccion1 = `${calle} ${numExt}${numInt}`.trim() || 'Sin dirección';
        const direccion2 = [colonia, cp ? `C.P. ${cp}` : '', municipio, estado].filter(Boolean).join(', ');

        return { direccion1, direccion2 };
    };

    const listPanelWidth = isGeo ? 380 : 400;

    return (
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden', bgcolor: '#f4f6f8' }}>
            <Paper
                elevation={0}
                sx={{
                    px: 2.5,
                    py: 1.75,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderRadius: 0,
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                    flexShrink: 0,
                    bgcolor: '#fff',
                    backgroundImage: 'linear-gradient(180deg, #ffffff 0%, #fafbfc 100%)',
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, flexWrap: 'wrap', minWidth: 0 }}>
                    <Box
                        sx={{
                            width: 36,
                            height: 36,
                            borderRadius: 1.5,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            bgcolor: 'rgba(25, 118, 210, 0.08)',
                            color: 'primary.main',
                            flexShrink: 0,
                        }}
                    >
                        <RouteIcon fontSize="small" />
                    </Box>
                    <Box sx={{ minWidth: 0 }}>
                        <Typography variant="subtitle1" fontWeight={700} sx={{ lineHeight: 1.2 }}>
                            Ruta de entregas
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            Selecciona una entrega para centrarla en el mapa
                        </Typography>
                    </Box>
                    {destinos.length > 0 && (
                        <Chip
                            label={`${destinos.length} entrega${destinos.length === 1 ? '' : 's'}`}
                            size="small"
                            sx={{
                                height: 24,
                                fontSize: '0.72rem',
                                fontWeight: 600,
                                bgcolor: 'rgba(255, 0, 85, 0.08)',
                                color: PIN_COLOR,
                                border: '1px solid rgba(255, 0, 85, 0.22)',
                            }}
                        />
                    )}
                </Box>
                <Tooltip title="Cerrar">
                    <IconButton
                        size="small"
                        onClick={() => setShowRuta(false)}
                        aria-label="Cerrar"
                        sx={{
                            bgcolor: 'action.hover',
                            '&:hover': { bgcolor: 'action.selected' },
                        }}
                    >
                        <CloseIcon fontSize="small" />
                    </IconButton>
                </Tooltip>
            </Paper>

            <Box sx={{ flex: 1, display: 'flex', overflow: 'hidden', minHeight: 0, gap: 0, p: 1, bgcolor: '#f4f6f8' }}>
                <Box
                    sx={{
                        flex: 1,
                        position: 'relative',
                        minWidth: 0,
                        minHeight: 0,
                        borderRadius: 2,
                        border: '4px solid #fff',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                        overflow: 'hidden',
                        bgcolor: '#fff',
                    }}
                >
                    <Box
                        sx={{
                            position: 'absolute',
                            top: 12,
                            right: 12,
                            zIndex: 1000,
                        }}
                    >
                        <Tooltip title="Centrar mapa">
                            <Paper
                                elevation={2}
                                sx={{
                                    borderRadius: 2,
                                    bgcolor: 'background.paper',
                                    overflow: 'hidden',
                                }}
                            >
                                <IconButton onClick={centrarMapa} color="primary" size="small" sx={{ borderRadius: 2 }}>
                                    <MyLocationIcon fontSize="small" />
                                </IconButton>
                            </Paper>
                        </Tooltip>
                    </Box>
                    <Box
                        sx={{
                            width: '100%',
                            height: '100%',
                            position: 'absolute',
                            inset: 0,
                            '& .leaflet-container': {
                                height: '100% !important',
                                width: '100% !important',
                            },
                        }}
                    >
                        <Mapa puntos={puntos} center={center} />
                    </Box>
                </Box>

                <Box
                    sx={{
                        width: listPanelWidth,
                        maxWidth: '42%',
                        display: 'flex',
                        flexDirection: 'column',
                        overflow: 'hidden',
                        bgcolor: '#f7f8fa',
                        flexShrink: 0,
                    }}
                >
                    <Box
                        sx={{
                            px: 2,
                            py: 1.5,
                            borderBottom: '1px solid',
                            borderColor: 'divider',
                            bgcolor: '#fff',
                            flexShrink: 0,
                        }}
                    >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <LocationOnIcon sx={{ color: PIN_COLOR, fontSize: 20 }} />
                            <Typography variant="subtitle2" fontWeight={700}>
                                Entregas
                            </Typography>
                        </Box>
                    </Box>

                    <Box
                        sx={{
                            flex: 1,
                            overflowY: 'auto',
                            overflowX: 'hidden',
                            minHeight: 0,
                            p: 1.25,
                        }}
                    >
                        {destinos.length === 0 ? (
                            <Box
                                sx={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    height: '100%',
                                    px: 3,
                                    py: 4,
                                    textAlign: 'center',
                                }}
                            >
                                <Box
                                    sx={{
                                        width: 64,
                                        height: 64,
                                        borderRadius: '50%',
                                        bgcolor: 'rgba(255, 0, 85, 0.08)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        mb: 1.5,
                                    }}
                                >
                                    <PlaceOutlinedIcon sx={{ fontSize: 32, color: PIN_COLOR }} />
                                </Box>
                                <Typography variant="body2" fontWeight={600} color="text.primary">
                                    No hay entregas disponibles
                                </Typography>
                                <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
                                    Cuando haya destinos en la ruta aparecerán aquí
                                </Typography>
                            </Box>
                        ) : (
                            <List dense disablePadding sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                                {destinos.map((destino, index) => {
                                    const isSelected = entregaSeleccionada?.id === destino.id;
                                    const { direccion1, direccion2 } = formatDireccion(destino.instruccion);
                                    const tieneCoords =
                                        destino?.instruccion?.direccion_latitud &&
                                        destino?.instruccion?.direccion_longitud;

                                    return (
                                        <ListItemButton
                                            key={destino.id || index}
                                            onClick={() => seleccionarEntrega(destino)}
                                            selected={isSelected}
                                            sx={{
                                                alignItems: 'flex-start',
                                                gap: 1.25,
                                                py: 1.25,
                                                px: 1.25,
                                                borderRadius: 2,
                                                border: '1px solid',
                                                borderColor: isSelected ? 'rgba(255, 0, 85, 0.35)' : 'rgba(0,0,0,0.06)',
                                                bgcolor: isSelected ? 'rgba(255, 0, 85, 0.05)' : '#fff',
                                                boxShadow: isSelected
                                                    ? '0 2px 10px rgba(255, 0, 85, 0.12)'
                                                    : '0 1px 2px rgba(0,0,0,0.04)',
                                                transition: 'border-color 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease',
                                                '&.Mui-selected': {
                                                    bgcolor: 'rgba(255, 0, 85, 0.05)',
                                                },
                                                '&.Mui-selected:hover': {
                                                    bgcolor: 'rgba(255, 0, 85, 0.08)',
                                                },
                                                '&:hover': {
                                                    bgcolor: isSelected ? 'rgba(255, 0, 85, 0.08)' : 'grey.50',
                                                    borderColor: isSelected
                                                        ? 'rgba(255, 0, 85, 0.45)'
                                                        : 'rgba(0,0,0,0.12)',
                                                },
                                            }}
                                        >
                                            <Avatar
                                                sx={{
                                                    width: 28,
                                                    height: 28,
                                                    mt: 0.25,
                                                    flexShrink: 0,
                                                    fontSize: '0.75rem',
                                                    fontWeight: 700,
                                                    bgcolor: isSelected ? PIN_COLOR : 'rgba(255, 0, 85, 0.12)',
                                                    color: isSelected ? '#fff' : PIN_COLOR,
                                                }}
                                            >
                                                {index + 1}
                                            </Avatar>
                                            <Box sx={{ minWidth: 0, flex: 1 }}>
                                                <Box
                                                    sx={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: 0.75,
                                                        flexWrap: 'wrap',
                                                        mb: 0.35,
                                                    }}
                                                >
                                                    {destino.documento && (
                                                        <Chip
                                                            label={destino.documento}
                                                            size="small"
                                                            sx={{
                                                                height: 20,
                                                                fontSize: '0.65rem',
                                                                fontWeight: 700,
                                                                bgcolor: 'rgba(25, 118, 210, 0.08)',
                                                                color: 'primary.main',
                                                            }}
                                                        />
                                                    )}
                                                    {destino.kilos != null && destino.kilos !== '' && (
                                                        <Chip
                                                            label={`${destino.kilos} kg`}
                                                            size="small"
                                                            variant="outlined"
                                                            sx={{ height: 20, fontSize: '0.65rem' }}
                                                        />
                                                    )}
                                                    {!tieneCoords && (
                                                        <Chip
                                                            label="Sin ubicación"
                                                            size="small"
                                                            sx={{
                                                                height: 20,
                                                                fontSize: '0.65rem',
                                                                bgcolor: 'warning.light',
                                                                color: 'warning.contrastText',
                                                            }}
                                                        />
                                                    )}
                                                </Box>
                                                <Typography
                                                    variant="body2"
                                                    fontWeight={600}
                                                    sx={{
                                                        lineHeight: 1.3,
                                                        wordBreak: 'break-word',
                                                    }}
                                                >
                                                    {destino.destinatario || 'Sin destinatario'}
                                                </Typography>
                                                <Typography
                                                    variant="caption"
                                                    color="text.secondary"
                                                    display="block"
                                                    sx={{ mt: 0.5, wordBreak: 'break-word', lineHeight: 1.35 }}
                                                >
                                                    {direccion1}
                                                </Typography>
                                                {direccion2 && (
                                                    <Typography
                                                        variant="caption"
                                                        color="text.disabled"
                                                        display="block"
                                                        sx={{ wordBreak: 'break-word', lineHeight: 1.35 }}
                                                    >
                                                        {direccion2}
                                                    </Typography>
                                                )}
                                            </Box>
                                        </ListItemButton>
                                    );
                                })}
                            </List>
                        )}
                    </Box>
                </Box>
            </Box>
        </Box>
    );
};

export default RutaEmbarqueForm;
