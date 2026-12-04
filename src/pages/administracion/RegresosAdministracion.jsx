import React, { useContext, useEffect, useMemo, useState } from 'react';
import { Alert, Box, CircularProgress, IconButton, TextField, Tooltip } from '@mui/material';
import PrintIcon from '@mui/icons-material/Print';
import RouteIcon from '@mui/icons-material/Route';
import axios from 'axios';
import { apiUrl } from '../../conf/axios_instance';
import { ContextEmbarques } from '../../context/ContextEmbarques';
import { useNavigate } from 'react-router-dom';
import { tiempoEntreStr } from '../../utils/dateUtils';
import { sucursalesEnDatos } from './FiltroSucursal';
import TablaEmbarquesAdministracion from './TablaEmbarquesAdministracion';
import RutaRegresoDialog from './RutaRegresoDialog';
import { ContextAdministracion } from './ContextAdministracion';

const formatFechaHora = (value) => {
    if (!value) return '—';
    const fecha = new Date(value);
    if (Number.isNaN(fecha.getTime())) return value;
    return fecha.toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' });
};

const RegresosAdministracion = () => {
    const { auth } = useContext(ContextEmbarques);
    const { periodo, setPeriodo } = useContext(ContextAdministracion);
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

    const columns = useMemo(
        () => [
            { accessorKey: 'sucursal_nombre', header: 'Sucursal' },
            { accessorKey: 'documento', header: 'Documento', size: 110 },
            { accessorKey: 'operador_nombre', header: 'Operador' },
            { accessorKey: 'fecha', header: 'Fecha', size: 120 },
            {
                accessorKey: 'or_fecha_hora_salida',
                header: 'Salida',
                Cell: ({ cell }) => formatFechaHora(cell.getValue()),
            },
            {
                accessorKey: 'regreso',
                header: 'Regreso',
                Cell: ({ cell }) => formatFechaHora(cell.getValue()),
            },
            {
                id: 'tiempo',
                header: 'Tiempo',
                accessorFn: (row) => tiempoEntreStr(row.or_fecha_hora_salida, row.regreso),
            },
            { accessorKey: 'comentario', header: 'Comentario' },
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
                        <Tooltip title="Ver ruta, arribo y recepción">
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
            const url = `${apiUrl.url}embarques/administracion/regresos`;
            const resp = await axios.get(url, {
                params: periodo,
                headers: { Authorization: `Bearer ${auth.access}` },
            });
            setDatos(resp.data || []);
        } catch (err) {
            if (err.response?.status === 401) {
                navigate('/login', { replace: true });
                return;
            }
            setError('No se pudieron cargar los regresos');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getData();
    }, [periodo.fecha_inicial, periodo.fecha_final]);

    useEffect(() => {
        if (sucursal && !sucursales.includes(sucursal)) setSucursal('');
    }, [sucursal, sucursales]);

    const fechas = (
        <Box sx={{ display: 'flex', gap: 1 }}>
            <TextField
                label="Desde"
                type="date"
                size="small"
                value={periodo.fecha_inicial}
                onChange={(event) => setPeriodo((prev) => ({ ...prev, fecha_inicial: event.target.value }))}
                InputLabelProps={{ shrink: true }}
            />
            <TextField
                label="Hasta"
                type="date"
                size="small"
                value={periodo.fecha_final}
                onChange={(event) => setPeriodo((prev) => ({ ...prev, fecha_final: event.target.value }))}
                InputLabelProps={{ shrink: true }}
            />
        </Box>
    );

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
                refrescarEnControles
                toolbarExtra={fechas}
            />
            <RutaRegresoDialog
                embarque={embarqueRuta}
                open={Boolean(embarqueRuta)}
                onClose={() => setEmbarqueRuta(null)}
            />
        </Box>
    );
};

export default RegresosAdministracion;
