import React, { createContext, useMemo, useState } from 'react';

const iso = (fecha) => fecha.toISOString().slice(0, 10);

const periodoInicial = () => {
    const fin = new Date();
    const inicio = new Date();
    inicio.setDate(inicio.getDate() - 7);
    return { fecha_inicial: iso(inicio), fecha_final: iso(fin) };
};

export const ContextAdministracion = createContext(null);

export const AdministracionProvider = ({ children }) => {
    const [periodo, setPeriodo] = useState(periodoInicial);
    const value = useMemo(() => ({ periodo, setPeriodo }), [periodo]);
    return <ContextAdministracion.Provider value={value}>{children}</ContextAdministracion.Provider>;
};
