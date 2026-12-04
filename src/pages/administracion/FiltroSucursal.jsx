import React from 'react';
import { FormControl, InputLabel, MenuItem, Select } from '@mui/material';

export const sucursalesEnDatos = (lista, campo = 'sucursal_nombre') =>
    [...new Set((lista || []).map((item) => item?.[campo]).filter(Boolean))].sort((a, b) =>
        a.localeCompare(b, 'es')
    );

const FiltroSucursal = ({ value, onChange, sucursales, sx, className }) => (
    <FormControl size="small" className={className} sx={{ minWidth: 220, ...sx }}>
        <InputLabel id="filtro-sucursal-admin" shrink>
            Sucursal
        </InputLabel>
        <Select
            labelId="filtro-sucursal-admin"
            label="Sucursal"
            displayEmpty
            notched
            value={value}
            onChange={(event) => onChange(event.target.value)}
            renderValue={(selected) => selected || 'Todas'}
        >
            <MenuItem value="">Todas</MenuItem>
            {sucursales.map((nombre) => (
                <MenuItem key={nombre} value={nombre}>
                    {nombre}
                </MenuItem>
            ))}
        </Select>
    </FormControl>
);

export default FiltroSucursal;
