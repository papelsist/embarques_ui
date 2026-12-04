import React, { useEffect, useContext, useState } from 'react';
import { Box, IconButton, Tab, Tabs, Tooltip } from '@mui/material';
import FullscreenIcon from '@mui/icons-material/Fullscreen';
import FullscreenExitIcon from '@mui/icons-material/FullscreenExit';
import { ContextEmbarques } from '../../context/ContextEmbarques';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import TableroAdministracion from './TableroAdministracion';
import AsignacionAdministracion from './AsignacionAdministracion';
import TransitoAdministracion from './TransitoAdministracion';
import RegresosAdministracion from './RegresosAdministracion';
import { AdministracionProvider } from './ContextAdministracion';

const PESTANAS = ['Tablero', 'Asignación', 'Tránsito', 'Regresos'];

const Administracion = () => {
    const { auth } = useContext(ContextEmbarques);
    const navigate = useNavigate();
    const [pestana, setPestana] = useState(0);
    const [pantallaCompleta, setPantallaCompleta] = useState(false);
    const puedeAdministrar = auth?.grupos?.some((group) => group.id === 18);

    useEffect(() => {
        if (!puedeAdministrar) {
            Swal.fire({
                title: 'No tienes permisos para acceder a esta página',
                icon: 'error',
                timer: 3000
            }).then(() => {
                navigate('/');
            });
        }
    }, [puedeAdministrar, navigate]);

    if (!puedeAdministrar) return null;

    return (
        <AdministracionProvider>
        <Box
            sx={{
                height: pantallaCompleta ? 'calc(100vh - 64px)' : '100%',
                minHeight: 0,
                display: 'flex',
                flexDirection: 'column',
                bgcolor: 'background.paper',
                borderRadius: pantallaCompleta ? 0 : 1,
                overflow: 'hidden',
                position: pantallaCompleta ? 'fixed' : 'relative',
                top: pantallaCompleta ? '64px' : 'auto',
                left: pantallaCompleta ? 0 : 'auto',
                right: pantallaCompleta ? 0 : 'auto',
                zIndex: pantallaCompleta ? 1200 : 'auto',
                boxSizing: 'border-box',
            }}
        >
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    borderBottom: 1,
                    borderColor: 'divider',
                    flexShrink: 0,
                    pr: 1,
                }}
            >
                <Tabs
                    value={pestana}
                    onChange={(event, value) => setPestana(value)}
                    variant="scrollable"
                    scrollButtons="auto"
                    sx={{ flex: 1, minWidth: 0, px: 1 }}
                >
                    {PESTANAS.map((label) => (
                        <Tab key={label} label={label} />
                    ))}
                </Tabs>
                <Tooltip title={pantallaCompleta ? 'Salir de pantalla completa' : 'Pantalla completa'}>
                    <IconButton
                        onClick={() => setPantallaCompleta((actual) => !actual)}
                        aria-label={pantallaCompleta ? 'Salir de pantalla completa' : 'Pantalla completa'}
                    >
                        {pantallaCompleta ? <FullscreenExitIcon /> : <FullscreenIcon />}
                    </IconButton>
                </Tooltip>
            </Box>
            <Box sx={{ flex: 1, minHeight: 0, overflow: 'auto', p: 1, display: 'flex', flexDirection: 'column' }}>
                {pestana === 0 && <TableroAdministracion />}
                {pestana === 1 && <AsignacionAdministracion />}
                {pestana === 2 && <TransitoAdministracion />}
                {pestana === 3 && <RegresosAdministracion />}
            </Box>
        </Box>
        </AdministracionProvider>
    );
};

export default Administracion;
