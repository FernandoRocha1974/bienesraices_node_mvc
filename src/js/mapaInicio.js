(function(){
    const lat = -34.5433618;
    const lng = -58.4712332;
    const mapa = L.map('mapa_inicio').setView([lat, lng ], 16);

    let markers = L.featureGroup().addTo(mapa);

    let propiedades = [];

    //Filtros
    const filtros = {
        categoria: '',
        precio: ''
    }

    const categoriasSelect = document.querySelector('#categorias');
    const preciosSelect = document.querySelector('#precios');



    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(mapa);


    //Filtrado de Categorías y Precios
    categoriasSelect.addEventListener('change', e => {
        filtros.categoria = +e.target.value;
        filtrarPropiedades();
        // obtenerPropiedades();
    });

    preciosSelect.addEventListener('change', e => {
        filtros.precio = +e.target.value;
        filtrarPropiedades();
        // obtenerPropiedades();
    });

    
    const obtenerPropiedades = async () => {
        try {
            const url = '/api/propiedades';
            const respuesta = await fetch(url);
            propiedades = await respuesta.json();

            mostarPropiedades(propiedades);
        } catch (error) {
            console.log('Error al obtener propiedades:', error);
        }
    }

    const mostarPropiedades = (propiedades) => {
        propiedades.forEach( propiedad => {
            //Agregar Los pines
            const marker = new L.marker([propiedad?.lat, propiedad?.lng],{
                autoPan: true
            })
            .addTo(mapa)
            .bindPopup(
                `<strong>${propiedad?.titulo}</strong><br>
                <div class="text-indigo-600 my-0">Categoría: ${propiedad?.categoria.nombre}</div><br>
                <div class="my-0">Precio: ${propiedad?.precio.nombre}</div>
                <a href="/propiedades/${propiedad?.id}" class="bg-indigo-600 block p-2 text-center font-bold uppercase text-white">Ver Propiedad</a>`
            )
                
            markers.addLayer(marker)
        });
    }

    const filtrarPropiedades = async () => {
        const resultado = propiedades.filter( propiedad => {
            return (filtros.categoria ? propiedad.categoriaId === filtros.categoria : propiedad)  
                && (filtros.precio ? propiedad.precioId === filtros.precio: propiedad);
        });
        //console.log(resultado);

        //Limpiar los markers
        markers.clearLayers();

        mostarPropiedades(resultado);
    }

    obtenerPropiedades();
})();
