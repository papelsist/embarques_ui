import React, { useContext, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { Box, Typography, Button, Fab, Tooltip } from '@mui/material';
import HomeIcon from '@mui/icons-material/Home';
import { ContextEmbarques } from '../../context/ContextEmbarques';
import { LogoIcon, ClienteIcon, ClienteIconSeleccionado } from '../../components/map/iconos_mapa';

// Usa Mapbox solo si hay token en VITE_MAPBOX_TOKEN (el token embebido del repo está inválido).
const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN || '';

const MAP_TILE = MAPBOX_TOKEN
    ? {
          url: `https://api.mapbox.com/styles/v1/mapbox/streets-v12/tiles/{z}/{x}/{y}?access_token=${MAPBOX_TOKEN}`,
          attribution:
              '© <a href="https://www.mapbox.com/about/maps/">Mapbox</a> © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
          tileSize: 512,
          zoomOffset: -1,
          maxZoom: 30,
      }
    : {
          url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
          attribution:
              '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          maxZoom: 30,
      };

// Componente para controlar el centro del mapa

const MapController = ({ center }) => {
    const map = useMap();
    const { mapaZoom } = useContext(ContextEmbarques);
    const zoomRef = useRef(mapaZoom);
    const prevCenterRef = useRef(null);

    zoomRef.current = mapaZoom;

    useEffect(() => {
        if (!center?.latitud || !center?.longitud) return;

        const prev = prevCenterRef.current;
        if (
            prev &&
            prev.latitud === center.latitud &&
            prev.longitud === center.longitud
        ) {
            return;
        }

        prevCenterRef.current = {
            latitud: center.latitud,
            longitud: center.longitud,
        };

        map.flyTo(
            { lat: center.latitud, lng: center.longitud },
            zoomRef.current
        );
    }, [center?.latitud, center?.longitud, map]);

    return null;
};

// Sincroniza el zoom del mapa hacia el context solo cuando el usuario/mapa cambia el zoom
const MapZoomSync = () => {
    const map = useMap();
    const { setMapaZoom } = useContext(ContextEmbarques);

    useEffect(() => {
        const onZoomEnd = () => {
            setMapaZoom(map.getZoom());
        };

        map.on('zoomend', onZoomEnd);
        return () => {
            map.off('zoomend', onZoomEnd);
        };
    }, [map, setMapaZoom]);

    return null;
};

// Componente para redimensionar el mapa cuando cambia el tamaño del contenedor
const MapResizeHandler = ({ isFullscreen }) => {
    const map = useMap();
    
    useEffect(() => {
        // Pequeño delay para asegurar que el DOM se haya actualizado
        const timer = setTimeout(() => {
            map.invalidateSize();
        }, 100);
        
        // También redimensionar cuando cambia el tamaño de la ventana
        const handleResize = () => {
            setTimeout(() => {
                map.invalidateSize();
            }, 100);
        };
        
        window.addEventListener('resize', handleResize);
        
        return () => {
            clearTimeout(timer);
            window.removeEventListener('resize', handleResize);
        };
    }, [isFullscreen, map]);
    
    return null;
};

// Componente para cerrar el popup
const PopupContent = ({ envio, onAsignarEnvio }) => {
    const map = useMap();
    
    const handleAsignar = () => {
        if (onAsignarEnvio) {
            onAsignarEnvio(envio);
            map.closePopup();
        }
    };

    return (
        <>
            <Typography variant="subtitle2" fontWeight="bold">
                Factura: {envio.documento}
            </Typography>
            <Typography variant="body2">
                Cliente: {envio.destinatario || 'N/A'}
            </Typography>
            <Typography variant="body2">
                Dirección: {envio.instruccion.direccion_calle || 'N/A'}
            </Typography>
            <Button 
                variant="outlined" 
                color="primary" 
                onClick={handleAsignar}
            >
                Asignar
            </Button>
        </>
    );
};

// Componente para centrar el mapa en la sucursal
const CentrarSucursalButton = ({ sucursal, onCentrar }) => {
    const map = useMap();
    const { setMapaZoom } = useContext(ContextEmbarques);
    
    const handleCentrar = () => {
        if (sucursal && sucursal.direccion_latitud && sucursal.direccion_longitud) {
            const latlng = { lat: sucursal.direccion_latitud, lng: sucursal.direccion_longitud };
            setMapaZoom(12);
            map.flyTo(latlng, 12);
            if (onCentrar) {
                onCentrar();
            }
        }
    };

    if (!sucursal || !sucursal.direccion_latitud || !sucursal.direccion_longitud) {
        return null;
    }

    return (
        <Box
            sx={{
                position: 'absolute',
                bottom: 20,
                right: 20,
                zIndex: 1000,
            }}
        >
            <Tooltip title="Centrar en sucursal" arrow>
                <Fab
                    color="primary"
                    size="medium"
                    onClick={handleCentrar}
                    sx={{
                        boxShadow: 3,
                        '&:hover': {
                            boxShadow: 6,
                        }
                    }}
                >
                    <HomeIcon />
                </Fab>
            </Tooltip>
        </Box>
    );
};

const GeolocalizacionEnviosMap = ({sucursal, envios, envioSeleccionado, onCentrarSucursal, onAsignarEnvio, isFullscreen = false}) => {
    const { mapaZoom } = useContext(ContextEmbarques);

    // Verificar que la sucursal tenga coordenadas
    const tieneCoordenadas = sucursal && 
    sucursal.direccion_latitud && 
    sucursal.direccion_longitud;
    
    // Si hay un envío seleccionado con coordenadas, usar esas coordenadas
    const tieneEnvioSeleccionado = envioSeleccionado && 
    envioSeleccionado.instruccion?.direccion_latitud && 
    envioSeleccionado.instruccion?.direccion_longitud;

    // Coordenadas por defecto (Ciudad de México) si no hay sucursal
    const centroMapa = tieneEnvioSeleccionado
        ? [envioSeleccionado.instruccion.direccion_latitud, envioSeleccionado.instruccion.direccion_longitud]
        : tieneCoordenadas
        ? [sucursal.direccion_latitud, sucursal.direccion_longitud]
        : [19.4618881, -99.1764352];

    const centerObj = tieneEnvioSeleccionado
        ? { latitud: envioSeleccionado.instruccion.direccion_latitud, longitud: envioSeleccionado.instruccion.direccion_longitud }
        : tieneCoordenadas
        ? { latitud: sucursal.direccion_latitud, longitud: sucursal.direccion_longitud }
        : { latitud: 19.46, longitud: -99.18 };


    return (
        
            <Box sx={{ flex: 1, position: 'relative', width: '100%', height: '100%' }}>
                <MapContainer
                    center={centroMapa}
                    zoom={mapaZoom}
                    scrollWheelZoom={true}
                    style={{ height: '100%', width: '100%' }}
                >
                    <TileLayer
                        attribution={MAP_TILE.attribution}
                        url={MAP_TILE.url}
                        {...(MAP_TILE.tileSize != null ? { tileSize: MAP_TILE.tileSize } : {})}
                        {...(MAP_TILE.zoomOffset != null ? { zoomOffset: MAP_TILE.zoomOffset } : {})}
                        maxZoom={MAP_TILE.maxZoom}
                    />
                    
                    {/* Marcador de la sucursal */}
                    {tieneCoordenadas && (
                        <Marker 
                            position={[sucursal.direccion_latitud, sucursal.direccion_longitud]} 
                            icon={LogoIcon}
                        >
                            <Popup>
                                <Typography variant="subtitle2" fontWeight="bold">
                                    Sucursal: {sucursal.nombre || 'N/A'}
                                </Typography>
                                <Typography variant="body2">
                                    {sucursal.direccion || 'Sin dirección'}
                                </Typography>
                            </Popup>
                        </Marker>
                    )}

                    {/* Marcadores de los envíos */}
                    {envios.map((envio) => {
                        if (envio.instruccion.direccion_latitud && envio.instruccion.direccion_longitud) {
                            const esSeleccionado = envioSeleccionado?.id != null && envio.id === envioSeleccionado.id;
                            return (
                                <Marker
                                    key={envio.id || envio.factura}
                                    position={[envio.instruccion.direccion_latitud, envio.instruccion.direccion_longitud]}
                                    icon={esSeleccionado ? ClienteIconSeleccionado : ClienteIcon}
                                    zIndexOffset={esSeleccionado ? 1000 : 0}
                                >
                                    <Popup>
                                        <PopupContent envio={envio} onAsignarEnvio={onAsignarEnvio} />
                                    </Popup>
                                </Marker>
                            );
                        }
                        return null;
                    })}

                    <MapController center={centerObj} />
                    <MapZoomSync />
                    <MapResizeHandler isFullscreen={isFullscreen} />
                    <CentrarSucursalButton sucursal={sucursal} onCentrar={onCentrarSucursal} />
                </MapContainer>
            </Box>
    );
};

export default GeolocalizacionEnviosMap;
