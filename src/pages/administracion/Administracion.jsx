import React, { useEffect, useContext } from 'react';
import { ContextEmbarques } from '../../context/ContextEmbarques';
import { useNavigate } from 'react-router-dom';
import  Swal from 'sweetalert2';


const Administracion = () => {
    const { auth } = useContext(ContextEmbarques);
    const navigate = useNavigate();

    useEffect(() => {
        console.log(auth);
        if (!auth?.grupos?.some(group => group.id === 3)) {
            Swal.fire({
                title: 'No tienes permisos para acceder a esta página',
                icon: 'error',
                timer: 3000
            }).then(() => {
                navigate('/');
            });
        }
    }, [auth, navigate]);

    return (
        <div>
            <h1>Administración</h1>
        </div>
    );
};

export default Administracion;
