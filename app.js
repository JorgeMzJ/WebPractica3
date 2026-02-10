const btn = document.getElementById("btn");
const out = document.getElementById("out");
const resultados = document.getElementById("resultados");
const contenedor = document.getElementById("lista-usuarios");

btn.addEventListener("click", () => {
    out.textContent = "Obteniendo ubicación...";
    resultados.style.display = "none";

    if (!("geolocation" in navigator)) {
        out.textContent = "El navegador no soporta geolocalización.";
        return;
    }

    navigator.geolocation.getCurrentPosition(
        async (pos) => {
            const { latitude, longitude, accuracy } = pos.coords;

            out.textContent = `📍 Ubicación obtenida\nBuscando dirección y usuarios...`;

            // 1) API de Ubicación
            const urlGeocoding = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`;
            // 2) API de Usuarios
            const urlUsers = `https://jsonplaceholder.typicode.com/users`;

            try {
                // Ejecutamos ambas peticiones al mismo tiempo para ganar velocidad
                const [resGeo, resUsers] = await Promise.all([
                    fetch(urlGeocoding),
                    fetch(urlUsers)
                ]);

                const dataGeo = await resGeo.json();
                const users = await resUsers.json();

                // Lógica de ubicación
                const { city: ciudad = "N/A" } = dataGeo.address;
                const tipoUbicacion = accuracy <= 50 ? "Ubicación Precisa" : "Ubicación Aproximada";
                const color = accuracy <= 50 ? "green" : "orange";

                // Llenar datos de ubicación en el HTML
                document.getElementById("tipoUbicacion").textContent = tipoUbicacion;
                document.getElementById("tipoUbicacion").style.color = color;
                document.getElementById("latitud").textContent = latitude;
                document.getElementById("longitud").textContent = longitude;
                document.getElementById("ciudad").textContent = ciudad;

                // Lógica de direcciones
                // Lógica de Usuarios
                const usuariosLimitados = users.filter(user => /^[BCDFGHJKLMNPQRSTVWXYZ]/i.test(user.name) && user.address.geo.lat > 20); // Filtra por consonante inicial y latitud > 10
                
                contenedor.innerHTML = "<h3>Lista de Usuarios:</h3>" + 
                    usuariosLimitados.map(user => `
                        <li class="usuario-card">
                            <strong>Nombre:</strong> ${user.name} <br>
                            <strong>Correo:</strong> ${user.email} <br>
                            <strong>Ciudad:</strong> ${user.address.city} <br>
                            <strong>Latitud:</strong> ${user.address.geo.lat} <br>
                            <strong>Longitud:</strong> ${user.address.geo.lng}
                        </li>
                    `).join("");

                // Mostrar resultados finales
                resultados.style.display = "block";
                out.textContent = "✅ Proceso completado con éxito";

            } catch (err) {
                console.error(err);
                out.textContent = "Error al obtener los datos de las APIs.";
            }
        },
        (err) => {
            out.textContent = `Error: ${err.message}`;
        },
        { enableHighAccuracy: true, timeout: 10000 }
    );
});