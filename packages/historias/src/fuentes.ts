import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

// Las letras vienen dentro del proyecto (carpeta public/fuentes),
// así el video se ve igual en tu PC y en la nube, sin depender de internet.
export const FUENTE_TITULO = 'Bungee';
export const FUENTE_TEXTO = 'Nunito';

loadFont({family: FUENTE_TITULO, url: staticFile('fuentes/Bungee.woff2'), weight: '400'});
loadFont({family: FUENTE_TEXTO, url: staticFile('fuentes/Nunito-800.woff2'), weight: '800'});
loadFont({family: FUENTE_TEXTO, url: staticFile('fuentes/Nunito-900.woff2'), weight: '900'});
