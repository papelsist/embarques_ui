import React, { useContext, useEffect, useMemo, useState } from 'react';
import { Alert, Box, CircularProgress, IconButton, Tooltip, Typography } from '@mui/material';
import PrintIcon from '@mui/icons-material/Print';
import RouteIcon from '@mui/icons-material/Route';
import axios from 'axios';
import { apiUrl } from '../../conf/axios_instance';
import { ContextEmbarques } from '../../context/ContextEmbarques';
import { useNavigate } from 'react-router-dom';
import { tiempoDesdeStr } from '../../utils/dateUtils';
import { sucursalesEnDatos } from './FiltroSucursal';
import TablaEmbarquesAdministracion from './TablaEmbarquesAdministracion';
import RutaAsignacionDialog from './RutaAsignacionDialog';

const formatNumero = (value) => {
    const numero = Number(value);
    if (!Number.isFinite(numero)) return '—';
    return numero.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const formatMoneda = (value) => {
    const numero = Number(value);
    if (!Number.isFinite(numero)) return '—';
    return numero.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
};

const AsignacionAdministracion = () => {
    const { auth } = useContext(ContextEmbarques);
    const navigate = useNavigate();
    const [datos, setDatos] = useState([]);
    const [sucursal, setSucursal] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [embarqueRuta, setEmbarqueRuta] = useState(null);
    const [imprimiendoId, setImprimiendoId] = useState(null);

    const imprimirAsignacion = async (embarque) => {
        if (!embarque?.id) return;
        setImprimiendoId(embarque.id);
        try {
            const url = `${apiUrl.url}embarques/reporte_asignacion`;
            const response = await axios.get(url, {
                params: { embarqueId: embarque.id },
                headers: { Authorization: `Bearer ${auth.access}` },
                responseType: 'blob',
            });
            const archivo = new Blob([response.data], { type: 'application/pdf' });
            const urlArchivo = URL.createObjectURL(archivo);
            window.open(urlArchivo);
        } catch (err) {
            if (err.response?.status === 401) {
                navigate('/login', { replace: true });
                return;
            }
            setError('No se pudo imprimir la asignación');
        } finally {
            setImprimiendoId(null);
        }
    };

    const sucursales = useMemo(() => sucursalesEnDatos(datos), [datos]);
    const visibles = useMemo(
        () => (sucursal ? datos.filter((item) => item.sucursal_nombre === sucursal) : datos),
        [datos, sucursal]
    );
    const totales = useMemo(
        () =>
            visibles.reduce(
                (acc, item) => ({
                    kilos: acc.kilos + Number(item.kilos || 0),
                    valor: acc.valor + Number(item.valor || 0),
                }),
                { kilos: 0, valor: 0 }
            ),
        [visibles]
    );

    const columns = useMemo(
        () => [
            { accessorKey: 'sucursal_nombre', header: 'Sucursal' },
            { accessorKey: 'documento', header: 'Documento', size: 110 },
            { accessorKey: 'operador_nombre', header: 'Operador', size: 340 },
            { accessorKey: 'fecha', header: 'Fecha', size: 120 },
            { accessorKey: 'facturas', header: 'Facturas', size: 100 },
            {
                accessorKey: 'kilos',
                header: 'Kilos',
                size: 110,
                Cell: ({ cell }) => formatNumero(cell.getValue()),
            },
            {
                accessorKey: 'valor',
                header: 'Valor',
                size: 130,
                Cell: ({ cell }) => formatMoneda(cell.getValue()),
            },
            {
                accessorKey: 'date_created',
                header: 'Tiempo',
                size: 150,
                Cell: ({ cell }) => (cell.getValue() ? tiempoDesdeStr(cell.getValue()) : '—'),
            },
            {
                id: 'ruta',
                header: '',
                size: 104,
                enableSorting: false,
                Cell: ({ row }) => (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25 }}>
                        <Tooltip title="Imprimir asignación">
                            <span>
                                <IconButton
                                    size="small"
                                    color="secondary"
                                    aria-label="Imprimir asignación"
                                    disabled={imprimiendoId === row.original.id}
                                    onClick={() => imprimirAsignacion(row.original)}
                                >
                                    {imprimiendoId === row.original.id ? (
                                        <CircularProgress size={16} />
                                    ) : (
                                        <PrintIcon fontSize="small" />
                                    )}
                                </IconButton>
                            </span>
                        </Tooltip>
                        <Tooltip title="Ver ruta, facturas y productos">
                            <IconButton
                                size="small"
                                color="primary"
                                aria-label="Ver ruta"
                                onClick={() => setEmbarqueRuta(row.original)}
                            >
                                <RouteIcon fontSize="small" />
                            </IconButton>
                        </Tooltip>
                    </Box>
                ),
            },
        ],
        [imprimiendoId]
    );

    const getData = async () => {
        setLoading(true);
        setError(null);
        try {
            const url = `${apiUrl.url}embarques/administracion/asignacion`;
            const resp = await axios.get(url, {
                headers: { Authorization: `Bearer ${auth.access}` },
            });
            setDatos(resp.data || []);
        } catch (err) {
            if (err.response?.status === 401) {
                navigate('/login', { replace: true });
                return;
            }
            setError('No se pudieron cargar las asignaciones');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getData();
    }, []);

    useEffect(() => {
        if (sucursal && !sucursales.includes(sucursal)) setSucursal('');
    }, [sucursal, sucursales]);

    if (loading && datos.length === 0) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box>
            {error && (
                <Alert severity="error" sx={{ mb: 1 }}>
                    {error}
                </Alert>
            )}
            <TablaEmbarquesAdministracion
                columns={columns}
                datos={visibles}
                sucursales={sucursales}
                sucursal={sucursal}
                onSucursal={setSucursal}
                onRefresh={getData}
                juntoRefrescar={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, ml: 'auto' }}>
                        <Typography variant="body2">
                            Kilos: <strong>{formatNumero(totales.kilos)}</strong>
                        </Typography>
                        <Typography variant="body2">
                            Valor: <strong>{formatMoneda(totales.valor)}</strong>
                        </Typography>
                    </Box>
                }
            />
            <RutaAsignacionDialog
                embarque={embarqueRuta}
                open={Boolean(embarqueRuta)}
                onClose={() => setEmbarqueRuta(null)}
            />
        </Box>
    );
};

export default AsignacionAdministracion;
