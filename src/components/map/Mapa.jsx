import React from 'react';
import { MapContainer, TileLayer, useMap, Marker, Popup } from 'react-leaflet'
import { LogoIcon, ClienteIcon, ArriboIcon, RecepcionIcon } from './iconos_mapa';

import "./Mapa.css"

const MapController = ({center})=> {
  const latlng= {lat: center.latitud, lng: center.longitud}
  const map = useMap()
  map.setZoom(12)
  map.flyTo(latlng,map.getZoom())
  return null
}

const iconoPunto = (punto) => {
  if (punto.tipo === 'EMPRESA') return LogoIcon;
  if (punto.tipo === 'ARRIBO') return ArriboIcon;
  if (punto.tipo === 'RECEPCION') return RecepcionIcon;
  return ClienteIcon;
};

const Mapa = ({puntos,center, scrollWheelZoom = true}) => {  

  
    return (

          <div style={{width:"100%", height:"100%", margin:"0", padding:"0"}}>
            {
                <MapContainer center={[center.latitud, center.longitud]} zoom={12} scrollWheelZoom={scrollWheelZoom}>
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  {puntos.map((punto, index)=>(
                     <Marker
                       key={`${punto.nombre}-${punto.latitud}-${punto.longitud}-${index}`}
                       icon={iconoPunto(punto)}
                       position={[punto.latitud, punto.longitud]}
                     >
                        <Popup>
                         {punto.nombre}
                        </Popup>
                      </Marker>
                    )) }
                 <MapController center={center}/>
                </MapContainer>
            }
          </div>

        
    );
}

export default Mapa;
