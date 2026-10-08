import React, { useEffect, useRef, useState } from 'react';
import {
    Alert,
    Box,
    Button,
    CircularProgress,
    Dialog,
    Divider,
    TextField,
    Typography,
} from '@mui/material';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import axios from 'axios';
import { apiUrl } from '../../conf/axios_instance';

const CancelarEnvioDialog = ({
    open,
    envio,
    onClose,
    onCancelado,
    zIndex = 1400,
}) => {
    const [nip, setNip] = useState('');
    const [motivo, setMotivo] = useState('');
    const [usuario, setUsuario] = useState(null);
    const [error, setError] = useState(null);
    const [buscandoNip, setBuscandoNip] = useState(false);
    const [guardando, setGuardando] = useState(false);
    const nipRef = useRef('');

    useEffect(() => {
        if (!open) return;
        setNip('');
        nipRef.current = '';
        setMotivo('');
        setUsuario(null);
        setError(null);
        setBuscandoNip(false);
        setGuardando(false);
    }, [open, envio?.id]);

    const buscarUsuario = async (nipValor) => {
        const valor = (nipValor || '').trim();
        setUsuario(null);
        if (!valor) return null;
        setBuscandoNip(true);
        setError(null);
        try {
            const url = `${apiUrl.url}find_by_nip/`;
            const response = await axios.get(url, { params: { nip: valor } });
            const encontrado = response.data;
            if (valor !== nipRef.current.trim()) return null;
            if (!encontrado?.username) {
                setError('NIP no válido');
                return null;
            }
            setUsuario(encontrado);
            return encontrado;
        } catch (err) {
            setError('NIP no válido');
            return null;
        } finally {
            setBuscandoNip(false);
        }
    };

    const handleConfirmar = async () => {
        if (!envio?.id || guardando) return;
        const motivoLimpio = motivo.trim();
        if (!nip.trim() || !motivoLimpio) {
            setError('Captura el NIP y el motivo de cancelación');
            return;
        }

        setGuardando(true);
        setError(null);
        try {
            const usuarioValido = usuario?.username ? usuario : await buscarUsuario(nip);
            if (!usuarioValido?.username) {
                setError('NIP no válido');
                return;
            }
            const url = `${apiUrl.url}embarques/cancelar_envio/`;
            await axios.post(url, {
                envio_id: envio.id,
                nip: nip.trim(),
                motivo: motivoLimpio,
            });
            onCancelado?.(envio.id);
        } catch (err) {
            const mensaje = err.response?.data?.message || 'No se pudo cancelar el envío';
            setError(mensaje);
        } finally {
            setGuardando(false);
        }
    };

    return (
        <Dialog
            open={open}
            onClose={guardando ? undefined : onClose}
            disablePortal={false}
            maxWidth={false}
            PaperProps={{
                sx: {
                    width: 420,
                    maxWidth: '95vw',
                    m: 2,
                    overflow: 'hidden',
                },
            }}
            sx={{
                zIndex,
                '& .MuiBackdrop-root': { zIndex },
                '& .MuiDialog-container': { zIndex },
                '& .MuiDialog-paper': { zIndex },
            }}
        >
            <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CancelOutlinedIcon color="error" fontSize="small" />
                    <Typography variant="subtitle1" fontWeight="bold">
                        Cancelar envío
                    </Typography>
                </Box>
                {envio && (
                    <Typography variant="body2" color="text.secondary">
                        {envio.documento}
                        {envio.tipo_documento ? ` · ${envio.tipo_documento}` : ''}
                        {envio.destinatario ? ` — ${envio.destinatario}` : ''}
                    </Typography>
                )}
                <Divider />
                {error && <Alert severity="error">{error}</Alert>}
                <TextField
                    label="NIP"
                    type="password"
                    size="small"
                    value={nip}
                    onChange={(e) => {
                        nipRef.current = e.target.value;
                        setNip(e.target.value);
                        setUsuario(null);
                    }}
                    onBlur={() => buscarUsuario(nip)}
                    autoComplete="off"
                    fullWidth
                    disabled={guardando}
                />
                {buscandoNip && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CircularProgress size={16} />
                        <Typography variant="caption" color="text.secondary">
                            Validando NIP
                        </Typography>
                    </Box>
                )}
                {usuario?.username && (
                    <Typography variant="body2">
                        Cancela: {usuario.nombre || usuario.nombres || usuario.username}
                    </Typography>
                )}
                <TextField
                    label="Motivo de cancelación"
                    size="small"
                    value={motivo}
                    onChange={(e) => setMotivo(e.target.value.slice(0, 255))}
                    multiline
                    minRows={3}
                    fullWidth
                    disabled={guardando}
                />
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                    <Button onClick={onClose} disabled={guardando}>
                        Cerrar
                    </Button>
                    <Button
                        variant="contained"
                        color="error"
                        onClick={handleConfirmar}
                        disabled={guardando || buscandoNip || !nip.trim() || !motivo.trim()}
                    >
                        {guardando ? 'Cancelando...' : 'Confirmar'}
                    </Button>
                </Box>
            </Box>
        </Dialog>
    );
};

export default CancelarEnvioDialog;
