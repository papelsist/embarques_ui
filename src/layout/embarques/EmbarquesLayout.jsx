import React, { useContext } from 'react';
import { Outlet } from 'react-router-dom';
import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import CssBaseline from '@mui/material/CssBaseline';
import Toolbar from '@mui/material/Toolbar';
import List from '@mui/material/List';
import Divider from '@mui/material/Divider';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import { Link, useLocation } from "react-router-dom";
import AssignmentIcon from '@mui/icons-material/Assignment';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import LeaderboardIcon from '@mui/icons-material/Leaderboard';
import AssignmentReturnIcon from '@mui/icons-material/AssignmentReturn';
import ManageHistoryIcon from '@mui/icons-material/ManageHistory';
import DepartureBoardIcon from '@mui/icons-material/DepartureBoard';
import RouteIcon from '@mui/icons-material/Route';
import BusAlertIcon from '@mui/icons-material/BusAlert';
import HorizontalSplitIcon from '@mui/icons-material/HorizontalSplit';
import PendingActionsIcon from '@mui/icons-material/PendingActions';
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd';
import { ListSubheader,Dialog } from '@mui/material';
import CreateEmbarqueForm from '../../pages/embarques/asignaciones/asignaciones_form/CreateEmbarqueForm';
import MantenimientoEntrega from '../../components/mantenimiento_entrega/MantenimientoEntrega';
import TocIcon from '@mui/icons-material/Toc';
import MonitorHeartIcon from '@mui/icons-material/MonitorHeart';
import SeguimientoEnvio from '../../pages/embarques/components/SeguimientoEnvio';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import GpsFixedIcon from '@mui/icons-material/GpsFixed';
import { ContextEmbarques } from '../../context/ContextEmbarques';




import './EmbarquesLayout.css'


const drawerWidth = 270;
const GRUPO_ADMINISTRACION = 18;
const navItems = [
    /* {label:"Tablero",path:"/embarques", icon:<LeaderboardIcon /> }, */
    {label:"EnviosPendientes",path:"/embarques/envios_pendientes",icon:<PendingActionsIcon /> },
    {label:"EnviosParciales",path:"/embarques/envios_parciales",icon:<HorizontalSplitIcon /> },
    {label:"InstrucciónEntregaParcial",path:"/embarques/instruccion_entrega_parcial",icon:<TocIcon /> },
    {label:"Asignaciones",path:"/embarques/asignaciones", icon:<AssignmentIcon /> },
    {label:"Transito",path:"/embarques/transito",icon:<DepartureBoardIcon /> },
    {label:"Regresos",path:"/embarques/regresos",icon:<AssignmentReturnIcon /> },
    {label:"Ruteo",path:"/embarques/ruteo",icon:<RouteIcon /> },
    {label:"Incidencias",path:"/embarques/incidencias",icon:<BusAlertIcon /> },
    {label:"Emb.Pasan",path:"/embarques/pasan",icon:<AssignmentIndIcon /> },
    {label:"CapturasEntregas",path:"/embarques/capturas_entregas",icon:<PhotoCameraIcon /> },
    {label:"Envíos",path:"/embarques/geolocalizacion_envios",icon:<GpsFixedIcon /> },
    {label:"Administración",path:"/embarques/administracion",icon:<LeaderboardIcon /> },
  ]



const EmbarquesLayout = () => {
    const location = useLocation()
    const { auth } = useContext(ContextEmbarques)
    const puedeVerAdministracion = auth?.grupos?.some((grupo) => grupo.id === GRUPO_ADMINISTRACION)
    const itemsVisibles = navItems.filter(
        (item) => item.path !== '/embarques/administracion' || puedeVerAdministracion
    )

    const [openDialogEmbarque, setOpenDialogEmbarque] = React.useState(false);
    const [openDialogEntrega, setOpenDialogEntrega] = React.useState(false);
    const [openDialogSeguimiento, setOpenDialogSeguimiento] = React.useState(false);

    const procesosItems = [
      {label:"Alta Embarque",fn:()=>{setOpenDialogEmbarque(true)}, icon:<LocalShippingIcon /> },
      {label:"Mant. Entrega",fn:()=>{setOpenDialogEntrega(true)}, icon:<ManageHistoryIcon /> },
      {label:"Seguimiento Envío",fn:()=>{setOpenDialogSeguimiento(true)}, icon:<MonitorHeartIcon /> },
    ]
  
    return (
        <div className='contenedor-embarques'>
        <Box sx={{ display: 'flex', width: '100%', height: '100%', minHeight: 0 }}>
        <CssBaseline />

        <Drawer
          variant="permanent"
          sx={{
            width: drawerWidth,
            flexShrink: 0,
            [`& .MuiDrawer-paper`]: { width: drawerWidth, boxSizing: 'border-box' },
          }}
        >
          <Toolbar />
          <Box sx={{ overflow: 'auto' }}>
            <List>
              {itemsVisibles.map((item) => (
                <Link to={item.path} key={item.label}   className='link-modulos'> 
                    <ListItem  disablePadding selected={location.pathname === item.path} >
                      <ListItemButton>
                        <ListItemIcon >
                          {item.icon}
                        </ListItemIcon>
                        <ListItemText primary={item.label}    />
                      </ListItemButton>
                    </ListItem>
                </Link>
              ))}
            </List>
            <Divider />
            <List subheader={<ListSubheader>Procesos</ListSubheader>}>
            {procesosItems.map((item) => (
            
                <ListItem  key={item.label}  onClick={item.fn} disablePadding  >
                  <ListItemButton>
                    <ListItemIcon >
                      {item.icon}
                    </ListItemIcon>
                    <ListItemText primary={item.label}    />
                  </ListItemButton>
                </ListItem>
                
              ))}
            </List>
          </Box>
        </Drawer>
        <Box component="main" sx={{ 
          flexGrow: 1, 
          minWidth: 0,
          minHeight: 0,
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          boxSizing: 'border-box',
          overflow: 'hidden',
          px: 1,
          pb: 1
        }}>
          <Toolbar sx={{ flexShrink: 0 }} />
          <Box sx={{ flex: 1, minHeight: 0, minWidth: 0, width: '100%', overflow: 'auto' }}>
            <Outlet />
          </Box>
        </Box>
      </Box>
      <Dialog
        open={openDialogEmbarque}
        onClose={() => { setOpenDialogEmbarque(false); }}
        maxWidth={false}
        PaperProps={{
          sx: {
            width: 420,
            maxWidth: '95vw',
            m: 2,
            overflow: 'hidden',
          },
        }}
      >
        <CreateEmbarqueForm setOpenDialog={setOpenDialogEmbarque} getData={() => {}} />
      </Dialog>

      <Dialog open={openDialogEntrega} onClose={()=>{setOpenDialogEntrega(false)}}  >
              <MantenimientoEntrega setOpenDialog={setOpenDialogEntrega} />
      </Dialog>
      <Dialog
        open={openDialogSeguimiento}
        onClose={()=>{setOpenDialogSeguimiento(false)}}
        maxWidth={"md"}
      >
        <SeguimientoEnvio setOpenDialogSeguimiento={setOpenDialogSeguimiento} />
      </Dialog>
          
        </div>
    );
}

export default EmbarquesLayout;
