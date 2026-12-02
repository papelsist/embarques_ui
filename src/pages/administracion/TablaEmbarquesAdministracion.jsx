import React from 'react';
import { Box, Chip, CircularProgress, IconButton, Tooltip, Typography } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import {
    MaterialReactTable,
    MRT_FullScreenToggleButton,
    MRT_ShowHideColumnsButton,
    MRT_ToggleDensePaddingButton,
    MRT_ToggleFiltersButton,
    MRT_ToggleGlobalFilterButton,
} from 'material-react-table';
import { MRT_Localization_ES } from 'material-react-table/locales/es';
import FiltroSucursal from './FiltroSucursal';

const TablaEmbarquesAdministracion = ({
    titulo,
    columns,
    datos,
    sucursales,
    sucursal,
    onSucursal,
    onRefresh,
    toolbarExtra = null,
    juntoRefrescar = null,
    mostrarFiltro = true,
    maxHeight = 'calc(100vh - 280px)',
    llenarAlto = false,
    cargando = false,
    apariencia = 'simple',
    contador = null,
    columnasFijas = [],
    refrescarEnControles = false,
}) => {
    const esPanel = apariencia === 'panel';
    const tieneColumnasFijas = columnasFijas.length > 0;
    const refrescarEnBarra = esPanel || refrescarEnControles;

    return (
        <MaterialReactTable
            columns={columns}
            data={datos}
            muiTablePaperProps={
                esPanel
                    ? {
                          elevation: 0,
                          sx: {
                              border: '1px solid',
                              borderColor: 'divider',
                              borderRadius: 2,
                              overflow: 'hidden',
                              ...(llenarAlto && {
                                  flex: 1,
                                  height: '100%',
                                  minHeight: 0,
                                  display: 'flex',
                                  flexDirection: 'column',
                                  '& .MuiToolbar-root': { flexShrink: 0 },
                                  '& .MuiTableContainer-root': {
                                      flex: '1 1 auto',
                                      minHeight: 0,
                                      overflow: 'auto',
                                  },
                                  '@container tablero-tabla (max-width: 1140px)': {
                                      '& .MuiToolbar-root': { minHeight: 40, px: 1 },
                                      '& .MuiTableCell-head': { fontSize: '0.7rem', py: 0.5, px: 1 },
                                      '& .MuiTableCell-body': { fontSize: '0.75rem', py: 0.25, px: 1 },
                                  },
                              }),
                          },
                      }
                    : undefined
            }
            muiTopToolbarProps={
                esPanel
                    ? { sx: { bgcolor: 'grey.50', borderBottom: '1px solid', borderColor: 'divider' } }
                    : undefined
            }
            muiTableHeadProps={
                esPanel
                    ? {
                          sx: {
                              zIndex: 4,
                          },
                      }
                    : undefined
            }
            muiTableHeadCellProps={
                esPanel
                    ? ({ column }) => ({
                          sx: {
                              bgcolor: 'grey.50',
                              color: 'text.secondary',
                              fontWeight: 700,
                              fontSize: '0.75rem',
                              position: 'sticky',
                              top: 0,
                              zIndex: column.getIsPinned() ? 5 : 3,
                          },
                      })
                    : undefined
            }
            muiTableBodyCellProps={
                esPanel
                    ? ({ column }) => ({
                          sx: {
                              fontSize: '0.875rem',
                              ...(column.getIsPinned()
                                  ? { zIndex: 1, bgcolor: 'background.paper' }
                                  : {}),
                          },
                      })
                    : undefined
            }
            muiTableBodyRowProps={
                esPanel
                    ? {
                          sx: {
                              '&:hover td': { bgcolor: 'action.hover' },
                          },
                      }
                    : undefined
            }
            muiTableContainerProps={{ sx: llenarAlto ? { flex: '1 1 auto', minHeight: 0 } : { maxHeight } }}
            initialState={{
                density: 'compact',
                ...(tieneColumnasFijas ? { columnPinning: { left: columnasFijas } } : {}),
            }}
            state={{ showProgressBars: cargando }}
            layoutMode={tieneColumnasFijas ? 'grid' : 'semantic'}
            enableColumnOrdering
            enablePinning={tieneColumnasFijas}
            enableStickyHeader={esPanel}
            enablePagination={false}
            enableRowVirtualization={!tieneColumnasFijas}
            enableBottomToolbar={false}
            localization={MRT_Localization_ES}
            renderToolbarInternalActions={
                refrescarEnBarra
                    ? ({ table }) => (
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                              <Tooltip title="Refrescar">
                                  <span>
                                      <IconButton onClick={onRefresh} aria-label="Refrescar" disabled={cargando}>
                                          {cargando ? <CircularProgress size={18} /> : <RefreshIcon />}
                                      </IconButton>
                                  </span>
                              </Tooltip>
                              <MRT_ToggleGlobalFilterButton table={table} />
                              <MRT_ToggleFiltersButton table={table} />
                              <MRT_ShowHideColumnsButton table={table} />
                              <MRT_ToggleDensePaddingButton table={table} />
                              <MRT_FullScreenToggleButton table={table} />
                          </Box>
                      )
                    : undefined
            }
            renderTopToolbarCustomActions={() => (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap', flex: 1, minWidth: 0, py: 0.5 }}>
                    {titulo && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography variant="subtitle1" fontWeight={esPanel ? 700 : 'bold'}>
                                {esPanel ? titulo : `${titulo} (${datos.length})`}
                            </Typography>
                            {contador != null && <Chip size="small" label={contador} />}
                        </Box>
                    )}
                    {mostrarFiltro && (
                        <FiltroSucursal value={sucursal} onChange={onSucursal} sucursales={sucursales} />
                    )}
                    {toolbarExtra}
                    {juntoRefrescar}
                    {!refrescarEnBarra && (
                        <Tooltip title="Refrescar">
                            <span>
                                <IconButton onClick={onRefresh} aria-label="Refrescar" disabled={cargando}>
                                    {cargando ? <CircularProgress size={18} /> : <RefreshIcon />}
                                </IconButton>
                            </span>
                        </Tooltip>
                    )}
                </Box>
            )}
        />
    );
};

export default TablaEmbarquesAdministracion;
