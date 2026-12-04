import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
    Alert,
    Autocomplete,
    Box,
    Chip,
    CircularProgress,
    Dialog,
    DialogContent,
    DialogTitle,
    FormControl,
    InputLabel,
    LinearProgress,
    MenuItem,
    Paper,
    Select,
    IconButton,
    TextField,
    ToggleButton,
    Tooltip,
    Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import PrintIcon from '@mui/icons-material/Print';
import RouteIcon from '@mui/icons-material/Route';
import { alpha } from '@mui/material/styles';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import AssignmentReturnOutlinedIcon from '@mui/icons-material/AssignmentReturnOutlined';
import ScaleOutlinedIcon from '@mui/icons-material/ScaleOutlined';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import TimerOutlinedIcon from '@mui/icons-material/TimerOutlined';
import axios from 'axios';
import { apiUrl } from '../../conf/axios_instance';
import { ContextEmbarques } from '../../context/ContextEmbarques';
import { useNavigate } from 'react-router-dom';
import FiltroSucursal, { sucursalesEnDatos } from './FiltroSucursal';
import TablaEmbarquesAdministracion from './TablaEmbarquesAdministracion';
import RutaAsignacionDialog from './RutaAsignacionDialog';
import { ContextAdministracion } from './ContextAdministracion';

const ESTADOS = ['Asignación', 'Tránsito', 'Regreso'];
const OPERADOR_TODOS = 'Todos';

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

const formatPorcentaje = (value) => {
    const numero = Number(value);
    if (!Number.isFinite(numero)) return '—';
    return `${numero.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} %`;
};

const tiempoEntregaMs = (row) => {
    if (!row?.regreso || !row?.or_fecha_hora_salida) return null;
    const salida = Date.parse(row.or_fecha_hora_salida);
    const regreso = Date.parse(row.regreso);
    if (!Number.isFinite(salida) || !Number.isFinite(regreso)) return null;
    return Math.max(0, regreso - salida);
};

const duracionMs = (row) => {
    const inicio = Date.parse(row?.date_created);
    if (!Number.isFinite(inicio)) return null;
    const fin = row.regreso ? Date.parse(row.regreso) : Date.now();
    if (!Number.isFinite(fin)) return null;
    return Math.max(0, fin - inicio);
};

const formatDuracion = (ms) => {
    if (!Number.isFinite(ms)) return '—';
    const totalMinutos = Math.floor(ms / 60000);
    const horas = Math.floor(totalMinutos / 60);
    const minutos = totalMinutos % 60;
    if (!horas && !minutos) return '0 min';
    if (!horas) return `${minutos} min`;
    if (!minutos) return `${horas} h`;
    return `${horas} h ${minutos} min`;
};

const ESTILO_ESTADO = {
    Asignación: 'warning',
    Tránsito: 'info',
    Regreso: 'success',
};

const alinearDerecha = {
    muiTableHeadCellProps: {
        align: 'right',
        sx: { bgcolor: 'grey.50', color: 'text.secondary', fontWeight: 700, fontSize: '0.75rem' },
    },
    muiTableBodyCellProps: { align: 'right', sx: { fontVariantNumeric: 'tabular-nums' } },
};

const nombresOrdenados = (lista) =>
    [...new Set((lista || []).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es'));

const TAMANO_IMPORTE = 21.6;
const TAMANO_IMPORTE_MIN = 11;

const ImporteUnaLinea = ({ children }) => {
    const ref = useRef(null);

    useEffect(() => {
        const nodo = ref.current;
        if (!nodo) return undefined;

        const ajustar = () => {
            const maximoLeido = parseFloat(getComputedStyle(nodo).getPropertyValue('--importe-max'));
            let tamano = Number.isFinite(maximoLeido) && maximoLeido > 0 ? maximoLeido : TAMANO_IMPORTE;
            nodo.style.fontSize = `${tamano}px`;
            while (nodo.scrollWidth > nodo.clientWidth && tamano > TAMANO_IMPORTE_MIN) {
                tamano -= 0.5;
                nodo.style.fontSize = `${tamano}px`;
            }
        };

        ajustar();
        const observador = new ResizeObserver(ajustar);
        observador.observe(nodo);
        return () => observador.disconnect();
    }, [children]);

    return (
        <Typography
            ref={ref}
            className="tablero-tarjeta-importe"
            sx={{
                mt: 0.25,
                fontWeight: 700,
                fontSize: `${TAMANO_IMPORTE}px`,
                lineHeight: 1.2,
                fontVariantNumeric: 'tabular-nums',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
            }}
        >
            {children}
        </Typography>
    );
};

const Tarjeta = React.forwardRef(({ titulo, valor, detalle, icon: Icon, tono, deshabilitada = false, onClick, className, ...props }, ref) => (
    <Paper
        {...props}
        ref={ref}
        className={['tablero-tarjeta', className].filter(Boolean).join(' ')}
        elevation={0}
        onClick={onClick}
        role={onClick ? 'button' : undefined}
        tabIndex={onClick ? 0 : undefined}
        onKeyDown={
            onClick
                ? (event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          onClick();
                      }
                  }
                : undefined
        }
        sx={{
            p: 1.75,
            minWidth: 180,
            flex: '1 1 190px',
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 2,
            display: 'flex',
            gap: 1.5,
            alignItems: 'flex-start',
            bgcolor: deshabilitada ? 'action.hover' : 'background.paper',
            color: deshabilitada ? 'text.disabled' : 'text.primary',
            textAlign: 'left',
            font: 'inherit',
            '@container tablero-metricas (max-width: 1140px)': {
                p: 0.75,
                minWidth: 0,
                flex: '1 1 0',
                gap: 0.75,
                '--importe-max': '15px',
                '& .tablero-tarjeta-icono': {
                    width: 26,
                    height: 26,
                    borderRadius: 1,
                },
                '& .tablero-tarjeta-titulo': {
                    display: 'block',
                    fontSize: '0.62rem',
                    letterSpacing: 0.15,
                    lineHeight: 1.15,
                },
                '& .tablero-tarjeta-detalle': {
                    fontSize: '0.62rem',
                    lineHeight: 1.15,
                    display: 'block',
                },
                '& .tablero-tarjeta-importe': {
                    mt: 0.125,
                    lineHeight: 1.15,
                },
            },
            ...(onClick && {
                cursor: 'pointer',
                transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
                '&:hover': {
                    borderColor: tono === 'neutral' ? 'text.secondary' : `${tono}.main`,
                    boxShadow: 1,
                },
                '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 2 },
            }),
        }}
    >
        <Box
            className="tablero-tarjeta-icono"
            sx={{
                width: 40,
                height: 40,
                borderRadius: 1.5,
                display: 'grid',
                placeItems: 'center',
                flexShrink: 0,
                color: deshabilitada ? 'text.disabled' : tono === 'neutral' ? 'text.primary' : `${tono}.dark`,
                bgcolor: (theme) =>
                    deshabilitada
                        ? theme.palette.action.selected
                        : tono === 'neutral'
                          ? theme.palette.action.hover
                          : alpha(theme.palette[tono].main, 0.12),
            }}
        >
            <Icon fontSize="small" />
        </Box>
        <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography
                className="tablero-tarjeta-titulo"
                variant="caption"
                color={deshabilitada ? 'text.disabled' : 'text.secondary'}
                sx={{ fontWeight: 700, letterSpacing: 0.4, textTransform: 'uppercase' }}
            >
                {titulo}
            </Typography>
            <ImporteUnaLinea>{valor}</ImporteUnaLinea>
            <Typography
                className="tablero-tarjeta-detalle"
                variant="caption"
                color={deshabilitada ? 'text.disabled' : 'text.secondary'}
            >
                {detalle}
            </Typography>
        </Box>
    </Paper>
));

const TITULOS_DESGLOSE = {
    asignacion: 'Asignación por sucursal',
    transito: 'Tránsito por sucursal',
    regreso: 'Regreso por sucursal',
    kilos: 'Kilos por sucursal',
    valor: 'Valor por sucursal',
    tiempo: 'Tiempo promedio por sucursal',
};

const ES_ESTADO = {
    asignacion: 'Asignación',
    transito: 'Tránsito',
    regreso: 'Regreso',
};

const DesgloseSucursalDialog = ({ tipo, filas, totales, onClose }) => {
    const abierto = Boolean(tipo);
    const esEstado = Boolean(ES_ESTADO[tipo]);
    const ordenadas = useMemo(() => {
        const clave = tipo === 'valor' ? 'valor' : tipo === 'tiempo' ? 'tiempoPromedio' : tipo && ES_ESTADO[tipo] ? tipo : 'kilos';
        const base = esEstado ? filas.filter((fila) => Number(fila[tipo]) > 0) : filas;
        return [...base].sort((a, b) => {
            const av = a[clave];
            const bv = b[clave];
            if (!Number.isFinite(av) && !Number.isFinite(bv)) return a.sucursal.localeCompare(b.sucursal, 'es');
            if (!Number.isFinite(av)) return 1;
            if (!Number.isFinite(bv)) return -1;
            return bv - av || a.sucursal.localeCompare(b.sucursal, 'es');
        });
    }, [filas, tipo, esEstado]);

    const valorDe = (fila) => {
        if (esEstado) return fila[tipo];
        if (tipo === 'valor') return formatMoneda(fila.valor);
        if (tipo === 'tiempo') return formatDuracion(fila.tiempoPromedio);
        return formatNumero(fila.kilos);
    };

    const participacionDe = (fila) => {
        if (esEstado) return totales[tipo] > 0 ? (fila[tipo] / totales[tipo]) * 100 : 0;
        if (tipo === 'kilos') return totales.kilos > 0 ? (fila.kilos / totales.kilos) * 100 : 0;
        if (tipo === 'valor') return totales.valor > 0 ? (fila.valor / totales.valor) * 100 : 0;
        return null;
    };

    const total = esEstado
        ? totales[tipo]
        : tipo === 'valor'
          ? formatMoneda(totales.valor)
          : tipo === 'tiempo'
            ? formatDuracion(totales.tiempoPromedio)
            : formatNumero(totales.kilos);
    const subtitulo = esEstado
        ? `Embarques en ${ES_ESTADO[tipo].toLowerCase()}, con el filtro actual`
        : tipo === 'tiempo'
          ? 'Promedio de regreso menos salida, con el filtro actual'
          : 'Con el filtro actual del tablero';

    return (
        <Dialog open={abierto} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, pr: 1 }}>
                <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography variant="h6" component="div">
                        {TITULOS_DESGLOSE[tipo] || 'Desglose por sucursal'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        {subtitulo}
                    </Typography>
                </Box>
                <IconButton aria-label="Cerrar" onClick={onClose}>
                    <CloseIcon />
                </IconButton>
            </DialogTitle>
            <DialogContent dividers sx={{ p: 0 }}>
                {ordenadas.length === 0 ? (
                    <Typography color="text.secondary" sx={{ p: 3 }}>
                        No hay embarques en el filtro actual.
                    </Typography>
                ) : (
                    ordenadas.map((fila) => {
                        const participacion = participacionDe(fila);
                        return (
                            <Box
                                key={fila.sucursal}
                                sx={{
                                    px: 2.5,
                                    py: 1.5,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: 0.75,
                                    borderBottom: '1px solid',
                                    borderColor: 'divider',
                                }}
                            >
                                <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 2 }}>
                                    <Typography sx={{ fontWeight: 600, flex: 1, minWidth: 0 }} noWrap>
                                        {fila.sucursal}
                                    </Typography>
                                    <Typography sx={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{valorDe(fila)}</Typography>
                                </Box>
                                {participacion == null ? (
                                    <Typography variant="caption" color="text.secondary">
                                        {fila.entregas} {fila.entregas === 1 ? 'embarque' : 'embarques'} con salida y regreso
                                    </Typography>
                                ) : (
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                        <CeldaParticipacion valor={participacion} conGrafica={tipo !== 'kilos'} />
                                        {!esEstado && (
                                            <Typography variant="caption" color="text.secondary" sx={{ flexShrink: 0 }}>
                                                {fila.embarques} {fila.embarques === 1 ? 'embarque' : 'embarques'}
                                            </Typography>
                                        )}
                                    </Box>
                                )}
                            </Box>
                        );
                    })
                )}
                {ordenadas.length > 0 && tipo !== 'tiempo' && (
                    <Box sx={{ px: 2.5, py: 1.5, display: 'flex', alignItems: 'baseline', gap: 2, bgcolor: 'grey.50' }}>
                        <Typography sx={{ fontWeight: 700, flex: 1 }}>Total</Typography>
                        <Typography sx={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{total}</Typography>
                    </Box>
                )}
            </DialogContent>
        </Dialog>
    );
};

const CeldaEstado = ({ valor }) => (
    <Chip size="small" label={valor || '—'} color={ESTILO_ESTADO[valor] || 'default'} variant="outlined" />
);

const CeldaParticipacion = ({ valor, conGrafica = true }) => {
    const numero = Number(valor);
    const porcentaje = (
        <Typography
            variant="body2"
            sx={{
                fontVariantNumeric: 'tabular-nums',
                minWidth: conGrafica ? 58 : undefined,
                textAlign: 'right',
            }}
        >
            {formatPorcentaje(numero)}
        </Typography>
    );
    if (!conGrafica) return porcentaje;

    const ancho = Number.isFinite(numero) ? Math.min(100, Math.max(0, numero)) : 0;
    return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 132 }}>
            <LinearProgress
                variant="determinate"
                value={ancho}
                sx={{
                    flex: 1,
                    height: 6,
                    borderRadius: 99,
                    bgcolor: 'action.hover',
                    '& .MuiLinearProgress-bar': { borderRadius: 99 },
                }}
            />
            {porcentaje}
        </Box>
    );
};

const TableroAdministracion = () => {
    const { auth } = useContext(ContextEmbarques);
    const { periodo, setPeriodo } = useContext(ContextAdministracion);
    const navigate = useNavigate();
    const [datos, setDatos] = useState([]);
    const [sucursal, setSucursal] = useState('');
    const [estado, setEstado] = useState('');
    const [operador, setOperador] = useState('');
    const [agruparPorChofer, setAgruparPorChofer] = useState(false);
    const [desglose, setDesglose] = useState(null);
    const [embarqueRuta, setEmbarqueRuta] = useState(null);
    const [imprimiendoId, setImprimiendoId] = useState(null);
    const [imprimiendoOperadorId, setImprimiendoOperadorId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [tablaCompacta, setTablaCompacta] = useState(() => typeof window !== 'undefined' && window.innerWidth < 1500);
    const tablaRef = useRef(null);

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

    const imprimirPeriodoChofer = async (fila) => {
        if (!fila?.operador_id) return;
        setImprimiendoOperadorId(fila.operador_id);
        try {
            const url = `${apiUrl.url}embarques/reporte_embarques_chofer_periodo/`;
            const response = await axios.get(url, {
                params: {
                    operador_id: fila.operador_id,
                    fecha_inicial: periodo.fecha_inicial,
                    fecha_final: periodo.fecha_final,
                },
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
            setError('No se pudo imprimir el reporte del chofer');
        } finally {
            setImprimiendoOperadorId(null);
        }
    };

    const sucursales = useMemo(() => sucursalesEnDatos(datos), [datos]);
    const porSucursalYEstado = useMemo(
        () =>
            datos.filter((item) => {
                if (sucursal && item.sucursal_nombre !== sucursal) return false;
                if (estado && item.estado !== estado) return false;
                return true;
            }),
        [datos, sucursal, estado]
    );
    const operadores = useMemo(
        () => nombresOrdenados(porSucursalYEstado.map((item) => item.operador_nombre)),
        [porSucursalYEstado]
    );
    const visibles = useMemo(
        () => (operador ? porSucursalYEstado.filter((item) => item.operador_nombre === operador) : porSucursalYEstado),
        [porSucursalYEstado, operador]
    );
    const filas = useMemo(() => {
        const totalKilos = visibles.reduce((acc, item) => acc + Number(item.kilos || 0), 0);
        const totalValor = visibles.reduce((acc, item) => acc + Number(item.valor || 0), 0);
        const participacionKilosDe = (kilos) => (totalKilos > 0 ? (Number(kilos || 0) / totalKilos) * 100 : 0);
        const participacionValorDe = (valor) => (totalValor > 0 ? (Number(valor || 0) / totalValor) * 100 : 0);
        if (!agruparPorChofer) {
            return visibles.map((item) => ({
                ...item,
                participacion: participacionKilosDe(item.kilos),
                participacionValor: participacionValorDe(item.valor),
            }));
        }

        const grupos = new Map();
        visibles.forEach((item) => {
            const nombre = item.operador_nombre || 'Sin operador';
            const actual = grupos.get(nombre) || {
                id: `chofer-${item.operador_id || nombre}`,
                operador_id: item.operador_id ?? null,
                operador_nombre: nombre,
                sucursales: new Set(),
                estados: new Set(),
                embarques: 0,
                kilos: 0,
                valor: 0,
            };
            actual.embarques += 1;
            actual.kilos += Number(item.kilos || 0);
            actual.valor += Number(item.valor || 0);
            if (item.sucursal_nombre) actual.sucursales.add(item.sucursal_nombre);
            if (item.estado) actual.estados.add(item.estado);
            grupos.set(nombre, actual);
        });

        return [...grupos.values()]
            .map((grupo) => {
                const sucursalesGrupo = [...grupo.sucursales];
                const estadosGrupo = [...grupo.estados];
                return {
                    id: grupo.id,
                    operador_id: grupo.operador_id,
                    operador_nombre: grupo.operador_nombre,
                    documento: grupo.embarques,
                    sucursal_nombre: sucursalesGrupo.length === 1 ? sucursalesGrupo[0] : sucursalesGrupo.join(', '),
                    estado: estadosGrupo.length === 1 ? estadosGrupo[0] : 'Varios',
                    kilos: grupo.kilos,
                    valor: grupo.valor,
                    participacion: participacionKilosDe(grupo.kilos),
                    participacionValor: participacionValorDe(grupo.valor),
                    agrupado: true,
                };
            })
            .sort((a, b) => b.kilos - a.kilos);
    }, [visibles, agruparPorChofer]);
    const totales = useMemo(() => {
        const base = visibles.reduce(
            (acc, item) => {
                acc.asignacion += item.estado === 'Asignación' ? 1 : 0;
                acc.transito += item.estado === 'Tránsito' ? 1 : 0;
                acc.regreso += item.estado === 'Regreso' ? 1 : 0;
                acc.kilos += Number(item.kilos || 0);
                acc.valor += Number(item.valor || 0);
                const ms = tiempoEntregaMs(item);
                if (Number.isFinite(ms)) {
                    acc.entregaMs += ms;
                    acc.entregas += 1;
                }
                return acc;
            },
            { asignacion: 0, transito: 0, regreso: 0, kilos: 0, valor: 0, entregaMs: 0, entregas: 0 }
        );
        return {
            ...base,
            tiempoPromedio: base.entregas ? base.entregaMs / base.entregas : null,
        };
    }, [visibles]);
    const porSucursal = useMemo(() => {
        const grupos = new Map();
        visibles.forEach((item) => {
            const nombre = item.sucursal_nombre || 'Sin sucursal';
            const actual = grupos.get(nombre) || {
                sucursal: nombre,
                asignacion: 0,
                transito: 0,
                regreso: 0,
                kilos: 0,
                valor: 0,
                entregaMs: 0,
                entregas: 0,
                embarques: 0,
            };
            actual.embarques += 1;
            actual.asignacion += item.estado === 'Asignación' ? 1 : 0;
            actual.transito += item.estado === 'Tránsito' ? 1 : 0;
            actual.regreso += item.estado === 'Regreso' ? 1 : 0;
            actual.kilos += Number(item.kilos || 0);
            actual.valor += Number(item.valor || 0);
            const ms = tiempoEntregaMs(item);
            if (Number.isFinite(ms)) {
                actual.entregaMs += ms;
                actual.entregas += 1;
            }
            grupos.set(nombre, actual);
        });
        return [...grupos.values()].map((grupo) => ({
            ...grupo,
            tiempoPromedio: grupo.entregas ? grupo.entregaMs / grupo.entregas : null,
        }));
    }, [visibles]);

    const columns = useMemo(
        () => {
            const ancho = tablaCompacta
                ? { operador: 190, sucursal: 150, estado: 124, tiempo: 112, valor: 124, participacionValor: 168, kilos: 100, participacion: 118, ruta: 96 }
                : { operador: 260, sucursal: 180, estado: 140, tiempo: 130, valor: 140, participacionValor: 210, kilos: 120, participacion: 150, ruta: 104 };
            return [
            { accessorKey: 'documento', header: 'Embarque', size: 110 },
            {
                accessorKey: 'fecha',
                header: 'Fecha',
                size: 120,
                Cell: ({ cell }) => {
                    const valor = cell.getValue();
                    if (!valor) return '—';
                    const [anio, mes, dia] = String(valor).slice(0, 10).split('-');
                    return anio && mes && dia ? `${dia}/${mes}/${anio}` : valor;
                },
            },
            { accessorKey: 'operador_nombre', header: 'Operador', size: ancho.operador },
            { accessorKey: 'sucursal_nombre', header: 'Sucursal', size: ancho.sucursal },
            {
                accessorKey: 'estado',
                header: 'Estado',
                size: ancho.estado,
                Cell: ({ cell }) => <CeldaEstado valor={cell.getValue()} />,
            },
            {
                id: 'tiempo',
                header: 'Tiempo',
                size: ancho.tiempo,
                accessorFn: (row) => duracionMs(row) ?? -1,
                Cell: ({ row }) => formatDuracion(duracionMs(row.original)),
            },
            {
                id: 'valor',
                header: 'Valor',
                size: ancho.valor,
                accessorFn: (row) => Number(row.valor || 0),
                Cell: ({ cell }) => formatMoneda(cell.getValue()),
                ...alinearDerecha,
            },
            {
                id: 'participacionValor',
                header: 'Participación valor',
                size: ancho.participacionValor,
                accessorFn: (row) => Number(row.participacionValor || 0),
                Cell: ({ cell }) => <CeldaParticipacion valor={cell.getValue()} />,
            },
            {
                id: 'kilos',
                header: 'Kilos',
                size: ancho.kilos,
                accessorFn: (row) => Number(row.kilos || 0),
                Cell: ({ cell }) => formatNumero(cell.getValue()),
                ...alinearDerecha,
            },
            {
                id: 'participacion',
                header: 'Participación kilos',
                size: ancho.participacion,
                accessorFn: (row) => Number(row.participacion || 0),
                Cell: ({ cell }) => <CeldaParticipacion valor={cell.getValue()} conGrafica={false} />,
                ...alinearDerecha,
            },
            {
                id: 'imprimirPeriodo',
                header: '',
                size: 72,
                enableSorting: false,
                Cell: ({ row }) => (
                    <Tooltip title="Imprimir embarques del periodo">
                        <span>
                            <IconButton
                                size="small"
                                color="secondary"
                                aria-label="Imprimir embarques del periodo"
                                disabled={!row.original.operador_id || imprimiendoOperadorId === row.original.operador_id}
                                onClick={() => imprimirPeriodoChofer(row.original)}
                            >
                                {imprimiendoOperadorId === row.original.operador_id ? (
                                    <CircularProgress size={16} />
                                ) : (
                                    <PrintIcon fontSize="small" />
                                )}
                            </IconButton>
                        </span>
                    </Tooltip>
                ),
            },
            {
                id: 'ruta',
                header: '',
                size: ancho.ruta,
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
        ].filter((columna) => {
            const clave = columna.id || columna.accessorKey;
            if (clave === 'imprimirPeriodo') return agruparPorChofer;
            return !agruparPorChofer || !['fecha', 'estado', 'tiempo', 'ruta'].includes(clave);
        });
        },
        [agruparPorChofer, imprimiendoId, imprimiendoOperadorId, periodo.fecha_inicial, periodo.fecha_final, tablaCompacta]
    );

    const getData = async () => {
        setLoading(true);
        setError(null);
        try {
            const url = `${apiUrl.url}embarques/administracion/tablero`;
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
            setError('No se pudo cargar el tablero');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getData();
    }, [periodo.fecha_inicial, periodo.fecha_final]);

    useEffect(() => {
        const nodo = tablaRef.current;
        if (!nodo) return undefined;
        const medir = () => setTablaCompacta(nodo.clientWidth < 1140);
        medir();
        const observador = new ResizeObserver(medir);
        observador.observe(nodo);
        return () => observador.disconnect();
    }, [loading, datos.length]);

    useEffect(() => {
        if (sucursal && !sucursales.includes(sucursal)) setSucursal('');
    }, [sucursal, sucursales]);

    useEffect(() => {
        if (operador && !operadores.includes(operador)) setOperador('');
    }, [operador, operadores]);

    useEffect(() => {
        if (agruparPorChofer) {
            setEmbarqueRuta(null);
            setDesglose((actual) => (ES_ESTADO[actual] ? null : actual));
        }
    }, [agruparPorChofer]);

    if (loading && datos.length === 0) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, flex: 1, minHeight: 0, minWidth: 0, overflow: 'hidden' }}>
            {error && <Alert severity="error" sx={{ flexShrink: 0 }}>{error}</Alert>}
            <Box sx={{ containerType: 'inline-size', containerName: 'tablero-filtros', flexShrink: 0 }}>
            <Paper
                elevation={0}
                sx={{
                    p: 1.5,
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 2,
                    bgcolor: 'grey.50',
                    '@container tablero-filtros (max-width: 1140px)': {
                        p: 1,
                    },
                }}
            >
                <Box
                    sx={{
                        display: 'flex',
                        gap: 1.5,
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        '@container tablero-filtros (max-width: 1140px)': {
                            gap: 1,
                            flexWrap: 'nowrap',
                            '& .tablero-filtro': { minWidth: 0 },
                            '& .tablero-filtro-sucursal': { flex: '1.15 1 0' },
                            '& .tablero-filtro-estado': { flex: '0.9 1 0' },
                            '& .tablero-filtro-operador': { flex: '1.45 1 0' },
                            '& .tablero-filtro-fecha': {
                                flex: '1.05 1 0',
                                '& .MuiInputBase-root': { minWidth: 0 },
                                '& .MuiInputBase-input': { minWidth: 0 },
                            },
                            '& .tablero-filtro-agrupar': {
                                ml: 0,
                                flex: '0 0 auto',
                                px: 1,
                                whiteSpace: 'nowrap',
                            },
                        },
                    }}
                >
                    <FiltroSucursal
                        className="tablero-filtro tablero-filtro-sucursal"
                        value={sucursal}
                        onChange={setSucursal}
                        sucursales={sucursales}
                        sx={{ bgcolor: 'background.paper' }}
                    />
                    <FormControl size="small" className="tablero-filtro tablero-filtro-estado" sx={{ minWidth: 170, bgcolor: 'background.paper' }}>
                        <InputLabel id="filtro-estado-tablero" shrink>
                            Estado
                        </InputLabel>
                        <Select
                            labelId="filtro-estado-tablero"
                            label="Estado"
                            displayEmpty
                            notched
                            value={estado}
                            onChange={(event) => setEstado(event.target.value)}
                            renderValue={(selected) => selected || 'Todos'}
                        >
                            <MenuItem value="">Todos</MenuItem>
                            {ESTADOS.map((nombre) => (
                                <MenuItem key={nombre} value={nombre}>
                                    {nombre}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                    <Autocomplete
                        size="small"
                        disableClearable
                        className="tablero-filtro tablero-filtro-operador"
                        sx={{ minWidth: 240, flex: '1 1 220px', bgcolor: 'background.paper' }}
                        options={[OPERADOR_TODOS, ...operadores]}
                        value={operador || OPERADOR_TODOS}
                        onChange={(event, value) => setOperador(!value || value === OPERADOR_TODOS ? '' : value)}
                        renderInput={(params) => <TextField {...params} label="Operador" />}
                        noOptionsText="No hay operadores"
                    />
                    <TextField
                        className="tablero-filtro tablero-filtro-fecha"
                        label="Inicio"
                        type="date"
                        size="small"
                        value={periodo.fecha_inicial}
                        onChange={(event) => setPeriodo((prev) => ({ ...prev, fecha_inicial: event.target.value }))}
                        InputLabelProps={{ shrink: true }}
                        sx={{ bgcolor: 'background.paper' }}
                    />
                    <TextField
                        className="tablero-filtro tablero-filtro-fecha"
                        label="Fin"
                        type="date"
                        size="small"
                        value={periodo.fecha_final}
                        onChange={(event) => setPeriodo((prev) => ({ ...prev, fecha_final: event.target.value }))}
                        InputLabelProps={{ shrink: true }}
                        sx={{ bgcolor: 'background.paper' }}
                    />
                    <ToggleButton
                        value="chofer"
                        selected={agruparPorChofer}
                        onChange={() => setAgruparPorChofer((actual) => !actual)}
                        size="small"
                        className="tablero-filtro tablero-filtro-agrupar"
                        aria-label="Agrupar por chofer"
                        sx={{
                            ml: { sm: 'auto' },
                            bgcolor: 'background.paper',
                            textTransform: 'none',
                            px: 1.5,
                            '&.Mui-selected': {
                                bgcolor: 'primary.main',
                                color: 'primary.contrastText',
                                '&:hover': { bgcolor: 'primary.dark' },
                            },
                        }}
                    >
                        <GroupsOutlinedIcon fontSize="small" sx={{ mr: 0.75 }} />
                        Por chofer
                    </ToggleButton>
                </Box>
            </Paper>
            </Box>
            <Box sx={{ containerType: 'inline-size', containerName: 'tablero-metricas', flexShrink: 0 }}>
            <Box
                sx={{
                    display: 'flex',
                    gap: 1.5,
                    flexWrap: 'wrap',
                    '@container tablero-metricas (max-width: 1140px)': {
                        gap: 0.75,
                        flexWrap: 'nowrap',
                    },
                }}
            >
                {agruparPorChofer ? (
                    <Tarjeta titulo="Asignación" valor="—" detalle="Embarques" icon={AssignmentOutlinedIcon} tono="warning" deshabilitada />
                ) : (
                    <Tooltip title="Ver asignación por sucursal">
                        <Tarjeta titulo="Asignación" valor={totales.asignacion} detalle="Embarques" icon={AssignmentOutlinedIcon} tono="warning" onClick={() => setDesglose('asignacion')} />
                    </Tooltip>
                )}
                {agruparPorChofer ? (
                    <Tarjeta titulo="Tránsito" valor="—" detalle="Embarques" icon={LocalShippingOutlinedIcon} tono="info" deshabilitada />
                ) : (
                    <Tooltip title="Ver tránsito por sucursal">
                        <Tarjeta titulo="Tránsito" valor={totales.transito} detalle="Embarques" icon={LocalShippingOutlinedIcon} tono="info" onClick={() => setDesglose('transito')} />
                    </Tooltip>
                )}
                {agruparPorChofer ? (
                    <Tarjeta titulo="Regreso" valor="—" detalle="Embarques" icon={AssignmentReturnOutlinedIcon} tono="success" deshabilitada />
                ) : (
                    <Tooltip title="Ver regreso por sucursal">
                        <Tarjeta titulo="Regreso" valor={totales.regreso} detalle="Embarques" icon={AssignmentReturnOutlinedIcon} tono="success" onClick={() => setDesglose('regreso')} />
                    </Tooltip>
                )}
                <Tooltip title="Ver kilos por sucursal">
                    <Tarjeta titulo="Kilos" valor={formatNumero(totales.kilos)} detalle="Acumulado" icon={ScaleOutlinedIcon} tono="primary" onClick={() => setDesglose('kilos')} />
                </Tooltip>
                <Tooltip title="Ver valor por sucursal">
                    <Tarjeta titulo="Valor" valor={formatMoneda(totales.valor)} detalle="Acumulado" icon={PaymentsOutlinedIcon} tono="secondary" onClick={() => setDesglose('valor')} />
                </Tooltip>
                <Tooltip title="Ver tiempo promedio por sucursal">
                    <Tarjeta titulo="Tiempo promedio" valor={formatDuracion(totales.tiempoPromedio)} detalle="Regreso menos salida" icon={TimerOutlinedIcon} tono="neutral" onClick={() => setDesglose('tiempo')} />
                </Tooltip>
            </Box>
            </Box>
            <Box
                ref={tablaRef}
                sx={{ containerType: 'inline-size', containerName: 'tablero-tabla', flex: 1, minHeight: 0, minWidth: 0, display: 'flex', flexDirection: 'column' }}
            >
            <TablaEmbarquesAdministracion
                titulo="Embarques"
                contador={visibles.length}
                columns={columns}
                datos={filas}
                onRefresh={getData}
                mostrarFiltro={false}
                cargando={loading}
                apariencia="panel"
                llenarAlto
                columnasFijas={
                    agruparPorChofer
                        ? ['documento', 'operador_nombre', 'sucursal_nombre']
                        : ['documento', 'fecha', 'operador_nombre', 'sucursal_nombre']
                }
            />
            </Box>
            <DesgloseSucursalDialog tipo={desglose} filas={porSucursal} totales={totales} onClose={() => setDesglose(null)} />
            <RutaAsignacionDialog
                embarque={embarqueRuta}
                open={Boolean(embarqueRuta)}
                onClose={() => setEmbarqueRuta(null)}
            />
        </Box>
    );
};

export default TableroAdministracion;
