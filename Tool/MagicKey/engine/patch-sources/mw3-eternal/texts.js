// Spanish UI strings (ASCII only: the menu font is not guaranteed to have accents)
// key = exact original string, value = replacement. Applied in place, capacity-checked.
const BRAND = 'xXKinKModZx';

const TR = {
  // ---- pestanas / cabecera
  'Aimbot': ['Apuntado','Aimbot'], 'HvH': 'HvH', 'Visual': 'Visual', 'Misc': 'Varios',
  'Player': 'Jugador', 'Settings': 'Ajustes',
  'Eternal Engine': BRAND, 'Eternal': 'KinK', 'Eternal User:': 'Usuario KinK:',
  'Nexus User:': 'Usuario Nexus:', 'Menace MW3': 'Menace MW3',
  // ---- info boxes
  'External IP:': 'IP externa:', 'Internal IP:': 'IP interna:', 'Nat Type:': 'Tipo NAT:',
  'Xuid:': 'Xuid:', 'Information': 'Informacion', 'FPS:': 'FPS:', 'Resolution:': 'Resolucion:',
  'Host:': 'Host:', 'Map:': 'Mapa:', 'Game:': 'Modo:', 'Ping:': 'Ping:',
  // ---- aimbot
  'Enable aimbot': ['Activar apuntado','Activar aimbot'], 'Aimbot Type': ['Tipo de apuntado','Tipo de aimbot'],
  'Lock': 'Fijado', 'Silent': ['Silencioso','Silenc.'], 'Legit': ['Discreto','Sutil'],
  'Target Selection': 'Seleccion', 'Nearest': ['Mas cercano','Cercano'], 'Visible': 'Visible',
  'AutoWall': 'AutoMuro', 'Target Sorting': 'Orden objetivo', 'Distance': 'Distancia',
  'Damage': 'Dano', 'Aim Target': 'Punto de mira', 'Aim Smooth': 'Suavizado',
  'Aim Fov': ['Campo de mira','FOV aim'], 'Bone Targeting Settings': 'Ajustes de huesos',
  'Removals': 'Quitar efectos', 'Velocity Prediction': 'Prediccion vel.',
  'Auto Shoot': 'Disparo auto', 'All Weapons Automatic': 'Todas automaticas',
  'Auto ADS': 'Encare auto', 'Aim Lock': 'Fijar mira', 'TP Aimbot': ['Apuntado 3a pers','3a persona'],
  'Autobone Settings': 'Ajustes autohueso', 'Autobone': 'Autohueso',
  'Position Prediction': 'Prediccion pos.', 'Enable': 'Activar',
  // huesos
  'Helmet': 'Casco', 'Head': 'Cabeza', 'Neck': 'Cuello', 'Spine 4': ['Espalda 4','Espald4'],
  'Upper Spine': 'Espalda alta', 'Lower Spine': 'Espalda baja', 'Main Root': 'Raiz',
  'Left Clavicle': 'Clavicula izq', 'Right Clavicle': 'Clavicula der',
  'Left Shoulder': 'Hombro izq', 'Right Shoulder': 'Hombro der',
  'Left Hip': 'Cadera izq', 'Right Hip': 'Cadera der',
  'Left Elbow': 'Codo izq', 'Right Elbow': 'Codo der',
  'Left Knee': 'Rodilla izq', 'Right Knee': 'Rodilla der',
  'Left Ankle': 'Tobillo izq', 'Right Ankle': 'Tobillo der',
  'Left Wrist': 'Muneca izq', 'Right Wrist': 'Muneca der',
  'Left Mid': 'Medio izq', 'Right Mid': 'Medio der',
  'Left Ball': 'Punta izq', 'Right Ball': 'Punta der',
  // quitar efectos
  'Remove Spreed': 'Sin dispersion', 'Remove Recoil': 'Sin retroceso',
  'Remove Weapon Bob (Stabilize View)': 'Sin balanceo (vista estable)',
  'Remove Flash (Flash Suppression)': 'Sin destellos (flash)',
  'Remove Flinch (Reduce Flinching)': 'Sin sacudida al recibir',
  'Remove Sway (Steady Aim)': 'Sin vaiven (pulso)',
  'Remove Fog': 'Sin niebla',
  'Remove Special Effects (FX Suppression)': 'Sin efectos especiales (FX)',
  // anti-aim
  'Anti Aim': 'Anti-apuntado', 'Pitch Angle': 'Angulo vert.', 'None': 'Ninguno',
  'Jitter': ['Tembleque','Temblor'], 'jitter Up': 'Tembleque arr', 'Jitter Down': 'Tembleque aba',
  'Up': 'Arriba', 'Semi Up': ['Semi arr','SemiArr'], 'Snap Up': ['Golpe arr','TopeArr'], 'Down': 'Abajo',
  'Semi Down': 'Semi abajo', 'Snap Down': 'Golpe abajo', 'Random': ['Aleatorio','Azar'],
  'Custom': 'Manual', 'Custom Yaw Angle': 'Angulo horiz. man',
  'Yaw Angle': 'Angulo horiz', 'jitter': 'Tembleq', 'Spin': 'Giro',
  'Backward': 'Hacia atras', 'Spin Speed': 'Vel. de giro',
  'Advanced Anti-Aim': 'Anti-apuntado avz', 'Third person': 'Tercera pers',
  'Standing Pitch': 'Vert. de pie', 'Crouching Pitch': 'Vert. agachado',
  'Running Pitch': 'Vert. corriendo', 'Shooting Pitch': 'Vert. disparo',
  'Standing Yaw': 'Horiz. de pie', 'Crouching Yaw': 'Horiz. agachad',
  'Running Yaw': 'Horiz. corre', 'Shooting Yaw': 'Horiz. disparo',
  'Range': 'Dist.', 'Angle': 'Angulo',
  // ---- jugador / submenus
  'Black list': 'Lista negra', 'Name Changer': 'Cambiar nombre', 'Stats': 'Stats',
  'Protection': 'Proteccion', 'Freeze All': 'Congelar todo', 'IP address': 'Direccion IP',
  'RCE Self': 'RCE propio', 'RCE Lobby': 'RCE sala', 'Bot': 'Bot',
  'Modder Detection': 'Detectar modders', 'Switch teams': 'Cambiar equipo',
  'Force Host': 'Forzar host', 'Max Player': 'Jugadores max', 'VSAT': 'VSAT',
  'Field of vision': 'Campo de vision', 'Laser': 'Laser', 'Show Ping': 'Ver ping',
  'Stabilize FPS': 'Estabilizar FPS', 'Cancel Reload': ['Cancelar recarga','Cancel. recarga'],
  'Give juggernaut': 'Dar juggernaut', 'End Game': ['Terminar partida','Acabar partida'],
  'Crash Server 1': 'Crash server 1', 'Crash Server 2': 'Crash server 2',
  'Leave Game': 'Salir', 'Set Name': 'Poner nombre',
  'Clan Tag': 'Clan', 'Change Clan Tag': 'Cambiar clan', 'Reset Clan Tag': ['Clan por defecto','Clan original'],
  'Class Names Changer': 'Nombres de clase', 'Class Name All': ['Todas las clases','Todas a la vez'],
  'Enter Value': 'Valor', 'Change Name': 'Cambiar nombre',
  'Random name': 'Nombre al azar', 'Reset Name': 'Nombre original',
  'Flash Name': 'Nombre parpadeo', 'Advertise Menu': 'Anunciar menu',
  'Flash Delay': 'Retardo', 'Unlock All': 'Desbloq. todo',
  'Level 80': 'Nivel 80', 'Prestige': 'Prestigio', 'Max Statistic': 'Stats al maximo',
  'Remove Classe Freeze': 'Quitar cong. clase',
  'Name Change': 'Nombre', 'Riot Shield': 'Escudo', 'Remove Weapon': 'Quitar arma',
  'Weapon Special': 'Arma especial',
  // proteccion
  'Anti-Freeze name': 'Anti-cong. nombre', 'Anti-Freeze weapon': 'Anti-cong. arma',
  'Anti-Freeze server command': 'Anti-cong. comando serv.',
  'Anti-Freeze packet': 'Anti-cong. paquete', 'Anti-Freeze memcpy': 'Anti-cong. memcpy',
  'Anti-Kick': 'Anti-kick', 'Anti Derank': 'Anti-derank',
  'Anti-RCE (Only Host)': 'Anti-RCE (host)',
  'Anti-End Game (Only Host)': 'Anti-fin partida (host)',
  'Fix Account': 'Reparar cuenta', 'Anti-Freeze Extras': 'Anti-cong. extras',
  'Anti-Touch ViewModel': 'Anti-toque modelo', 'Anti-Weapon invalid': 'Anti-arma invalida',
  'Freeze Name': 'Cong. nombre', 'Freeze Relay': 'Cong. relay',
  'Freeze Migrateto': 'Cong. migrateto', 'Freeze Sessinfo': 'Cong. sessinfo',
  'Freeze Nominee': 'Cong. nominee', 'Freeze weapon': 'Cong. arma',
  'Freeze TouchView': 'Cong. TouchView', 'Freeze RCE': 'Cong. RCE',
  'Freeze Controls': 'Cong. mandos',
  // spoof ip
  'Spoof IP': 'Falsear IP', 'IP random': 'IP al azar',
  // player
  'God Mode': 'Modo dios', 'Unlimited Ammo': 'Balas infinitas',
  'invisibility': 'Invisible', 'No Clip': ['Sin cuerpo','NoClip'], 'Speed x4': 'Velocidad x4',
  'Move in Countdown': 'Mover en cuenta', 'Anti Leave': 'Anti-salida',
  'Hear Everyone': 'Oir a todos', 'Fov': 'Fov',
  'Button Name': 'Nombre boton', 'IP Name': ['IP nombre','IP Nom.'],
  'Advertise Menu Name': 'Anunciar en nombre',
  'Teleport For Me': ['Teletransportarme','Teleport. a mi'], 'Teleport To Limbo': 'Mandar al limbo',
  'Migration Host': 'Migrar host', 'Steal Host': 'Robar host',
  'Fast Restart': 'Reinicio rapido', 'Kick All': 'Echar a todos',
  'kill All': 'Matar a todos', 'Derank The Host': 'Deranquear host',
  'Kick Host To XMB': 'Host al XMB', 'Kick Host To Menu': 'Host al menu',
  'Crash The Host 1': 'Crash host 1', 'Crash The Host 2': 'Crash host 2',
  'Message (KillFeed)': 'Mensaje (muertes)', 'Message (Center)': 'Mensaje (centro)',
  'Spawn Bot': 'Crear bot', 'Host Migration': 'Migracion host',
  'Function': 'Funciones', 'Explosive bullets': 'Balas explosivas',
  'UFO Mode': 'Modo OVNI', 'WallHack (MW2)': 'WallHack (MW2)',
  'All Perks': ['Todas las ventajas','Todas ventajas'], 'Red Boxes': 'Cajas rojas',
  'Night Vision': 'Vision nocturna', 'Rotate screen': 'Girar pantalla',
  'Fake Lag': 'Lag falso', 'Jammer Radar': 'Radar inhibido',
  'Gray screen': 'Pantalla gris', 'Stats (Fake)': 'Stats falsas',
  'Disable Acc': 'Anular cuenta', 'Brick account': 'Destruir cuenta',
  'Add Player To Black List': 'Agregar a lista negra',
  'Remove Player To Black List': 'Quitar de lista negra',
  'Exploit': 'Exploit', 'Black List': 'Lista negra',
  // equipo / teleport
  'Team': 'Equipo', 'Ally': 'Aliado', 'Enemy': 'Enemigo', 'No Team': 'Sin eq.',
  'Spectators': 'Espectador', 'Teleport': 'Teletransp', 'To My Location': 'A mi posicion',
  'Go to Player': 'Ir al jugador', 'Send to Limbo': 'Al limbo',
  'Kill & Sound': 'Matar y sonido', 'Kill': 'Matar', 'Spawn Kill': ['Matar al salir','MatarSpawn'],
  'Derank': 'Derank', 'Sound': 'Sonido', 'Speed': ['Velocidad','Veloc.'], 'Speed x2': 'Velocidad x2',
  'Slow': 'Lento', 'Vision': 'Vision', 'Black Screen': 'Pantalla negra',
  'Message': 'Mensaje', 'Process': 'Proceso', 'Options': ['Opciones','Opcion.'],
  'Choose Class': 'Elegir clase', 'Dvar': 'Dvar', 'Set Dvar': 'Poner dvar',
  // ---- visual
  'Enable visual': 'Activar visual', 'Draw enemies': 'Ver enemigos',
  'Draw friends': 'Ver aliados', 'Box Style': 'Estilo de caja',
  'Rect': 'Marco', 'Filled': 'Relleno', 'Corner': ['Esquinas','Esquina'],
  'Snapline Style': 'Estilo de linea', 'UP': 'Arriba', 'Middle': 'Medio',
  'Bottom': 'Abajo', 'Name': 'Nombre', 'Arrow Compass': 'Flecha brujula',
  'Weapon': 'Arma', 'Weapon Name': 'Nombre del arma', 'Crosshair': 'Punto de mira',
  'HealthBar': ['Barra de vida','Vida'], 'HealthBar Player': 'Barra propia',
  'Sprint metter': 'Barra sprint', 'Bone': 'Huesos',
  'Spinning Weapon': 'Arma girando', 'WallHack': 'WallHack',
  'Custom Radar': 'Radar propio', 'World': 'Mundo', 'Item': 'Objeto',
  'Missile': 'Misil', 'Helicopter': 'Helicop.',
  'Custom Radar Settings': 'Ajustes del radar',
  'Horizontal position': 'Posicion horiz.', 'Vertical position': 'Posicion vert.',
  'Radar Range': 'Alcance radar', 'Radar width': 'Ancho radar',
  'Radar height': 'Alto radar', 'Grenades': 'Granadas',
  'Grenades Name': 'Nombre granada',
  // ---- ajustes del menu
  'Menu layout': 'Diseno del menu', 'Colors': 'Colores', 'Info boxes': 'Cuadros info',
  'Configure': 'Configuracion', 'Webman': 'Webman', 'Credits': ['Creditos','Autores'],
  'Menu Color': 'Color menu', 'Scroller Color': 'Color selector',
  'Enemies Color': 'Color enemigos', 'Friends Color': 'Color aliados',
  'Menu': 'Menu', 'Background opacity': 'Opacidad del fondo',
  'Fade Color': 'Color degradado', 'Fade Speed': ['Vel. degradado','VelFundido'],
  'Visual Color': 'Color visual',
  'Set Config Name': ['Nombre del perfil','Nombre perfil'], 'Load Config': 'Cargar perfil',
  'Save Config': 'Guardar perfil', 'Delete Config': 'Borrar perfil',
  'Create New Config': 'Crear perfil nuevo',
  'Remove': 'Quitar', 'Automatically vertical position': 'Posicion vert. auto',
  'Menu width': 'Ancho del menu', 'Header size': 'Alto cabecera',
  'Header text': 'Texto cabecera', 'Separator size': 'Alto separador',
  'Outline thickness': 'Grosor del borde', 'Tab size': 'Alto pestanas',
  'Max Option': ['Opciones visibles','Opciones a ver'], 'Option size': 'Alto opcion',
  'Option spacing': ['Espaciado opcion','Espaciado opc.'],
  'Option horizontal padding': 'Margen horiz. opcion',
  'Option vertical padding': 'Margen vert. opcion',
  'Toggle size': ['Alto interruptor','Alto switch'], 'Slider height': 'Alto deslizador',
  'Slider width': ['Ancho deslizador','Ancho barra'],
  'Draw menu watermark': 'Ver marca del menu',
  'Draw menu instructions': 'Ver instrucciones',
  'Draw resolution': 'Ver resolucion', 'Draw FPS': 'Ver FPS',
  'Draw Ping': 'Ver ping', 'Draw Host': 'Ver host',
  'Draw Game Mode': ['Ver modo de juego','Ver modo juego'], 'Draw Map': 'Ver mapa',
  'Horizontal padding': 'Margen horizontal', 'Vertical padding': 'Margen vertical',
  'Width': 'Ancho', 'Height': 'Alto',
  'PSN Button': 'Boton PSN', 'Shutdown': 'Apagar', 'Restart': ['Reiniciar','Reinic.'],
  'Quit XMB': ['Salir al XMB','Ir al XMB'],
  // armas (categorias)
  'Assault': 'Asalto', 'Sub Machine': 'Subfusiles',
  'Ligth Machine': 'Ametralladoras', 'Sniper Rifles': 'Francotirador',
  'Shotguns': 'Escopetas',
  // mensajes
  'You need to be the host of the match to spawn the bot': 'Tienes que ser el host de la partida para crear un bot',
  'Error: Player ': 'Error: jugador ',
  ' is already in the blacklist.': ' ya esta en la lista negra.',
  'Player ': ['Jugador ','Jug. '],
  ' added successfully.': ' agregado con exito.',
  'Criteria ': 'Criterio ',
  ' successfully removed from the blacklist.': ' quitado de la lista negra.',
  'Error: Criteria ': 'Error: criterio ',
  ' not found in the blacklist.': ' no esta en la lista negra.',
  ' was crashed because he was on the blacklist.': ' crasheado por estar en la lista negra.',
  'Thread Start': 'Hilo iniciado', 'Async Scheduler': 'Planificador',
  'Server command crash Detectado': 'Crash por comando detectado',
  'Detected possible rce exploit by: %s': 'Posible exploit RCE de: %s',
  // creditos
  'xiBryan (Owner)': 'xiBryan (base)', 'Neon (Eternal Team)': 'Neon (Eternal Team)',
  'jordywastaken(original base)': 'jordywastaken (base)',
  'Orbital(beta test)': 'Orbital (pruebas)', 'Scarface(beta test)': 'Scarface (pruebas)',
  'survivor(beta test)': 'survivor (pruebas)', 'TwisterCFW(beta test)': 'TwisterCFW (pruebas)',
  'LhyMoDz(beta test)': 'LhyMoDz (pruebas)',
};

// strings that contain the old brand and must be rebuilt around it
const BRANDED = {
  '^%iEternal Engine': '^%i' + BRAND,
  '^%iEternal_Engine': '^%i' + BRAND,
  'Eternal ^5Engine': '^5' + BRAND,
  '^1Infected ^2by ^3Eternal ^5Engine': '^1Infectado ^2por ^3' + BRAND,
  'Using Eternal Engine': 'Usa ' + BRAND,
  '[^1Modder Detected^7] ^3%s ^7Using Eternal Engine SPRX': '[^1Modder^7] ^3%s ^7usa ' + BRAND,
  '[^1Modder Detected^7] ^3%s ^7Using Menace SPRX': '[^1Modder^7] ^3%s ^7usa Menace',
  '[^1Modder Detected^7] ^3%s ^7Using Genisys SPRX': '[^1Modder^7] ^3%s ^7usa Genisys',
  '[^1Modder Detected^7] ^3%s ^7Using Nexus Engine SPRX': '[^1Modder^7] ^3%s ^7usa Nexus',
  '[^1Modder Detected^7] %s': '[^1Modder^7] %s',
  'Eternal Protection\n\nDetected potential RCE exploit by: %s. Disconnecting for security reasons.':
    'Proteccion ' + BRAND + '\n\nExploit RCE de: %s. Te desconecto por seguridad.',
  'r \"^3you ^2were ^1kicked ^5out ^7of ^6the ^1match ^5by Eternal Engine\"':
    'r \"^3te ^2han ^1echado ^5de ^7la ^6partida ^1con ^5' + BRAND + '\"',
  'r \"^0You ^1were ^2kicked ^3out ^4of ^5the ^6match ^7by ^0Eternal Engine\"':
    'r \"^0Te ^1han ^2echado ^3de ^4la ^5partida ^6con ^7' + BRAND + '\"',
  'g \"^1%s ^3tried to end the game!\"': 'g \"^1%s ^3intento terminar la partida\"',
  'f \"^1%s ^3tried to end the game!\"': 'f \"^1%s ^3quiso acabar la partida\"',
  'Crash Attempt Detected: ^3%s ^7Tried relay Crash': 'Intento de crash: ^3%s ^7con relay',
  'Crash Attempt Detected: ^3%s ^7Tried migrateto Crash': 'Intento de crash: ^3%s ^7migrateto',
  'Crash Attempt Detected: ^3%s ^7Tried sessinfo Crash': 'Intento de crash: ^3%s ^7sessinfo',
  'Crash Attempt Detected: ^3%s ^7Tried nominee Crash': 'Intento de crash: ^3%s ^7nominee',
  'Crash Attempt Detected: ^3%s ^7Tried mstart Crash': 'Intento de crash: ^3%s ^7mstart',
  'Crash Attempt Detected: ^3%s ^7Tried print Crash': 'Intento de crash: ^3%s ^7print',
  'g \"Rank Up: ^2Complete\"': 'g \"Rango: ^2listo\"',
  'g \"Unlock All: ^2Complete\"': 'g \"Desbloqueo: ^2listo\"',
  'Message Sent': 'Mensaje enviado',
  '[^2Normal^7] ': '[^2Normal^7] ', '[^1Error^7] ': '[^1Error^7] ',
  '[^6Critical^7] ': '[^6Critico^7] ', '[^6Crash^7] ': '[^6Crash^7] ',
  '[None] ': '[Nada] ',
};

// funny coherent gamer handles (letters + digits), used for "Nombre al azar"
const NAMES = [
  'ElPapiChulo69', 'ChuletaVeloz7', 'DonPepito420', 'LaAbuelaSniper', 'ManoloElCrack',
  'PeroQueHaces9', 'MiPrimoElHost', 'TuMadreEnQuad', 'ElTitoCampero', 'PaquitoNoScope',
  'CarnitasFrias', 'JoseElRapido', 'ElPrimoLagger', 'SeniorPatatas', 'ChorizoVolador',
  'ElTopoCamper', 'NoMeVesJEJE', 'LoloDesconecta', 'ElGatoAimbot', 'PipasConSal7',
  'ElPanaderoMW3', 'TacoConPlomo', 'ElPulpoAsesino', 'CafeSinAzucar', 'ElCuniaoPro',
  'MamaDiceNo', 'ElBecarioPro', 'ChanclaVoladora', 'TioDelKebab', 'AjoYAgua12',
  'ElPrimoDeLag', 'PatataCaliente', 'SopaDePlomo', 'ElVecinoRuido', 'MiGatoJuega',
  'ElReyDelSofa', 'DonCamperon', 'TortillaDeLag', 'ElFlanAsesino', 'PimientoLoco',
  'ElPanConAjo', 'RositaLaSniper', 'ElTitoWifi', 'MandoSinPilas', 'PepeElHacker',
  'LaDonaCamper', 'ElNietoTryhard', 'CocheDeLinea', 'ElPrimoNoob', 'ChurroConPlomo',
  'ElPerroSnipes', 'MiCunadoHost', 'BocadilloPro', 'ElTostadorMW3', 'SardinaVeloz',
  'ElAbueloLento', 'TuPrimoElGood', 'PaellaMortal', 'ElPollitoPio7', 'BigoteDeOro',
  'ElCalvoVeloz', 'MortadelaPro', 'ElTitoFiltro', 'LaVecinaGrita', 'JamonSerrano9',
  'ElPrimoTonto', 'SillaRotaMW3', 'ElPerroDeAl', 'MaizFritoPro', 'ElGordoVeloz',
  'MiAbuelaMejor', 'ElPolloFrito', 'DonPlomoLoco', 'ElQuesoMortal', 'NataConLag',
  'ElBarrenderoX', 'FregonaVeloz', 'ElTitoCrash', 'MandoPegajoso', 'PepitoGrillo7',
  'ElMecanicoPro', 'TuberiaRota', 'ElFontanero69', 'LlaveInglesa', 'MartilloLoco',
  'ElCarteroMW3', 'SelloMojado', 'ElBasureroPro', 'BolsaDeLag', 'EscobaVeloz',
  'ElTaxistaLoco', 'TaximetroPro', 'ElBuseroMW3', 'VolanteRoto', 'RuedaPinchada',
  'ElPanaderoX7', 'BarraDePlomo', 'ElReposteroPro', 'TartaExplosiva', 'MerengueLoco',
  'ElCarniceroX', 'FiletePro69', 'ElPescaderoMW', 'AtunConPlomo', 'MejillonLoco',
  'ElFruteroPro', 'SandiaVoladora', 'ElMeloconLoco', 'PlatanoVeloz', 'NaranjaMortal',
  'ElLecheroX7', 'YogurCaducado', 'ElQuesoVeloz', 'MantequillaPro', 'NatillasLocas',
  'ElCocineroMW3', 'SartenMortal', 'OllaExpress69', 'CucharaVeloz', 'TenedorLoco',
  'ElCamareroPro', 'BandejaRota', 'ElBarmanMW3', 'CubitoDeLag', 'PajitaMortal',
  'ElPorteroX7', 'LlaveMaestra', 'ElVigilanteP', 'LinternaLoca', 'SilbatoVeloz',
  'ElProfeDeMW3', 'TizaMortal69', 'PizarraRota', 'MochilaLoca', 'GomaDeBorrar',
  'ElMedicoPro', 'JeringaVeloz', 'TiritaMortal', 'PastillaLoca', 'JarabeDeLag',
  'ElDentistaX7', 'MuelaPicada', 'ElBarberoPro', 'TijeraVeloz', 'PeineRoto69',
  'ElSastreMW3', 'AgujaMortal', 'BotonSuelto', 'CremalleraPro', 'CalcetinLoco',
  'ElZapateroX', 'CordonRoto', 'ChanclaMortal', 'BotaDeAgua7', 'PantuflaPro',
  'ElJardineroX', 'MangueraLoca', 'RastrilloPro', 'MacetaVoladora', 'CactusMortal',
  'ElPintorMW3', 'BrochaVeloz', 'RodilloLoco', 'PinturaFresca', 'EscaleraRota',
  'ElElectricoX', 'CableSuelto', 'EnchufeLoco', 'BombillaPro7', 'FusibleRoto',
  'ElAlbanilMW3', 'LadrilloLoco', 'CementoPro69', 'PaletaVeloz', 'NivelTorcido',
  'ElSoldadorX7', 'ChispaMortal', 'TuercaLoca', 'TornilloPro', 'ArandelaVeloz',
  'ElMinero420', 'PicoMortal', 'CascoAbollado', 'VagonetaPro', 'CarbonLoco',
  'ElPastorMW3', 'OvejaVeloz', 'CencerroPro', 'PerroCarea', 'LanaMortal7',
  'ElGranjeroX', 'TractorLoco', 'GallinaPro69', 'HuevoFritoMW', 'CerdoVeloz',
  'ElApicultorX', 'AbejaMortal', 'MielConLag', 'PanalRoto7', 'AguijonPro',
  'ElPescadorX7', 'CanaRota', 'AnzueloLoco', 'RedMortal69', 'BoyaVeloz',
  'ElCazadorMW3', 'ReclamoPro', 'CartuchoLoco', 'MonteriaX7', 'PerdizVeloz',
  'ElArbitroX', 'TarjetaRoja', 'SilbatoPro69', 'BanderinLoco', 'PenaltiMortal',
  'ElPorteroPro', 'GuanteRoto', 'LarguerolLoco', 'RedDelGol7', 'BalonPinchado',
];

// ------------------------------------------------------------------ v4 (1.5)
const VERSION = '1.7';
// autores nuevos del proyecto (sustituyen a toda la lista original de creditos)
const AUTHORS = ['Christianlg97', 'xXFreshZx', 'Xx.-Gio-.xX'];

// Los bytes 0x01-0x1f son los iconos de boton del motor (no son texto).
// Se copian tal cual; solo cambia lo que hay alrededor.
const TR2 = {
  // marca con version (la primera que quepa en el hueco)
  'Eternal Engine': [BRAND + ' ' + VERSION, BRAND],
  // ---- barra de guia de botones
  'Hold \x11 & press \x16 to ^2open^7 the menu': 'Manten \x11 + \x16 para ^2abrir^7 el menu',
  'Hold \x11 & press \x16 to ^1close^7 the menu': 'Manten \x11 + \x16 para ^1cerrar^7 el menu',
  'Use \x14 & \x15 to edit the color value': 'Usa \x14 y \x15 para ajustar el color',
  'Use \x16 & \x17 to edit the color opacity': 'Usa \x16 y \x17 para ajustar la opacidad',
  'Use \x10 to move the color picker cursor': 'Usa \x10 para mover el cursor de color',
  'Use \x14 & \x15 to scroll, \x01 to select': 'Usa \x14 y \x15 para moverte, \x01 para elegir',
  'Use \x05 or \x06 to switch tabs': ['Usa \x05 o \x06 para cambiar pestana', 'Usa \x05 o \x06 cambia pestana'],
  'Use \x02 to go back': 'Usa \x02 para volver',
  // marca de agua dentro de la partida (los \xef\x91\xb7 son el icono del motor)
  '\xef\x91\xb7Using Eternal Engine\xef\x91\xb7 | %s': '\xef\x91\xb7' + BRAND + ' ' + VERSION + '\xef\x91\xb7 | %s',
  // ---- tipo de NAT / si-no
  '^2Yes': '^2Si', '^2Open': '^2Libre', '^3Moderate': '^3Moderado', '^1Strict': '^1Estricto',
  // ---- lista negra
  'Warning: XUID or IP is already in the blacklist with a different name. New name: ':
    'Aviso: ese XUID o IP ya esta en la lista negra con otro nombre. Nombre nuevo: ',
  ', Existing name: ': ', nombre anterior: ',
  'Infected From ': 'Infectado de ',
  // el original lleva un insulto racial: en pantalla se queda en generico
  '[^1Modder Detected^7] ^3%s ^7Using Nigger Engine SPRX': '[^1Modder^7] ^3%s ^7usa otro menu',
  // ---- varios
  'Jump Macro \x01': 'Macro salto \x01',
  'Random MW3': 'Aleatorio MW3',
  'Headshot 1 ': 'Cabeza 1', 'Headshot 2': 'Cabeza 2', 'Headshot 3': 'Cabeza 3',
  'Freeze Print (Only Lobby)': 'Congelar texto (sala)',
  'Freeze Print (^1Only Lobby^7)': 'Congelar texto (^1sala^7)',
  'Kick Player (^1Host^7)': 'Echar (^1host^7)',
  'Kick Player (^1Non Host^7)': 'Echar (^1sin host^7)',
  'Kick Player Message (^1Non Host^7)': 'Echar con mensaje (^1sin host^7)',
  'Hittable Color': 'Color a tiro', 'Visible Color': 'Color visible',
  'Shield Color': 'Color escudo', 'Prioritise Color': 'Color prioridad',
  'WhiteList Color': 'Color l.blanca',
  // ---- creditos: los tres primeros huecos pasan a ser los autores actuales
  'xiBryan (Owner)': AUTHORS[0],
  'Neon (Eternal Team)': AUTHORS[1],
  'jordywastaken(original base)': AUTHORS[2],
};
// el resto de la lista de creditos se corta en el codigo (§ patch) y se vacia aqui
for (const old of ['TheRouLetteBoi', 'Orbital(beta test)', 'Scarface(beta test)', 'survivor(beta test)',
  'TwisterCFW(beta test)', 'LhyMoDz(beta test)', 'Zob|hklw(beta test)']) TR2[old] = '';
for (let i = 1; i <= 15; i++) TR2['Class Name ' + i] = 'Clase ' + i;
for (let i = 1; i <= 6; i++) {
  TR2['Freeze Command ' + i + ' (RCE|GAME)'] = 'Congelar cmd ' + i + ' (RCE|GAME)';
  TR2['Freeze Command ' + i + ' (RCE)'] = 'Congelar cmd ' + i + ' (RCE)';
}
for (let i = 1; i <= 2; i++) {
  TR2['Freeze Print ' + i + ' (RCE|GAME)'] = 'Congelar texto ' + i + ' (RCE|GAME)';
  TR2['Freeze Print ' + i + ' (RCE)'] = 'Congelar texto ' + i + ' (RCE)';
  TR2['Freeze Kick ' + i + ' (RCE|GAME)'] = 'Congelar kick ' + i + ' (RCE|GAME)';
  TR2['Freeze Kick ' + i + ' (RCE)'] = 'Congelar kick ' + i + ' (RCE)';
}
Object.assign(TR, TR2);

// ---- Limites del juego (los que provocaban el cuelgue si se pasaban)
const MAX_NAME = 15;   // como las cadenas del diccionario original del menu
const MAX_TAG = 4;     // insignia de clan de MW3
// Juego de caracteres permitido: lo que Windows acepta en el nombre de una carpeta,
// sin los que ademas son peligrosos aqui (; separa comandos, % es de formato,
// los corchetes rompian el nombre).
const OKCHARS = /^[A-Za-z0-9 _.!()'+&~#@=-]*$/;

// Nombres fijos del equipo. Lo que iba entre corchetes pasa a la insignia de clan,
// que es donde el juego lo acepta; el resto es el nombre, recortado a 15.
const HARD = [
  ['Ebut', 'Quen38'], ['RTX', '4060tiByChusta'], ['AVDA', 'LomoCargado'], ['AVDA', 'ChknCroissant'],
  ['MBR', 'BestRufusFormat'], ['BfBf', 'EmpujeYtal'], ['Dsrt', 'CatRaider'], ['CAT', 'RaidVentana'],
  ['NIX', 'AhMisHuevos!'], ['GDie', 'BocaNegrer4Ever'], ['', 'HazElBien'], ['CLG', 'PantallaNegra21'],
  ['PS3', 'NecTokinBurned'], ['PS3', 'TantalioCond'], ['PS3', 'PS5Controller'], ['', 'VentanaFict81'],
  ['', 'BuffaEnVentana'], ['', 'BuffadaEnAlAzif'], ['', 'BuffaYpegatina'], ['Ms', 'DbufadaYNauseas'],
  ['BRO', 'UchikenedOUT'], ['MRMT', 'Central'], ['', 'LadonYBasuras'], ['', 'AndresAgua11'],
  ['GVG', 'MallByTomex'], ['OS', 'Tomex'], ['NATE', 'Gentile'], ['TUC', 'AramELPodrido'],
  ['', 'PunosDeAndony'], ['IOT', 'EleTeEseCe'], ['MV', 'SoyUnMierdaYTal'], ['MV', 'SoyUnBasura'],
  ['MV', 'DiscordMuerto'], ['CLG', 'NubarraByQwen'], ['', 'IninimbutCtrl'], ['', 'HillilyoMarro'],
  ['VOX', 'MoriocansFuera'], ['PS03', 'TrainOptimizer'], ['', 'ApagaEsaPley!'], ['', 'FumabaPatria16'],
];

// Adornos del nombre del diccionario (\x01 = el nombre) y la insignia que los acompana.
// Si el nombre adornado se pasa de MAX_NAME, el parche usa el adorno vacio.
const TPL = [
  '\x01', '\x01', 'xX\x01Xx', 'xX_\x01_Xx', '_.-\x01-.', '\x01' + '66',
  '\x01_69', '\x01xD', '\x01', '\x01', 'xX\x01Xx', '\x01' + '66',
];
const TPLTAG = [
  '', '', '', '', '', '',
  '', '', 'Kink', 'KinK', 'Kink', 'KinK',
];

// ---- comprobaciones de los limites al construir el parche
for (const [t, n] of HARD) {
  if (t.length > MAX_TAG) throw new Error('insignia larga: ' + t);
  if (n.length > MAX_NAME) throw new Error('nombre largo: ' + n);
  if (!OKCHARS.test(t) || !OKCHARS.test(n)) throw new Error('caracter invalido: ' + t + '/' + n);
}
for (let i = 0; i < TPL.length; i++) {
  if (TPLTAG[i].length > MAX_TAG) throw new Error('insignia larga: ' + TPLTAG[i]);
  if (!OKCHARS.test(TPL[i].replace('\x01', '')) || !OKCHARS.test(TPLTAG[i])) throw new Error('adorno invalido: ' + TPL[i]);
}
for (const n of NAMES) if (!OKCHARS.test(n) || n.length > MAX_NAME) throw new Error('nombre de diccionario invalido: ' + n);

module.exports = { TR, BRANDED, NAMES, BRAND, VERSION, HARD, TPL, TPLTAG, AUTHORS, MAX_NAME, MAX_TAG };
