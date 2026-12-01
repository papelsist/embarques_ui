import { Icon, divIcon } from 'leaflet';
import TruckPng from "../../assets/mapicons/truck3.png";
import  OfficePng from "../../assets/mapicons/office-building.png";
import PapelPng from "../../assets/mapicons/papel-suc.png"
import LogoPng from "../../assets/mapicons/logo-papel.png"

const PIN_ANCHO = 20;
const PIN_ALTO = 30;

export const TruckIcon = new Icon({
    iconUrl: TruckPng,
    iconSize: [30,30]
  })

export const  OfficeIcon = new Icon({
    iconUrl: OfficePng,
    iconSize: [30,30]
    })

export const  PapelIcon = new Icon({
    iconUrl: PapelPng,
    iconSize: [24,20]
    })

export const  LogoIcon = new Icon({
    iconUrl: LogoPng,
    iconSize: [35,20]
    })

const crearPinCliente = (color) =>
    divIcon({
        className: 'custom-client-marker',
        html: `
      <svg width="${PIN_ANCHO}" height="${PIN_ALTO}" viewBox="0 0 36 46" fill="none" xmlns="http://www.w3.org/2000/svg" style="filter: drop-shadow(0px 4px 6px rgba(0,0,0,0.4));">
        <path d="M18 0C8.05887 0 0 8.05887 0 18C0 31.5 18 46 18 46C18 46 36 31.5 36 18C36 8.05887 27.9411 0 18 0Z"
              fill="${color}"
              stroke="#FFFFFF"
              stroke-width="3"
              stroke-linejoin="round"/>
        <circle cx="18" cy="18" r="9" fill="#FFFFFF"/>
        <circle cx="18" cy="18" r="4.5" fill="#111111"/>
      </svg>
    `,
        iconSize: [PIN_ANCHO, PIN_ALTO],
        iconAnchor: [PIN_ANCHO / 2, PIN_ALTO],
        popupAnchor: [0, -PIN_ALTO],
    });

/** Pin de entrega (mismo indicador que geolocalización de envíos) */
export const ClienteIcon = crearPinCliente('#FF0055');

/** Lugar donde se registró el arribo */
export const ArriboIcon = crearPinCliente('#1565C0');

/** Lugar donde se registró la recepción */
export const RecepcionIcon = crearPinCliente('#2E7D32');

/** Pin del envío seleccionado en geolocalización */
export const ClienteIconSeleccionado = crearPinCliente('#7B2CBF');