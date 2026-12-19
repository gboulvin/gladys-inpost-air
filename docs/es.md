# InPost Air

Calidad del aire medida por los sensores de los Paczkomats de InPost: PM2.5, PM10, temperatura, humedad y presión. Los datos vienen de la API pública de puntos de InPost (en línea, solo Polonia): sin cuenta de InPost ni clave de API.

## Instalación

1. En Gladys, abre **Integraciones** y luego la tienda de integraciones externas.
2. Busca **InPost Air** y haz clic en **Instalar**.
3. Espera a que arranque el contenedor: la integración aparece en la lista.

## Configuración

Abre la pestaña **Configuración** e introduce el código de cada Paczkomat a seguir (p. ej. `POZ243M`), separados por comas. Solo los Paczkomats con sensor de aire devuelven datos: el botón **Probar un Paczkomat** comprueba un código. También puedes ajustar el intervalo de actualización (de 60 s a 1 h) y los umbrales de alerta PM2.5 / PM10 en µg/m³ (25 y 50 por defecto).

## Dispositivos

Cada Paczkomat se convierte en un dispositivo (`InPost Paczkomat <código>`) con PM2.5, PM10, temperatura, humedad y presión, con historial. En la pestaña **Dispositivos** de la integración, lanza la búsqueda y crea los dispositivos.

## Escenas y paneles

- **Disparador** _Alerta de calidad del aire_: salta una vez cuando las PM2.5 o PM10 superan su umbral (filtros: Paczkomat y contaminante; variables: contaminante, valor, umbral, código).
- **Acción** _Actualizar datos del aire_: lee un Paczkomat al instante; salidas PM2.5, PM10, temperatura y nivel de calidad del aire.
- **Widget** _Calidad del aire de un Paczkomat_: PM2.5, PM10 y temperatura en vivo, con botón de actualizar.

## Ayuda

¿Una pregunta o un problema? Pregunta en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abre una issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-inpost-air/issues).
